// Conteúdo do dossiê do próprio membro (cada um só enxerga o seu)
import { db, json, quem, htmlDoDossie, mensagemErro } from "../_lib.js";
export default async function handler(req, res) {
  const q = await quem(req);
  if (!q) return json(res, 401, { erro: "Faça login novamente." });
  if (q.perfil.status !== "ativo") return json(res, 403, { erro: "Seu acesso está suspenso. Fale com a Aline." });
  const { data: d } = await db.from("dossies").select("*").eq("membro_id", q.perfil.id).maybeSingle();
  if (!d) return json(res, 404, { vazio: true });
  try {
    const html = await htmlDoDossie(d);
    json(res, 200, { titulo: d.titulo, origem: d.origem, atualizado_em: d.atualizado_em, html });
  } catch (e) { console.error(e); json(res, 502, { erro: mensagemErro(e) }); }
}
