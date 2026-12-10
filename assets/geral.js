// Animações comuns a todas as páginas (entram em cascata, números contam, fotos com zoom suave)
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    var grupos = [".lista li", ".projeto", ".faq details", ".processo > div", ".depo > div", ".canais > div", ".pilares > div", ".ficha > div", ".journal > article", ".galeria > .foto", ".universo > .card"];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });
    grupos.forEach(function (sel) {
      var pais = new Map();
      document.querySelectorAll(sel).forEach(function (el) {
        var p = el.parentElement, i = pais.get(p) || 0; pais.set(p, i + 1);
        el.classList.add("cx"); el.style.setProperty("--d", (Math.min(i, 8) * 90) + "ms");
        if (el.getBoundingClientRect().top < innerHeight) setTimeout(function () { el.classList.add("in"); }, 200); else io.observe(el);
      });
    });
    // números grandes (01, 02…) contam ao aparecer
    document.querySelectorAll(".projeto .num, .processo .n, .pilares .n, .lista li span").forEach(function (b) {
      var fim = parseInt(b.textContent, 10); if (isNaN(fim)) return;
      var sufixo = b.textContent.replace(/^\d+/, "");
      var o = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; o.disconnect();
        var t0 = performance.now();
        (function passo(t) { var k = Math.min(1, (t - t0) / 1200); b.textContent = String(Math.round(fim * (1 - Math.pow(1 - k, 3)))).padStart(2, "0") + sufixo; if (k < 1) requestAnimationFrame(passo); })(t0);
      }); o.observe(b);
    });
    // linhas divisórias se desenham
    document.querySelectorAll(".page-hero").forEach(function (h) { h.classList.add("risco"); setTimeout(function () { h.classList.add("in-risco"); }, 600); });
  } catch (e) { console.warn("geral:", e); }
})();
// garantia: qualquer elemento já na tela que ainda não apareceu, aparece (mesmo se o observador falhar)
(function () {
  function confere() {
    var H = innerHeight;
    document.querySelectorAll(".cx:not(.in),.rv:not(.in),.foto:not(.in),.sp:not(.in),.n-pilar:not(.in),.n-lista:not(.in),.n-paineis:not(.in),.rodape-gigante:not(.in)").forEach(function (el) {
      var r = el.getBoundingClientRect(); if (r.top < H * .95 && r.bottom > 0) el.classList.add("in");
    });
  }
  addEventListener("scroll", confere, { passive: true });
  setInterval(confere, 500);
  addEventListener("load", confere);
})();
// topo claro só enquanto o cabeçalho está sobre o hero escuro
(function () {
  try {
    var h = document.querySelector("header.top.claro"), hero = document.querySelector("main > section"); if (!h || !hero) return;
    function v() { h.classList.toggle("claro", hero.getBoundingClientRect().bottom >= 60); }
    addEventListener("scroll", v, { passive: true }); v();
  } catch (e) { console.warn(e); }
})();
// assinatura: escreve quando aparece na tela
(function () {
  try {
    var intro = document.querySelector(".intro");
    document.querySelectorAll(".escreve").forEach(function (im) {
      if (im.closest(".intro")) { im.style.setProperty("--dur", "1.9s"); im.classList.add("on"); return; }
      if (im.closest(".n-hero")) { im.style.setProperty("--atraso", intro ? "2.4s" : ".3s"); im.style.setProperty("--dur", "3s"); }
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { im.classList.add("on"); io.disconnect(); } }, { threshold: .3 });
      io.observe(im);
      setTimeout(function () { var r = im.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) im.classList.add("on"); }, 1500);
    });
  } catch (e) { console.warn(e); }
})();
// topo da home: atrasa a entrada se houver abertura; foto sobe devagar ao rolar
(function () {
  try {
    if (document.querySelector(".intro")) document.body.classList.add("com-intro");
    var f = document.querySelector(".n-hero .n-foto"); if (!f || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    addEventListener("scroll", function () { var y = Math.min(scrollY, innerHeight); f.style.setProperty("--py", (y * -0.12).toFixed(1) + "px"); }, { passive: true });
  } catch (e) { console.warn(e); }
})();
// Sobre: citação, linha do tempo e foto final animam ao rolar
(function () {
  try {
    var cit = document.querySelector(".s-citacao"), tl = document.querySelector(".s-tl"), f2 = document.querySelector(".s-foto2");
    if (!cit && !tl && !f2) return;
    var itens = tl ? [].slice.call(tl.children) : [];
    function passo() {
      var H = innerHeight;
      if (cit && cit.getBoundingClientRect().top < H * .75) cit.classList.add("on");
      if (f2 && f2.getBoundingClientRect().top < H * .85) f2.classList.add("in");
      if (tl) {
        var r = tl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (H * .6 - r.top) / r.height));
        tl.style.setProperty("--p", p.toFixed(3));
        itens.forEach(function (li) { if (li.getBoundingClientRect().top < H * .78) li.classList.add("on"); });
      }
    }
    addEventListener("scroll", passo, { passive: true }); addEventListener("resize", passo); passo(); setInterval(passo, 600);
  } catch (e) { console.warn(e); }
})();
// garante que toda assinatura .escreve apareça ao entrar na tela (inclusive rodapé criado via JS)
(function () {
  function checa() {
    [].forEach.call(document.querySelectorAll("img.escreve:not(.on)"), function (im) {
      var r = im.getBoundingClientRect();
      if (r.top < innerHeight * .95 && r.bottom > 0) im.classList.add("on");
    });
  }
  addEventListener("scroll", checa, { passive: true }); addEventListener("load", checa); setInterval(checa, 700);
})();
// frase da avó acende palavra por palavra conforme a rolagem
(function () {
  try {
    var p = document.querySelector(".n-tinta-txt"); if (!p) return;
    var sec = p.closest(".n-tinta");
    (function quebra(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) f.appendChild(document.createTextNode(w));
            else { var s = document.createElement("span"); s.className = "pw"; s.textContent = w; f.appendChild(s); }
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1) quebra(c);
      });
    })(p);
    var ws = p.querySelectorAll(".pw");
    function passo() {
      var r = sec.getBoundingClientRect(), H = innerHeight;
      var k = Math.min(1, Math.max(0, (H * .85 - r.top) / (r.height * .75)));
      sec.style.setProperty("--lin", Math.min(1, k * 2).toFixed(2));
      var n = Math.round(k * ws.length * 1.15);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle("on", i < n);
    }
    addEventListener("scroll", passo, { passive: true }); addEventListener("resize", passo); passo();
  } catch (e) { console.warn(e); }
})();
// contato: botões "Solicitar proposta" chegam com o serviço já marcado
(function () {
  try {
    var p = new URLSearchParams(location.search).get("projeto"); if (!p) return;
    var r = [].filter.call(document.querySelectorAll('input[name="universo"]'), function (i) { return i.value === p; })[0];
    if (!r) { var map = { "Mentorias": "Imagem, Comunicação e Marca Pessoal" }; var v = map[p] || "Ainda não sei"; r = document.querySelector('input[name="universo"][value="' + v + '"]'); }
    if (r) r.checked = true;
    var m = document.getElementById("mensagem"); if (m && !m.value && p) m.value = "Tenho interesse em: " + p + ". ";
  } catch (e) { console.warn(e); }
})();
