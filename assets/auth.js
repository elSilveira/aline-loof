// Conexão com o login (Supabase) compartilhada pela área de membro e pelo painel
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

let cliente = null;
export async function sb() {
  if (cliente) return cliente;
  const c = await (await fetch("/api/config")).json();
  cliente = createClient(c.url, c.anon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "aline-membro" } });
  return cliente;
}

// Chamada à API do site com o token da sessão
export async function api(caminho, opcoes = {}) {
  const s = await sb();
  const { data } = await s.auth.getSession();
  const h = Object.assign({ "Content-Type": "application/json" }, opcoes.headers || {});
  if (data.session) h.Authorization = "Bearer " + data.session.access_token;
  const r = await fetch(caminho, Object.assign({}, opcoes, { headers: h }));
  let corpo = null;
  const tipo = r.headers.get("content-type") || "";
  if (tipo.includes("application/json")) corpo = await r.json(); else corpo = await r.blob();
  return { status: r.status, ok: r.ok, corpo };
}

// Entrada por link (convite / redefinição): ?t=<token>&tipo=invite|recovery|magiclink
export async function entrarPorLink() {
  const p = new URLSearchParams(location.search);
  const t = p.get("t"), tipo = p.get("tipo");
  if (!t || !tipo) return null;
  history.replaceState(null, "", location.pathname);
  const s = await sb();
  const { error } = await s.auth.verifyOtp({ token_hash: t, type: tipo === "invite" ? "invite" : tipo === "recovery" ? "recovery" : "magiclink" });
  return error ? { erro: true } : { ok: true, tipo };
}
