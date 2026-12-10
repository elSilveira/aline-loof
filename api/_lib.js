// Funções compartilhadas da API (arquivos com "_" não viram rota na Vercel)
import { createClient } from "@supabase/supabase-js";
import mammoth from "mammoth";
import { JWT } from "google-auth-library";

const URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SECRETA = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
export const db = createClient(URL, SECRETA, { auth: { persistSession: false, autoRefreshToken: false } });

export function json(res, status, corpo) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(corpo));
}

export async function lerCorpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const partes = []; for await (const p of req) partes.push(p);
  const txt = Buffer.concat(partes).toString("utf8");
  try { return txt ? JSON.parse(txt) : {}; } catch { return {}; }
}

export function origem(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || (String(host).startsWith("localhost") ? "http" : "https");
  return proto + "://" + host;
}

// Quem está chamando? Valida o token do Supabase e devolve o perfil.
export async function quem(req) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) return null;
  const { data: perfil } = await db.from("perfis").select("*").eq("id", data.user.id).maybeSingle();
  return perfil ? { user: data.user, perfil } : null;
}

export async function exigirAdmin(req, res) {
  const q = await quem(req);
  if (!q || q.perfil.papel !== "admin" || q.perfil.status !== "ativo") { json(res, 403, { erro: "Acesso restrito à administração." }); return null; }
  return q;
}

// ID de um link do Google Docs
export function idDoGoogle(url) {
  const m = String(url || "").match(/\/d\/([a-zA-Z0-9_-]{20,})/) || String(url || "").match(/^([a-zA-Z0-9_-]{20,})$/);
  return m ? m[1] : null;
}

let jwt = null;
async function tokenGoogle() {
  const cred = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!cred) throw new Error("GOOGLE_NAO_CONFIGURADO");
  if (!jwt) {
    const c = JSON.parse(cred);
    jwt = new JWT({ email: c.client_email, key: c.private_key, scopes: ["https://www.googleapis.com/auth/drive.readonly"] });
  }
  const { token } = await jwt.getAccessToken();
  return token;
}

export async function exportarGoogle(id, mime) {
  const token = await tokenGoogle();
  const r = await fetch("https://www.googleapis.com/drive/v3/files/" + id + "/export?mimeType=" + encodeURIComponent(mime), { headers: { Authorization: "Bearer " + token } });
  if (r.status === 404 || r.status === 403) throw new Error("GOOGLE_SEM_ACESSO");
  if (!r.ok) throw new Error("GOOGLE_ERRO_" + r.status);
  return Buffer.from(await r.arrayBuffer());
}

export const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

// Converte um .docx (Buffer) em HTML limpo, com títulos, negrito, listas, tabelas e imagens
export async function docxParaHtml(buf) {
  const r = await mammoth.convertToHtml({ buffer: buf }, {
    styleMap: ["p[style-name='Title'] => h1.titulo:fresh", "p[style-name='Subtitle'] => p.subtitulo:fresh"]
  });
  return r.value.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/\son\w+="[^"]*"/gi, "");
}

// Busca o conteúdo do dossiê (HTML) a partir da origem cadastrada
export async function htmlDoDossie(d) {
  if (d.origem === "gdoc") return docxParaHtml(await exportarGoogle(d.gdoc_id, DOCX));
  const { data, error } = await db.storage.from("dossies").download(d.arquivo);
  if (error) throw new Error("ARQUIVO_NAO_ENCONTRADO");
  return docxParaHtml(Buffer.from(await data.arrayBuffer()));
}

export function mensagemErro(e) {
  const m = String(e && e.message || e);
  if (m === "GOOGLE_NAO_CONFIGURADO") return "A conexão com o Google Docs ainda não foi configurada.";
  if (m === "GOOGLE_SEM_ACESSO") return "O documento do Google não foi compartilhado com a conta do site.";
  if (m === "ARQUIVO_NAO_ENCONTRADO") return "O arquivo do dossiê não foi encontrado.";
  return "Não foi possível carregar o dossiê agora.";
}
