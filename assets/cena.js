// Cenas de rolagem. Cada uma isolada: se falhar, a página segue normal.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pagina = document.body.getAttribute("data-pagina");
  var cenas = [];
  function seguro(fn) { try { fn(); } catch (e) { console.warn("cena:", e); } }
  function prog(el) { var r = el.getBoundingClientRect(), total = r.height - innerHeight; return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0; }
  var suave = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  // A) faixa de seda (WebGL em tech.js) com a frase da marca — rola normal, sem travar
  seguro(function () {
    if (pagina !== "home" || document.body.classList.contains("noir")) return;
    var ref = document.querySelector(".faixa") || document.querySelector(".hero"); if (!ref) return;
    var s = document.createElement("section"); s.className = "seda-bloco";
    s.innerHTML = '<div class="seda-txt"><span class="eyebrow">Identidade · Repertório · Autoridade</span><h2>Muito além<br><em>da estética.</em></h2></div>';
    ref.after(s);
    var h = s.querySelector("h2");
    cenas.push(function () {
      var r = s.getBoundingClientRect();
      var p = (innerHeight - r.top) / (innerHeight + r.height); // 0..1 enquanto passa
      h.style.transform = "translateY(" + ((p - .5) * -60).toFixed(1) + "px)";
    });
  });

  // B) "Meu universo": carrossel livre (arrasta com o dedo ou o mouse), com leve inclinação pela velocidade
  seguro(function () {
    if (pagina !== "home" || document.body.classList.contains("noir")) return;
    var trilho = document.querySelector(".universo"); if (!trilho) return;
    trilho.classList.add("carrossel");
    [].forEach.call(trilho.querySelectorAll(".rv,.foto"), function (e) { e.classList.add("in"); });
    [].forEach.call(trilho.children, function (e) { e.classList.add("in"); });
    var cab = trilho.parentElement.querySelector(".cabeca");
    var cont = document.createElement("div"); cont.className = "horiz-cont"; cab && cab.appendChild(cont);
    var n = trilho.children.length, ultimo = trilho.scrollLeft, vel = 0;
    function atualiza() {
      var max = trilho.scrollWidth - trilho.clientWidth;
      var p = max > 0 ? trilho.scrollLeft / max : 0;
      cont.textContent = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    }
    trilho.addEventListener("scroll", atualiza, { passive: true }); atualiza();
    (function inclina() {
      var d = trilho.scrollLeft - ultimo; ultimo = trilho.scrollLeft;
      vel += (d - vel) * .2;
      var k = Math.max(-6, Math.min(6, vel * .25));
      for (var i = 0; i < trilho.children.length; i++) trilho.children[i].style.transform = "skewX(" + (-k).toFixed(2) + "deg)";
      requestAnimationFrame(inclina);
    })();
    // arrastar com o mouse
    var arrastando = false, x0 = 0, s0 = 0, moveu = false;
    trilho.addEventListener("mousedown", function (e) { arrastando = true; moveu = false; x0 = e.clientX; s0 = trilho.scrollLeft; trilho.classList.add("pega"); e.preventDefault(); });
    addEventListener("mousemove", function (e) { if (!arrastando) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) moveu = true; trilho.scrollLeft = s0 - dx * 1.3; });
    addEventListener("mouseup", function () { arrastando = false; trilho.classList.remove("pega"); });
    trilho.addEventListener("click", function (e) { if (moveu) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  // C) rolagem com inércia no computador (fluida, sem "trancos" de slide)
  seguro(function () {
    if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    document.documentElement.style.scrollBehavior = "auto";
    var alvo = scrollY, atual = scrollY, rodando = false;
    function max() { return document.documentElement.scrollHeight - innerHeight; }
    addEventListener("wheel", function (e) {
      if (e.ctrlKey || document.body.classList.contains("aberto")) return;
      var el = e.target.closest && e.target.closest(".carrossel,textarea,select");
      if (el && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      var d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      if (!rodando) { alvo = scrollY; atual = scrollY; }
      alvo = Math.max(0, Math.min(max(), alvo + d));
      if (!rodando) { rodando = true; requestAnimationFrame(passo); }
    }, { passive: false });
    function passo() {
      atual += (alvo - atual) * .09;
      if (Math.abs(alvo - atual) < .5) { atual = alvo; rodando = false; }
      scrollTo(0, atual);
      if (rodando) requestAnimationFrame(passo);
    }
    addEventListener("keydown", function () { rodando = false; });
  });

  var pedido = false;
  function roda() { pedido = false; cenas.forEach(function (f) { seguro(f); }); }
  addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(roda); } }, { passive: true });
  addEventListener("resize", roda);
  roda();
})();
