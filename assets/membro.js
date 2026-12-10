import { sb, api, entrarPorLink } from "./auth.js";

const $ = s => document.querySelector(s);
function tela(nome) {
  document.querySelectorAll(".am-tela").forEach(t => t.classList.toggle("on", t.dataset.tela === nome));
  scrollTo(0, 0);
}
function aviso(t, p) { $("#av-t").innerHTML = t; $("#av-p").textContent = p; tela("aviso"); }
function msg(form, txt, erro) { const m = form.querySelector(".am-msg"); m.textContent = txt || ""; m.classList.toggle("erro", !!erro); }
function ocupado(form, sim) { const b = form.querySelector("button"); b.disabled = sim; b.classList.toggle("ocupado", sim); }

const frases = ["Preparando seu dossiê…", "Organizando suas referências…", "Ajustando os últimos detalhes…"];
let giro;
function carregando(on) {
  $("#d-load").hidden = !on; $("#d-doc").hidden = on;
  clearInterval(giro);
  if (on) { let i = 0; $("#d-load-txt").textContent = frases[0]; giro = setInterval(() => { i = (i + 1) % frases.length; $("#d-load-txt").textContent = frases[i]; }, 2200); }
}

async function abrirDossie(perfil) {
  tela("dossie");
  $("#d-titulo").textContent = "Olá, " + ((perfil.nome || "").split(" ")[0] || "bem-vinda") + ".";
  carregando(true);
  const r = await api("/api/membro/dossie");
  carregando(false);
  const doc = $("#d-doc");
  if (r.status === 404) { doc.innerHTML = '<div class="am-vazio"><p>Seu dossiê está sendo preparado com cuidado.</p><p>Assim que estiver pronto, ele aparecerá aqui.</p></div>'; return; }
  if (!r.ok) { doc.innerHTML = '<div class="am-vazio"><p>' + (r.corpo && r.corpo.erro || "Não foi possível carregar.") + '</p><button class="link" onclick="location.reload()">Tentar novamente</button></div>'; return; }
  $("#d-titulo").textContent = r.corpo.titulo;
  const dt = new Date(r.corpo.atualizado_em);
  $("#d-meta").textContent = (perfil.nome ? perfil.nome + " · " : "") + "Atualizado em " + dt.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  doc.innerHTML = r.corpo.html;
  doc.classList.add("entra");
  const b = $("#b-pdf"); b.disabled = false; b.dataset.origem = r.corpo.origem;
}

async function baixarPdf() {
  const b = $("#b-pdf"); const txt = b.innerHTML;
  b.disabled = true; b.innerHTML = "Gerando PDF…";
  try {
    const r = await api("/api/membro/pdf");
    if (r.ok && r.corpo instanceof Blob) {
      const a = document.createElement("a"); a.href = URL.createObjectURL(r.corpo); a.download = "dossie-aline-loof.pdf"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } else if (r.status === 409) {
      if (!window.html2pdf) await new Promise((ok, falha) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js"; s.onload = ok; s.onerror = falha; document.head.appendChild(s); });
      const el = $("#d-doc").cloneNode(true); el.classList.add("am-doc-pdf");
      await window.html2pdf().set({ margin: [16, 16, 18, 16], filename: "dossie-aline-loof.pdf", image: { type: "jpeg", quality: 0.95 }, html2canvas: { scale: 2, useCORS: true }, jsPDF: { unit: "mm", format: "a4" }, pagebreak: { mode: ["css", "legacy"] } }).from(el).save();
    } else alert((r.corpo && r.corpo.erro) || "Não foi possível gerar o PDF.");
  } catch (e) { alert("Não foi possível gerar o PDF."); }
  b.disabled = false; b.innerHTML = txt;
}

async function depoisDoLogin() {
  const r = await api("/api/membro/acesso", { method: "POST" });
  if (r.status === 403) { (await sb()).auth.signOut(); return aviso("Acesso <em>suspenso.</em>", r.corpo.erro); }
  if (!r.ok) { (await sb()).auth.signOut(); return aviso("Conta <em>não encontrada.</em>", "Este e-mail não está cadastrado na área de membro. Fale com a Aline."); }
  abrirDossie(r.corpo.perfil);
}

async function iniciar() {
  const s = await sb();
  const link = await entrarPorLink();
  if (link && link.erro) return aviso("Link <em>expirado.</em>", "Este link já foi usado ou expirou. Peça um novo à Aline ou entre com sua senha.");
  if (link && link.ok) return tela("senha");
  const { data } = await s.auth.getSession();
  if (data.session) return depoisDoLogin();
  tela("login");
}

$("#f-login").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target; ocupado(f, true); msg(f, "");
  const { error } = await (await sb()).auth.signInWithPassword({ email: $("#l-email").value.trim(), password: $("#l-senha").value });
  ocupado(f, false);
  if (error) return msg(f, "E-mail ou senha incorretos.", true);
  depoisDoLogin();
});

$("#f-senha").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target;
  if ($("#s-1").value !== $("#s-2").value) return msg(f, "As senhas não são iguais.", true);
  ocupado(f, true); msg(f, "");
  const { error } = await (await sb()).auth.updateUser({ password: $("#s-1").value });
  ocupado(f, false);
  if (error) return msg(f, error.message.includes("different") ? "Escolha uma senha diferente da anterior." : "Não foi possível salvar a senha.", true);
  depoisDoLogin();
});

$("#b-pdf").addEventListener("click", baixarPdf);
$("#b-sair").addEventListener("click", async () => { await (await sb()).auth.signOut(); location.href = "area-de-membro"; });

iniciar().catch(err => { console.error(err); aviso("Algo <em>não carregou.</em>", "Verifique sua conexão e tente novamente."); });
