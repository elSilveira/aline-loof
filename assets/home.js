// Interações da home "noir". Cada parte isolada.
(function () {
  function seguro(fn) { try { fn(); } catch (e) { console.warn("home:", e); } }
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // nome gigante: letras sobem uma a uma
  seguro(function () {
    var n = document.querySelector(".n-nome"); if (!n) return;
    var i = 0;
    n.querySelectorAll(":scope > span").forEach(function (sp) {
      var alvo = sp.querySelector("em") || sp;
      var txt = alvo.textContent; alvo.textContent = "";
      txt.split("").forEach(function (c) {
        var l = document.createElement("span"); l.className = "l"; l.textContent = c;
        l.style.transitionDelay = (300 + i++ * 70) + "ms"; alvo.appendChild(l);
      });
    });
    var atraso = document.querySelector(".intro") ? 2300 : 150;
    setTimeout(function () { n.classList.add("n-nome-in"); }, calmo ? 0 : atraso);
    // nome se afasta levemente ao rolar
    addEventListener("scroll", function () {
      var y = Math.min(scrollY, innerHeight);
      n.style.transform = "translateY(" + (y * .25) + "px)";
      n.style.opacity = 1 - y / innerHeight * .9;
    }, { passive: true });
  });

  // lista de projetos: prévia segue o cursor (computador)
  seguro(function () {
    var prev = document.querySelector(".n-previa"), lista = document.querySelector(".n-lista");
    if (!prev || !lista || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    var fotos = prev.querySelectorAll(".foto");
    fotos.forEach(function (f) { f.classList.add("in"); });
    var x = 0, y = 0, px = 0, py = 0, ativo = false;
    lista.querySelectorAll("li").forEach(function (li, i) {
      li.addEventListener("mouseenter", function () {
        ativo = true; prev.classList.add("on");
        fotos.forEach(function (f, k) { f.classList.toggle("on", k === i); f.style.zIndex = k === i ? 2 : 1; });
      });
    });
    lista.addEventListener("mouseleave", function () { ativo = false; prev.classList.remove("on"); });
    addEventListener("mousemove", function (e) { x = e.clientX; y = e.clientY; });
    (function loop() {
      px += (x - px) * .12; py += (y - py) * .12;
      var rot = Math.max(-8, Math.min(8, (x - px) * .08));
      prev.style.left = px + "px"; prev.style.top = py + "px";
      prev.style.rotate = rot + "deg";
      requestAnimationFrame(loop);
    })();
  });

  // depoimentos: troca automática com barra de tempo
  seguro(function () {
    var figs = document.querySelectorAll(".n-depo figure"); if (!figs.length) return;
    var num = document.querySelector(".n-depo-n"), barra = document.querySelector(".n-depo-barra");
    var i = 0, t0 = performance.now(), DUR = 7000, pausa = false;
    function vai(k) {
      figs[i].classList.remove("on");
      i = (k + figs.length) % figs.length;
      figs[i].classList.add("on");
      num.textContent = String(i + 1).padStart(2, "0") + " / " + String(figs.length).padStart(2, "0");
      t0 = performance.now();
    }
    document.querySelectorAll(".n-depo-nav button").forEach(function (b) {
      b.addEventListener("click", function () { vai(i + +b.dataset.d); });
    });
    var palco = document.querySelector(".n-depo-palco");
    palco.addEventListener("mouseenter", function () { pausa = true; });
    palco.addEventListener("mouseleave", function () { pausa = false; t0 = performance.now() - (barra._p || 0) * DUR; });
    (function loop(agora) {
      if (!pausa && !calmo) {
        var p = (agora - t0) / DUR; barra._p = p;
        barra.style.setProperty("--b", Math.min(1, p));
        if (p >= 1) vai(i + 1);
      }
      requestAnimationFrame(loop);
    })(performance.now());
  });
})();
// faixa: corre sozinha e acelera/inverte com a velocidade da rolagem
(function () {
  try {
    var t = document.querySelector(".n-trilho"); if (!t || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var x = 0, dir = 1, vel = 0, ultimo = scrollY;
    (function loop() {
      var d = scrollY - ultimo; ultimo = scrollY;
      if (d) dir = d > 0 ? 1 : -1;
      vel += (Math.abs(d) * .35 - vel) * .1;
      x -= dir * (.6 + vel);
      var metade = t.scrollWidth / 2;
      if (x <= -metade) x += metade; if (x > 0) x -= metade;
      t.style.transform = "translate3d(" + x + "px,0,0)";
      requestAnimationFrame(loop);
    })();
  } catch (e) { console.warn(e); }
})();
// ===== mais animações =====
(function () {
  function seguro(fn) { try { fn(); } catch (e) { console.warn("home+:", e); } }
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); if (e.target._ao) e.target._ao(); } }); }, { threshold: .2 });
  ["n-pilar", "n-lista", "n-paineis"].forEach(function (c) { document.querySelectorAll("." + c).forEach(function (el) { io.observe(el); }); });

  // lista: atraso em cascata
  seguro(function () { document.querySelectorAll(".n-lista li").forEach(function (li, i) { li.style.transitionDelay = (i * 70) + "ms"; }); });

  // pilares: números contam
  seguro(function () {
    document.querySelectorAll(".n-pilar").forEach(function (p) {
      var b = p.querySelector("b"); if (!b) return; var fim = +b.textContent; b.textContent = "00";
      p._ao = function () {
        var t0 = performance.now();
        (function passo(t) { var k = Math.min(1, (t - t0) / 1400); b.textContent = String(Math.round(fim * (1 - Math.pow(1 - k, 3)))).padStart(2, "0"); if (k < 1) requestAnimationFrame(passo); })(t0);
      };
      if (calmo) b.textContent = String(fim).padStart(2, "0");
    });
  });

  // nome: letras fogem levemente do cursor
  seguro(function () {
    var n = document.querySelector(".n-nome"); if (!n || !mouse || calmo) return;
    var ls = n.querySelectorAll(".l");
    return;
    document.querySelector(".n-hero").addEventListener("mousemove", function (e) {
      if (!n.classList.contains("vivo")) return;
      ls.forEach(function (l) {
        var r = l.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy);
        var f = Math.max(0, 1 - d / 260);
        l.style.transform = "translate(" + (-dx / d * f * 18 || 0) + "px," + (-f * 34) + "px) rotate(" + (dx / d * f * -6 || 0) + "deg)";
      });
    });
    document.querySelector(".n-hero").addEventListener("mouseleave", function () { ls.forEach(function (l) { l.style.transform = ""; }); });
  });

  // rolagem: parallax nos trabalhos, convite que se preenche, selo acelera
  seguro(function () {
    if (calmo) return;
    var arts = [].slice.call(document.querySelectorAll(".n-grade article"));
    var vel = [.0, -.08, .06, -.04];
    var conv = document.querySelector(".n-convite h2"), selo = document.querySelector(".n-selo svg");
    var giro = 0, ultimo = scrollY, cel = innerWidth < 981;
    (function loop() {
      var H = innerHeight;
      if (!cel) arts.forEach(function (a, i) {
        var r = a.getBoundingClientRect(); if (r.bottom < -200 || r.top > H + 200) return;
        a.style.transform = "translateY(" + ((r.top + r.height / 2 - H / 2) * vel[i % 4]).toFixed(1) + "px)";
      });
      if (conv) { var r = conv.getBoundingClientRect(); var p = Math.min(1, Math.max(0, (H * .9 - r.top) / (H * .6))); conv.style.setProperty("--f", (p * 100).toFixed(1) + "%"); }
      if (selo) { var d = Math.abs(scrollY - ultimo); giro += .25 + d * .4; selo.style.animation = "none"; selo.style.transform = "rotate(" + giro + "deg)"; }
      ultimo = scrollY;
      requestAnimationFrame(loop);
    })();
  });
})();
// miniaturas dentro das linhas da lista
(function () {
  try {
    var tons = ["", "b", "c", "d", "", "c", "b"];
    document.querySelectorAll(".n-lista a").forEach(function (a, i) {
      var m = document.createElement("span"); m.className = "foto mini in " + tons[i % 7]; m.setAttribute("aria-hidden", "true");
      m.innerHTML = '<span class="mono"><b>AL</b></span>';
      a.insertBefore(m, a.querySelector("i"));
    });
  } catch (e) { console.warn(e); }
})();
// foto da Aline acompanha o mouse de leve (só computador)
(function () {
  try {
    var f = document.querySelector(".n-hero .n-foto"); if (!f || !matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    addEventListener("pointermove", function (e) { f.style.setProperty("--fx", ((e.clientX / innerWidth - .5) * -18).toFixed(1) + "px"); f.style.setProperty("--fy", ((e.clientY / innerHeight - .5) * -10).toFixed(1) + "px"); }, { passive: true });
  } catch (e) { console.warn(e); }
})();
