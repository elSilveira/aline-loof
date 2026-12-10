// Liga o dossiê de um membro: link do Google Docs ou upload de .docx
import { db, json, lerCorpo, exigirAdmin, idDoGoogle, htmlDoDossie, mensagemErro } from "../_lib.js";
export default async function handler(req, res) {
  const adm = await exigirAdmin(req, res); if (!adm) return;

  if (req.method === "GET") {   // prévia para a administração
    const id = new URL(req.url, "http://x").searchParams.get("membro_id");
    const { data: d } = await db.from("dossies").select("*").eq("membro_id", id).maybeSingle();
    if (!d) return json(res, 404, { vazio: true });
    try { return json(res, 200, { titulo: d.titulo, html: await htmlDoDossie(d) }); }
    catch (e) { return json(res, 502, { erro: mensagemErro(e) }); }
  }

  const b = await lerCorpo(req);
  if (!b.membro_id) return json(res, 400, { erro: "Membro não informado." });
  const { data: antigo } = await db.from("dossies").select("arquivo").eq("membro_id", b.membro_id).maybeSingle();

  if (req.method === "DELETE") {
    if (antigo?.arquivo) await db.storage.from("dossies").remove([antigo.arquivo]);
    await db.from("dossies").delete().eq("membro_id", b.membro_id);
    return json(res, 200, { ok: true });
  }

  const titulo = String(b.titulo || "").trim() || "Seu dossiê";
  let linha;
  if (b.gdoc_url) {
    const gid = idDoGoogle(b.gdoc_url);
    if (!gid) return json(res, 400, { erro: "Link do Google Docs inválido." });
    linha = { membro_id: b.membro_id, titulo, origem: "gdoc", gdoc_id: gid, arquivo: null };
  } else if (b.docx_base64) {
    const buf = Buffer.from(b.docx_base64, "base64");
    if (buf.length > 4 * 1024 * 1024) return json(res, 413, { erro: "Arquivo acima de 4 MB." });
    if (buf.slice(0, 2).toString() !== "PK") return json(res, 400, { erro: "Envie um arquivo .docx." });
    const caminho = b.membro_id + "/" + Date.now() + ".docx";
    const { error } = await db.storage.from("dossies").upload(caminho, buf, { contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    if (error) return json(res, 400, { erro: "Falha ao salvar o arquivo." });
    linha = { membro_id: b.membro_id, titulo, origem: "docx", gdoc_id: null, arquivo: caminho };
  } else return json(res, 400, { erro: "Informe o link do Google Docs ou envie o .docx." });

  linha.atualizado_em = new Date().toISOString();
  const { error } = await db.from("dossies").upsert(linha, { onConflict: "membro_id" });
  if (error) return json(res, 400, { erro: "Não foi possível salvar o dossiê." });
  if (antigo?.arquivo && antigo.arquivo !== linha.arquivo) await db.storage.from("dossies").remove([antigo.arquivo]);

  // confere se o conteúdo abre (ex.: Doc compartilhado com a conta do site)
  let aviso = null;
  try { await htmlDoDossie(linha); } catch (e) { aviso = mensagemErro(e); }
  json(res, 200, { ok: true, aviso });
}
