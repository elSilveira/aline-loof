-- Área de membro · Aline Loof
-- Perfis, dossiês e regras de acesso (RLS). Rodar uma vez no banco do Supabase.

create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  nome text,
  papel text not null default 'membro' check (papel in ('membro','admin')),
  status text not null default 'pendente' check (status in ('pendente','ativo','bloqueado')),
  criado_em timestamptz not null default now(),
  ultimo_acesso timestamptz
);

create table if not exists public.dossies (
  id uuid primary key default gen_random_uuid(),
  membro_id uuid not null unique references public.perfis(id) on delete cascade,
  titulo text not null default 'Seu dossiê',
  origem text not null check (origem in ('gdoc','docx')),
  gdoc_id text,
  arquivo text,              -- caminho no bucket privado "dossies"
  atualizado_em timestamptz not null default now()
);

create or replace function public.e_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.perfis where id = auth.uid() and papel = 'admin' and status = 'ativo');
$$;

alter table public.perfis enable row level security;
alter table public.dossies enable row level security;

drop policy if exists "perfil: dono le" on public.perfis;
create policy "perfil: dono le" on public.perfis for select using (id = auth.uid() or public.e_admin());

drop policy if exists "perfil: admin altera" on public.perfis;
create policy "perfil: admin altera" on public.perfis for all using (public.e_admin()) with check (public.e_admin());

drop policy if exists "dossie: dono ativo le" on public.dossies;
create policy "dossie: dono ativo le" on public.dossies for select using (
  public.e_admin() or (membro_id = auth.uid() and exists (select 1 from public.perfis p where p.id = auth.uid() and p.status = 'ativo'))
);

drop policy if exists "dossie: admin altera" on public.dossies;
create policy "dossie: admin altera" on public.dossies for all using (public.e_admin()) with check (public.e_admin());

-- bucket privado para os .docx (só o servidor, com a chave secreta, acessa)
insert into storage.buckets (id, name, public) values ('dossies','dossies', false)
on conflict (id) do nothing;
