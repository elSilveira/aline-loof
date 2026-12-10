// Painel: listar, convidar, alterar e remover membros
import { db, json, lerCorpo, exigirAdmin, origem } from "../_lib.js";

export default async function handler(req, res) {
  const adm = await exigirAdmin(req, res); if (!adm) return;

  if (req.method === "GET") {
    const { data: perfis } = await db.from("perfis").select("*").order("criado_em", { ascending: false });
    const { data: dossies } = await db.from("dossies").select("membro_id,titulo,origem,gdoc_id,atualizado_em");
    const porId = Object.fromEntries((dossies || []).map(d => [d.membro_id, d]));
    return json(res, 200, { membros: (perfis || []).map(p => ({ ...p, dossie: porId[p.id] || null })), eu: adm.perfil.id });
  }

  const b = await lerCorpo(req);

  if (req.method === "POST") {   // convidar
    const email = String(b.email || "").trim().toLowerCase();
    const nome = String(b.nome || "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(res, 400, { erro: "Informe um e-mail válido." });
    const { data: ja } = await db.from("perfis").select("id").eq("email", email).maybeSingle();
    if (ja) return json(res, 409, { erro: "Este e-mail já foi convidado." });
    const { data, error } = await db.auth.admin.generateLink({ type: "invite", email, options: { data: { nome } } });
    if (error) return json(res, 400, { erro: error.message.includes("already") ? "Este e-mail já tem conta." : "Não foi possível gerar o convite." });
    const papel = b.papel === "admin" ? "admin" : "membro";
    await db.from("perfis").insert({ id: data.user.id, email, nome, papel, status: "pendente" });
    const link = origem(req) + "/area-de-membro?t=" + data.properties.hashed_token + "&tipo=invite";
    return json(res, 200, { link, id: data.user.id });
  }

  if (req.method === "PATCH") {
    if (!b.id) return json(res, 400, { erro: "Membro não informado." });
    if (b.id === adm.perfil.id && (b.status === "bloqueado" || b.papel === "membro")) return json(res, 400, { erro: "Você não pode bloquear ou rebaixar a própria conta." });
    const novo = {};
    if (["ativo", "bloqueado"].includes(b.status)) novo.status = b.status;
    if (["membro", "admin"].includes(b.papel)) novo.papel = b.papel;
    if (typeof b.nome === "string") novo.nome = b.nome.trim();
    const { error } = await db.from("perfis").update(novo).eq("id", b.id);
    return error ? json(res, 400, { erro: "Não foi possível salvar." }) : json(res, 200, { ok: true });
  }

  if (req.method === "DELETE") {
    if (!b.id || b.id === adm.perfil.id) return json(res, 400, { erro: "Não é possível remover esta conta." });
    const { data: d } = await db.from("dossies").select("arquivo").eq("membro_id", b.id).maybeSingle();
    if (d?.arquivo) await db.storage.from("dossies").remove([d.arquivo]);
    const { error } = await db.auth.admin.deleteUser(b.id);   // apaga perfil e dossiê em cascata
    return error ? json(res, 400, { erro: "Não foi possível remover." }) : json(res, 200, { ok: true });
  }

  json(res, 405, { erro: "Método não permitido." });
}
