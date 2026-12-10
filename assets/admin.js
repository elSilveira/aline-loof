import { sb, api } from "./auth.js";

const $ = s => document.querySelector(s);
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let membros = [], euId = null, filtro = "", busca = "";

function toast(t, erro) { const el = $("#toast"); el.textContent = t; el.className = "adm-toast on" + (erro ? " erro" : ""); clearTimeout(el._t); el._t = setTimeout(() => el.className = "adm-toast", 3200); }
function mostrar(id) { ["#t-ini", "#t-login", "#t-painel"].forEach(s => $(s).hidden = s !== id); }
const data = d => d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const ROT = { ativo: "Com acesso", pendente: "Aguardando senha", bloqueado: "Bloqueado" };
const iniciais = m => (m.nome || m.email).split(/\s+/).map(p => p[0]).slice(0, 2).join("").toUpperCase();

async function carregar() {
  const r = await api("/api/admin/membros");
  if (r.status === 403) { await (await sb()).auth.signOut(); mostrar("#t-login"); return msgLogin("Esta conta não tem acesso à administração.", true); }
  membros = r.corpo.membros; euId = r.corpo.eu;
  const eu = membros.find(m => m.id === euId); const h = new Date().getHours();
  $("#ola").innerHTML = (h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite") + (eu && eu.nome ? ', <em>' + esc(eu.nome.split(" ")[0]) + '.</em>' : ".");
  $("#n-total").textContent = membros.length;
  $("#n-ativo").textContent = membros.filter(m => m.status === "ativo").length;
  $("#n-pend").textContent = membros.filter(m => m.status === "pendente").length;
  $("#n-sem").textContent = membros.filter(m => !m.dossie && m.papel !== "admin").length;
  desenhar();
}

function desenhar() {
  const q = busca.toLowerCase();
  const lista = membros.filter(m => (!filtro || (filtro === "semdossie" ? !m.dossie && m.papel !== "admin" : m.status === filtro)) && (!q || (m.nome || "").toLowerCase().includes(q) || m.email.includes(q)));
  $("#lista").innerHTML = lista.length ? lista.map(m => `
    <button class="adm-linha" type="button" data-id="${m.id}" role="row">
      <span class="adm-pessoa"><i>${esc(iniciais(m))}</i><span><b>${esc(m.nome || "Sem nome")}${m.papel === "admin" ? ' <em class="adm-tag">Admin</em>' : ""}</b><small>${esc(m.email)}</small></span></span>
      <span><em class="adm-st ${m.status}">${ROT[m.status]}</em></span>
      <span class="adm-dos">${m.dossie ? '<span class="adm-ok">✓ ' + (m.dossie.origem === "gdoc" ? "Google Docs" : "Arquivo .docx") + "</span>" : (m.papel === "admin" ? "—" : '<span class="adm-falta">Falta ligar</span>')}</span>
      <span class="adm-data">${data(m.ultimo_acesso)}</span>
      <span class="adm-seta">→</span>
    </button>`).join("") : (membros.length <= 1 && !q && !filtro
      ? '<div class="adm-vazio adm-boas"><h3>Comece convidando <em>seu primeiro membro.</em></h3><p>Você gera um link, envia pelo WhatsApp e a pessoa cria a própria senha.</p><button class="btn" type="button" data-novo>Convidar membro</button></div>'
      : '<p class="adm-vazio">Nenhum membro encontrado.</p>');
}

function linkCaixa(link, nome, email) {
  const txt = encodeURIComponent(`Olá${nome ? ", " + nome.split(" ")[0] : ""}! Seu acesso à área de membro da Aline Loof está pronto. Crie sua senha por este link: ${link}`);
  return `<div class="adm-link">
    <input readonly value="${esc(link)}" onclick="this.select()">
    <div class="adm-link-acoes">
      <button class="btn" type="button" data-copiar="${esc(link)}">Copiar link</button>
      <a class="link" target="_blank" rel="noopener" href="https://wa.me/?text=${txt}">Enviar no WhatsApp</a>
      <a class="link" href="mailto:${esc(email)}?subject=${encodeURIComponent("Seu acesso · Aline Loof")}&body=${txt}">Enviar por e-mail</a>
    </div>
    <p class="adm-obs">O link vale por 24 horas e só pode ser usado uma vez.</p>
  </div>`;
}

// ---------- gaveta do membro ----------
function abrirGaveta(id) {
  const m = membros.find(x => x.id === id); if (!m) return;
  const d = m.dossie, eu = m.id === euId;
  const liberado = m.status !== "bloqueado";
  $("#g-corpo").innerHTML = `
    <div class="g-topo">
      <i class="g-av">${esc(iniciais(m))}</i>
      <div><h2>${esc(m.nome || "Sem nome")}</h2><p>${esc(m.email)}</p></div>
    </div>
    <div class="g-chips"><em class="adm-st ${m.status}">${ROT[m.status]}</em>${m.papel === "admin" ? '<em class="adm-tag">Admin</em>' : ""}<span>Convidado em ${data(m.criado_em)}</span><span>Último acesso: ${data(m.ultimo_acesso)}</span></div>

    <section class="g-sec">
      <div class="g-sec-cab"><b>1</b><div><h3>Acesso à área de membro</h3><p>${m.status === "pendente" ? "Ainda não criou a senha. Envie o link de convite." : liberado ? "Pode entrar e ver o dossiê." : "Não consegue entrar enquanto estiver bloqueado."}</p></div></div>
      ${eu ? "" : `<label class="g-switch"><input type="checkbox" id="g-bloq" ${liberado ? "checked" : ""} ${m.status === "pendente" ? "disabled" : ""}><span></span>${liberado ? "Acesso liberado" : "Acesso bloqueado"}</label>`}
      <button class="g-acao" type="button" id="g-link"><span>✉</span><div><b>${m.status === "pendente" ? "Enviar convite de novo" : "Enviar link para nova senha"}</b><small>Gera um link para mandar pelo WhatsApp ou e-mail</small></div><i>→</i></button>
      <div id="g-link-box"></div>
    </section>

    ${m.papel === "admin" && !d ? "" : `<section class="g-sec">
      <div class="g-sec-cab"><b>2</b><div><h3>Dossiê</h3><p>${d ? "Este é o documento que " + esc((m.nome || "o membro").split(" ")[0]) + " vê ao entrar." : "Escolha de onde vem o dossiê deste membro."}</p></div></div>
      ${d ? `<div class="g-doc"><span class="g-doc-ic">${d.origem === "gdoc" ? "G" : "W"}</span><div><b>${esc(d.titulo)}</b><small>${d.origem === "gdoc" ? "Google Docs" : "Arquivo .docx"} · atualizado em ${data(d.atualizado_em)}</small></div><button class="g-mini" type="button" id="g-previa">Ver</button></div>` : ""}
      <form id="g-form" class="g-form" ${d ? "hidden" : ""}>
        <div class="g-opcoes">
          <button type="button" class="g-op on" data-o="gdoc"><span>G</span><b>Google Docs</b><small>Cole o link. Sempre atualizado.</small></button>
          <button type="button" class="g-op" data-o="docx"><span>W</span><b>Arquivo .docx</b><small>Envie o arquivo do computador.</small></button>
        </div>
        <div class="campo"><input id="g-titulo" placeholder=" " value="${esc(d ? d.titulo : "Dossiê de Imagem e Marca Pessoal")}"><label for="g-titulo">Título que o membro vê</label></div>
        <div data-painel="gdoc"><div class="campo"><input id="g-url" placeholder=" " value="${d && d.origem === "gdoc" ? "https://docs.google.com/document/d/" + esc(d.gdoc_id) + "/edit" : ""}"><label for="g-url">Link do Google Docs</label></div></div>
        <div data-painel="docx" hidden><label class="g-drop" id="g-drop"><input type="file" id="g-file" accept=".docx"><span class="g-drop-ic">↑</span><b>Arraste o .docx aqui</b><small>ou clique para escolher · até 3 MB</small></label></div>
        <div class="g-form-acoes"><button class="btn" type="submit">${d ? "Salvar novo dossiê" : "Ligar dossiê"}</button>${d ? '<button class="g-mini" type="button" id="g-cancel">Cancelar</button>' : ""}</div>
        <p class="am-msg" aria-live="polite"></p>
      </form>
      ${d ? '<div class="g-doc-acoes"><button class="g-mini" type="button" id="g-trocar">Trocar documento</button><button class="g-mini perigo" type="button" id="g-tirar">Remover</button></div>' : ""}
      <div class="adm-previa" id="g-previa-box" hidden></div>
    </section>`}

    ${eu ? "" : `<details class="g-mais"><summary>Mais opções</summary>
      <button class="g-mini" type="button" id="g-papel">${m.papel === "admin" ? "Tirar acesso de administração" : "Dar acesso de administração"}</button>
      <button class="g-mini perigo" type="button" id="g-del">Excluir membro e dossiê</button>
    </details>`}`;

  $("#veu").hidden = false; $("#gaveta").classList.add("on"); $("#gaveta").setAttribute("aria-hidden", "false"); if ($("#gaveta").dataset.id !== m.id) $("#gaveta").scrollTop = 0; $("#gaveta").dataset.id = m.id;
  const form = $("#g-form"); let origem = "gdoc";
  if (form) {
    form.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
      origem = b.dataset.o;
      form.querySelectorAll("[data-o]").forEach(x => x.classList.toggle("on", x === b));
      form.querySelectorAll("[data-painel]").forEach(p => p.hidden = p.dataset.painel !== origem);
    });
    if (d && d.origem === "docx") form.querySelector('[data-o="docx"]').click();
    const drop = $("#g-drop"), file = $("#g-file");
    const nomeArq = f => { drop.querySelector("b").textContent = f ? f.name : "Arraste o .docx aqui"; drop.classList.toggle("tem", !!f); };
    file.onchange = () => nomeArq(file.files[0]);
    ["dragenter", "dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("sobre"); }));
    ["dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("sobre"); }));
    drop.addEventListener("drop", e => { const f = e.dataTransfer.files[0]; if (f) { const dt = new DataTransfer(); dt.items.add(f); file.files = dt.files; nomeArq(f); } });

    form.onsubmit = async e => {
      e.preventDefault();
      const m2 = form.querySelector(".am-msg"), btn = form.querySelector('button[type="submit"]');
      const erro = t => { m2.textContent = t; m2.className = "am-msg erro"; };
      m2.className = "am-msg"; m2.textContent = "";
      const corpo = { membro_id: m.id, titulo: $("#g-titulo").value };
      if (origem === "gdoc") { corpo.gdoc_url = $("#g-url").value.trim(); if (!corpo.gdoc_url) return erro("Cole o link do Google Docs."); }
      else {
        const f = file.files[0];
        if (!f) return erro("Escolha o arquivo .docx.");
        if (!/\.docx$/i.test(f.name)) return erro("O arquivo precisa ser .docx.");
        if (f.size > 3 * 1024 * 1024) return erro("O arquivo passa de 3 MB. Reduza as imagens ou use o link do Google Docs.");
        corpo.docx_base64 = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.readAsDataURL(f); });
      }
      btn.disabled = true; btn.textContent = "Salvando…";
      const r = await api("/api/admin/dossie", { method: "POST", body: JSON.stringify(corpo) });
      btn.disabled = false;
      if (!r.ok) { btn.textContent = d ? "Salvar novo dossiê" : "Ligar dossiê"; return erro(r.corpo.erro || "Erro ao salvar."); }
      await carregar(); abrirGaveta(m.id);
      toast(r.corpo.aviso ? "Salvo, mas: " + r.corpo.aviso : "Dossiê ligado.", !!r.corpo.aviso);
    };
  }
  const on = (sel, fn) => { const el = $(sel); if (el) el.onclick = fn; };
  on("#g-trocar", () => { form.hidden = false; $("#g-trocar").parentElement.hidden = true; });
  on("#g-cancel", () => { form.hidden = true; $("#g-trocar").parentElement.hidden = false; });
  on("#g-previa", async () => {
    const box = $("#g-previa-box");
    if (!box.hidden) { box.hidden = true; $("#g-previa").textContent = "Ver"; return; }
    box.hidden = false; $("#g-previa").textContent = "Fechar"; box.innerHTML = '<div class="am-fio"><i></i></div>';
    const r = await api("/api/admin/dossie?membro_id=" + m.id);
    box.innerHTML = r.ok ? '<article class="am-doc">' + r.corpo.html + "</article>" : '<p class="am-msg erro">' + esc(r.corpo.erro || "Não foi possível abrir.") + "</p>";
  });
  on("#g-tirar", async () => { if (!confirm("Remover o dossiê deste membro? Ele deixará de ver o conteúdo.")) return; await api("/api/admin/dossie", { method: "DELETE", body: JSON.stringify({ membro_id: m.id }) }); await carregar(); abrirGaveta(m.id); toast("Dossiê removido."); });
  on("#g-link", async () => {
    const r = await api("/api/admin/link", { method: "POST", body: JSON.stringify({ id: m.id }) });
    $("#g-link-box").innerHTML = r.ok ? linkCaixa(r.corpo.link, m.nome, m.email) : '<p class="am-msg erro">' + esc(r.corpo.erro) + "</p>";
  });
  const sw = $("#g-bloq");
  if (sw) sw.onchange = async () => { const novo = sw.checked ? "ativo" : "bloqueado"; const r = await api("/api/admin/membros", { method: "PATCH", body: JSON.stringify({ id: m.id, status: novo }) }); if (!r.ok) { sw.checked = !sw.checked; return toast(r.corpo.erro, true); } await carregar(); abrirGaveta(m.id); toast(novo === "bloqueado" ? "Acesso bloqueado." : "Acesso liberado."); };
  on("#g-papel", async () => { const novo = m.papel === "admin" ? "membro" : "admin"; if (novo === "admin" && !confirm("Dar acesso de administração a " + (m.nome || m.email) + "? Essa pessoa poderá ver e alterar todos os membros.")) return; const r = await api("/api/admin/membros", { method: "PATCH", body: JSON.stringify({ id: m.id, papel: novo }) }); if (!r.ok) return toast(r.corpo.erro, true); await carregar(); abrirGaveta(m.id); toast("Permissão atualizada."); });
  on("#g-del", async () => { if (!confirm("Excluir " + (m.nome || m.email) + " e o dossiê dele? Isso não pode ser desfeito.")) return; const r = await api("/api/admin/membros", { method: "DELETE", body: JSON.stringify({ id: m.id }) }); if (!r.ok) return toast(r.corpo.erro, true); fecharGaveta(); await carregar(); toast("Membro excluído."); });
}
function fecharGaveta() { $("#gaveta").dataset.id = ""; $("#gaveta").classList.remove("on"); $("#gaveta").setAttribute("aria-hidden", "true"); $("#veu").hidden = true; }

// ---------- convite ----------
function abrirConvite() { $("#cv-form-area").hidden = false; $("#cv-ok").hidden = true; $("#f-convite").reset(); $("#f-convite .am-msg").textContent = ""; $("#m-convite").hidden = false; setTimeout(() => $("#c-nome").focus(), 50); }
$("#f-convite").addEventListener("submit", async e => {
  e.preventDefault(); const f = e.target, m = f.querySelector(".am-msg"); m.className = "am-msg"; m.textContent = "Gerando…";
  const nome = $("#c-nome").value.trim(), email = $("#c-email").value.trim();
  const r = await api("/api/admin/membros", { method: "POST", body: JSON.stringify({ nome, email, papel: $("#c-admin").checked ? "admin" : "membro" }) });
  if (!r.ok) { m.textContent = r.corpo.erro; m.className = "am-msg erro"; return; }
  $("#cv-form-area").hidden = true;
  $("#cv-ok").innerHTML = `<span class="h-eyebrow"><i></i>Convite pronto</span><h2>Envie para <em>${esc(nome.split(" ")[0])}</em></h2><p class="adm-obs">Com o link, ${esc(nome.split(" ")[0])} cria a senha e já entra na área de membro.</p>` + linkCaixa(r.corpo.link, nome, email) + `<button class="link" type="button" id="cv-ver" style="margin-top:26px">Abrir ficha e ligar o dossiê →</button>`;
  $("#cv-ok").hidden = false;
  await carregar();
  $("#cv-ver").onclick = () => { $("#m-convite").hidden = true; abrirGaveta(r.corpo.id); };
});

// ---------- eventos gerais ----------
document.addEventListener("click", e => {
  const c = e.target.closest("[data-copiar]"); if (c) { navigator.clipboard.writeText(c.dataset.copiar).then(() => toast("Link copiado.")); }
  if (e.target.closest("[data-fechar]") || e.target.id === "veu") { fecharGaveta(); $("#m-convite").hidden = true; }
  if (e.target.id === "m-convite") $("#m-convite").hidden = true;
  const l = e.target.closest(".adm-linha[data-id]"); if (l) abrirGaveta(l.dataset.id);
  if (e.target.closest("[data-novo]")) abrirConvite();
  const card = e.target.closest(".adm-cards [data-f]"); if (card) { const b = $("#filtro").querySelector('[data-f="' + card.dataset.f + '"]'); if (b) b.click(); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") { fecharGaveta(); $("#m-convite").hidden = true; } });
$("#b-novo").onclick = abrirConvite;
$("#busca").oninput = e => { busca = e.target.value; desenhar(); };
$("#filtro").onclick = e => { const b = e.target.closest("button"); if (!b) return; filtro = b.dataset.f; $("#filtro").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); desenhar(); };
$("#b-sair").onclick = async () => { await (await sb()).auth.signOut(); location.reload(); };

function msgLogin(t, erro) { const m = $("#f-adm .am-msg"); m.textContent = t; m.className = "am-msg" + (erro ? " erro" : ""); }
$("#f-adm").addEventListener("submit", async e => {
  e.preventDefault(); msgLogin("Entrando…");
  const { error } = await (await sb()).auth.signInWithPassword({ email: $("#a-email").value.trim(), password: $("#a-senha").value });
  if (error) return msgLogin("E-mail ou senha incorretos.", true);
  entrar();
});

async function entrar() {
  const s = await sb(); const { data } = await s.auth.getSession();
  if (!data.session) return mostrar("#t-login");
  $("#eu-email").textContent = data.session.user.email;
  $("#hoje").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

  mostrar("#t-painel"); await carregar();
}
entrar().catch(e => { console.error(e); mostrar("#t-login"); msgLogin("Não foi possível conectar. Tente novamente.", true); });
