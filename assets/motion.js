// Movimento do site. Roda depois do painel trocar os textos.
(function () {
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var body = document.body;
  var pagina = body.getAttribute("data-pagina");

  // véu de transição (sai ao carregar, entra ao trocar de página)
  var veu = document.createElement("div"); veu.className = "veu cobre"; body.appendChild(veu);

  // intro só na primeira visita da sessão, na home
  var temIntro = !calmo && pagina === "home" && !sessionStorage.getItem("al-intro");
  if (temIntro) {
    sessionStorage.setItem("al-intro", "1");
    var it = document.createElement("div"); it.className = "intro";
    it.innerHTML = '<div class="nome">' + "ALINE LOOF".split("").map(function (c, i) {
      return '<span style="animation-delay:' + (i * 70) + 'ms">' + (c === " " ? "&nbsp;" : c) + "</span>";
    }).join("") + '</div><div class="linha"></div><small>Imagem · Comunicação · Marca pessoal</small><b class="cont">000</b><i class="barra"></i>';
    body.appendChild(it);
    (function () { var c = it.querySelector(".cont"), br = it.querySelector(".barra"), t0 = performance.now();
      (function passo(t) { var k = Math.min(1, (t - t0) / 2000), e = 1 - Math.pow(1 - k, 2.4);
        c.textContent = String(Math.round(e * 100)).padStart(3, "0"); br.style.transform = "scaleX(" + e + ")";
        if (k < 1) requestAnimationFrame(passo); })(t0);
      setTimeout(function () { c.textContent = "100"; br.style.transform = "scaleX(1)"; }, 2100); })();
    veu.className = "veu";
    body.style.overflow = "hidden";
    setTimeout(function () { it.classList.add("sai"); body.style.overflow = ""; comeca(); }, 2300);
    setTimeout(function () { it.remove(); }, 3500);
  } else {
    comeca(); setTimeout(function () { veu.classList.add("abre"); }, 60);
  }
  addEventListener("pageshow", function (e) { if (e.persisted) { veu.className = "veu abre"; } });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || calmo || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    var h = a.getAttribute("href");
    if (!/\.html(\?|#|$)/.test(h) || h.indexOf("http") === 0) return;
    if (a.pathname === location.pathname && a.hash) return;
    e.preventDefault();
    veu.className = "veu"; void veu.offsetWidth; veu.classList.add("cobre");
    setTimeout(function () { location.href = a.href; }, 650);
  });

  // quebra títulos em palavras
  function quebra(el) {
    var i = 0;
    (function anda(n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"); w.className = "w";
            w.innerHTML = '<span style="--i:' + (i++) + '"></span>'; w.firstChild.textContent = p;
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== "BR") anda(c);
      });
    })(el);
    el.classList.add("sp");
  }

  function comeca() {
    if (calmo) { document.querySelectorAll(".rv,.foto").forEach(function (e) { e.classList.add("in"); }); return; }

    document.querySelectorAll("main h1:not(.n-nome), main h2:not(.n-fill)").forEach(quebra);

    // faixa corrida na home, logo depois da abertura
    if (pagina === "home" && !body.classList.contains("noir")) {
      var frases = ["Roupas, por si só, são apenas tecidos.", "Seu armário é uma autobiografia.", "Não seja morna.", "Que o seu valor nunca esteja aberto à negociação.", "Muito além do que se veste."];
      var f = document.createElement("div"); f.className = "faixa"; f.setAttribute("aria-hidden", "true");
      var um = frases.map(function (t) { return "<span>" + t + "</span>"; }).join("");
      f.innerHTML = '<div class="trilho">' + um + um + "</div>";
      var hero = document.querySelector(".hero"); hero && hero.after(f);
    }

    // manifesto acende palavra por palavra com a rolagem
    var acende = [];
    document.querySelectorAll(".manifesto blockquote").forEach(function (b) {
      b.classList.add("acende");
      b.innerHTML = b.textContent.split(/\s+/).map(function (p) { return '<span class="pal">' + p + "</span>"; }).join(" ");
      acende.push(b);
    });

    // revelar ao entrar na tela
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: "0px 0px -6% 0px" });
    var alvos = document.querySelectorAll(".sp,.foto,.rv");
    alvos.forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else io.observe(el);
    });
    // garantia: se algo não revelou (aba em segundo plano, impressão), mostra ao passar da tela
    addEventListener("scroll", function () {
      alvos.forEach(function (el) { if (!el.classList.contains("in") && el.getBoundingClientRect().top < innerHeight * .9) el.classList.add("in"); });
    }, { passive: true });


    // ===== visual moderno =====
    var abre = document.querySelector(".hero,.page-hero,.cema-hero");
    if (abre) {
      var g = document.createElement("div"); g.className = "gigante"; g.setAttribute("aria-hidden", "true");
      g.textContent = pagina === "cema" ? "Iracema" : pagina === "home" || pagina === "sobre" ? "Loof" : (document.title.split(" ·")[0]);
      abre.prepend(g);
      addEventListener("scroll", function () { g.style.setProperty("--gx", (scrollY * -0.25) + "px"); }, { passive: true });
      if (abre.classList.contains("hero")) { var r = document.createElement("div"); r.className = "rolar"; r.innerHTML = "<i></i>Role"; abre.appendChild(r); }
    }
    var n = 0;
    document.querySelectorAll("main section .eyebrow").forEach(function (e) { if (!e.closest(".hero,.page-hero,.journal,.cema-hero")) e.setAttribute("data-n", String(++n).padStart(2, "0")); });
    var rod = document.querySelector("footer.rodape");
    if (rod) {
      var rg = document.createElement("div"); rg.className = "rodape-gigante"; rg.setAttribute("aria-hidden", "true");
      rg.innerHTML = "Aline Loof".split("").map(function (c, i) { return '<span style="transition-delay:' + i * 45 + 'ms">' + (c === " " ? "&nbsp;" : c) + "</span>"; }).join("");
      rod.appendChild(rg); io.observe(rg);
    }
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) document.querySelectorAll(".card .foto,.journal .foto,.works .foto").forEach(function (f) {
      f.classList.add("tilt"); var pai = f.parentElement;
      pai.addEventListener("mousemove", function (e) { var r = f.getBoundingClientRect(); f.style.transform = "rotateY(" + ((e.clientX - r.left) / r.width - .5) * 8 + "deg) rotateX(" + ((e.clientY - r.top) / r.height - .5) * -8 + "deg) scale(.97)"; });
      pai.addEventListener("mouseleave", function () { f.style.transform = ""; });
    });
    // rolagem: parallax, progresso, cabeçalho some/volta, manifesto
    var fotos = [].slice.call(document.querySelectorAll(".foto"));
    var barra = document.createElement("div"); barra.className = "progresso"; body.appendChild(barra);
    var topo = document.querySelector("header.top"), ultimo = 0, pedido = false;
    function quadro() {
      pedido = false;
      var y = scrollY, H = innerHeight;
      barra.style.transform = "scaleX(" + (y / Math.max(1, document.documentElement.scrollHeight - H)) + ")";
      if (topo && !body.classList.contains("aberto")) topo.classList.toggle("some", y > ultimo && y > 300);
      ultimo = y;
      fotos.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        el.style.setProperty("--py", (((r.top + r.height / 2) - H / 2) / H * -40).toFixed(1) + "px");
      });
      acende.forEach(function (b) {
        var r = b.getBoundingClientRect(), pal = b.children;
        var p = Math.min(1, Math.max(0, (H * .85 - r.top) / (r.height + H * .35)));
        for (var i = 0; i < pal.length; i++) pal[i].classList.toggle("on", i < p * pal.length * 1.15);
      });
    }
    addEventListener("scroll", function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
    quadro();

    // cursor e botões-ímã (só com mouse)
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
      body.classList.add("com-cursor");
      var c = document.createElement("div"), a = document.createElement("div");
      c.className = "cur"; a.className = "cur-a"; body.append(c, a);
      var mx = innerWidth / 2, my = innerHeight / 2, ax = mx, ay = my;
      addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; c.style.transform = "translate(" + mx + "px," + my + "px)"; });
      (function segue() { ax += (mx - ax) * .16; ay += (my - ay) * .16; a.style.transform = "translate(" + ax + "px," + ay + "px)"; requestAnimationFrame(segue); })();
      document.addEventListener("mouseover", function (e) {
        var t = e.target.closest ? e.target : e.target.parentElement;
        var card = t.closest(".card,.journal a,.journal article,.works .w,.galeria .foto");
        var lnk = t.closest("a,button,summary,select,input,textarea,label");
        a.classList.toggle("grande", !!card);
        a.setAttribute("data-t", card ? (card.closest(".galeria") ? "Ver" : "Abrir") : "");
        a.classList.toggle("link-on", !card && !!lnk);
      });
      document.addEventListener("mouseleave", function () { a.style.opacity = c.style.opacity = 0; });
      document.addEventListener("mouseenter", function () { a.style.opacity = c.style.opacity = 1; });

      document.querySelectorAll(".btn,.whats").forEach(function (b) {
        b.addEventListener("mousemove", function (e) {
          var r = b.getBoundingClientRect();
          b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .25) + "px," + ((e.clientY - r.top - r.height / 2) * .35) + "px)";
        });
        b.addEventListener("mouseleave", function () { b.style.transform = ""; });
      });

      // foto da abertura acompanha levemente o mouse
      var hf = document.querySelector(".hero .foto");
      if (hf) document.querySelector(".hero").addEventListener("mousemove", function (e) {
        hf.style.transform = "translate(" + ((e.clientX / innerWidth - .5) * -14) + "px," + ((e.clientY / innerHeight - .5) * -10) + "px) scale(1.03)";
      });
    }
  }
})();
