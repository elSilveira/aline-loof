// PDF do dossiê: documentos do Google saem com a formatação original do Docs
import { db, json, quem, exportarGoogle, mensagemErro } from "../_lib.js";
export default async function handler(req, res) {
  const q = await quem(req);
  if (!q) return json(res, 401, { erro: "Faça login novamente." });
  if (q.perfil.status !== "ativo") return json(res, 403, { erro: "Acesso suspenso." });
  const { data: d } = await db.from("dossies").select("*").eq("membro_id", q.perfil.id).maybeSingle();
  if (!d) return json(res, 404, { erro: "Dossiê não encontrado." });
  if (d.origem !== "gdoc") return json(res, 409, { gerarNoNavegador: true });
  try {
    const pdf = await exportarGoogle(d.gdoc_id, "application/pdf");
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="dossie-aline-loof.pdf"');
    res.setHeader("Cache-Control", "no-store");
    res.end(pdf);
  } catch (e) { console.error(e); json(res, 502, { erro: mensagemErro(e) }); }
}
