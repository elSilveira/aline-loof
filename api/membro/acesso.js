// Chamado após o login / criação de senha: ativa convites pendentes e registra o acesso
import { db, json, quem } from "../_lib.js";
export default async function handler(req, res) {
  const q = await quem(req);
  if (!q) return json(res, 401, { erro: "Faça login novamente." });
  const p = q.perfil;
  if (p.status === "bloqueado") return json(res, 403, { erro: "Seu acesso está suspenso. Fale com a Aline.", perfil: { nome: p.nome, status: p.status } });
  const novo = { ultimo_acesso: new Date().toISOString() };
  if (p.status === "pendente") novo.status = "ativo";
  await db.from("perfis").update(novo).eq("id", p.id);
  json(res, 200, { perfil: { nome: p.nome, email: p.email, papel: p.papel, status: novo.status || p.status } });
}
