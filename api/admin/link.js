// Gera um novo link de convite ou de redefinição de senha para enviar ao membro
import { db, json, lerCorpo, exigirAdmin, origem } from "../_lib.js";
export default async function handler(req, res) {
  const adm = await exigirAdmin(req, res); if (!adm) return;
  const b = await lerCorpo(req);
  const { data: p } = await db.from("perfis").select("email,status").eq("id", b.id).maybeSingle();
  if (!p) return json(res, 404, { erro: "Membro não encontrado." });
  const tipo = p.status === "pendente" ? "invite" : "recovery";
  const { data, error } = await db.auth.admin.generateLink({ type: tipo === "invite" ? "magiclink" : "recovery", email: p.email });
  if (error) return json(res, 400, { erro: "Não foi possível gerar o link." });
  const t = tipo === "invite" ? "magiclink" : "recovery";
  json(res, 200, { link: origem(req) + "/area-de-membro?t=" + data.properties.hashed_token + "&tipo=" + t, tipo });
}
