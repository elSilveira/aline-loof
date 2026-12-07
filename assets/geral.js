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
