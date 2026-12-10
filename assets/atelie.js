// Camada "ateliê". Feita para nunca quebrar: cada efeito roda isolado,
// e se algo falhar o site continua normal.
(function () {
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var body = document.body, pagina = body.getAttribute("data-pagina");
  var NS = "http://www.w3.org/2000/svg";
  function seguro(fn) { try { fn(); } catch (e) { if (window.console) console.warn("atelie:", e); } }
  function el(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  var aoRolar = [];
  var pedido = false;
  addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(function () { pedido = false; aoRolar.forEach(function (f) { seguro(f); }); }); } }, { passive: true });

  if (calmo) return;

  // 4) Cartela de cores em leque, na foto da abertura (home)
  seguro(function () {
    if (pagina !== "home" || document.body.classList.contains("noir")) return;
    var foto = document.querySelector(".hero .foto"); if (!foto) return;
    var cores = [["#292929", "Chumbo", "#F1EFE8"], ["#33322F", "Chocolate", "#F1EFE8"], ["#B8B3AA", "Greige", "#292929"], ["#F1EFE8", "Off-white", "#292929"], ["#FFFFFF", "Branco", "#292929"]];
    var l = document.createElement("button");
    l.className = "leque"; l.type = "button"; l.setAttribute("aria-label", "Cartela de cores da marca");
    l.style.background = "none"; l.style.border = "0"; l.style.padding = "0";
    l.innerHTML = "<small>Cartela · Aline Loof</small>" + cores.map(function (c, i) {
      return '<div class="lam" style="--k:' + i + ';background:' + c[0] + ';color:' + c[2] + ';transition-delay:' + (i * 70) + 'ms"><span>' + c[1] + "</span></div>";
    }).join("");
    foto.parentElement.appendChild(l);
    l.style.position = "absolute";
    var abrir = function () { l.classList.add("aberto"); };
    setTimeout(abrir, document.querySelector(".intro") ? 3100 : 1100);
    l.addEventListener("click", function () { l.classList.toggle("aberto"); });
    aoRolar.push(function () { l.style.setProperty("--giro", Math.min(18, scrollY * .03) + "deg"); });
  });

  aoRolar.forEach(function (f) { seguro(f); });
})();
// depois que o título termina de subir, libera o corte (acentos e itálicos nunca ficam cortados)
(function () {
  function libera() { document.querySelectorAll(".sp.in:not(.feito-pendente)").forEach(function (h) { setTimeout(function () { h.classList.add("feito"); }, 1800); h.classList.add("feito-pendente"); }); }
  setInterval(libera, 700);
})();
