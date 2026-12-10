// Dados públicos para o navegador conectar ao login (a chave "anon" é pública por natureza)
import { json } from "./_lib.js";
export default function handler(req, res) {
  json(res, 200, {
    url: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon: process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  });
}
