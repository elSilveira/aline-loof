// Cenas 3D em linhas para as páginas internas (mesmo traço do manequim da home).
// Cada página ganha um objeto do universo do ateliê que se monta, gira e segue o mouse.
(function () {
  var pg = document.body.getAttribute("data-pagina");
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PI2 = Math.PI * 2;
  function anel(r, y, n, rz) { var p = []; for (var a = 0; a <= n; a++) { var t = a / n * PI2; p.push([Math.cos(t) * r, y, Math.sin(t) * r * (rz || 1)]); } return p; }

  var CENAS = {
    // carretel com a linha se enrolando
    sobre: { et: ["Carretel", "Linha", "Fio"], f: function (t) {
      var L = [];
      [-2.2, 2.2].forEach(function (y) { L.push(anel(2.4, y, 60)); L.push(anel(2.1, y + (y < 0 ? .25 : -.25), 60)); });
      for (var i = 0; i < 12; i++) { var a = i / 12 * PI2; L.push([[Math.cos(a) * .8, -2, Math.sin(a) * .8], [Math.cos(a) * .8, 2, Math.sin(a) * .8]]); }
      var h = []; for (var k = 0; k <= 520; k++) { var q = k / 520, a = q * PI2 * 26 + t / 40; h.push([Math.cos(a) * 1.35, -1.85 + q * 3.7, Math.sin(a) * 1.35]); } L.push({ p: h, c: 1 });
      var s = []; for (var k = 0; k <= 60; k++) { var q = k / 60; s.push([1.35 + q * 3, 1.85 - q * 3.5 + Math.sin(q * 6 + t / 25) * .3, Math.sin(q * 4) * .6]); } L.push({ p: s, c: 1 });
      return L; } },
    // molde de tecido: malha que se dobra e desdobra
    projetos: { et: ["Molde", "Corte", "Dobra"], f: function (t) {
      var L = [], N = 14, dob = (Math.sin(t / 90) * .5 + .5) * 1.4;
      function pt(i, j) { var u = i / N * 6 - 3, v = j / N * 6 - 3, x = u, y = Math.sin(u * .9 + t / 40) * .35, z = v;
        if (u > 0) { var a = dob; x = u * Math.cos(a); y += u * Math.sin(a); } return [x, y, z]; }
      for (var i = 0; i <= N; i++) { var a = [], b = []; for (var j = 0; j <= N; j++) { a.push(pt(i, j)); b.push(pt(j, i)); } L.push(a); L.push(b); }
      var c = []; for (var k = 0; k <= 80; k++) { var th = k / 80 * PI2; c.push([-1.5 + Math.cos(th) * 1.1, .02, Math.sin(th) * 1.8]); } L.push({ p: c, c: 1, tr: 1 });
      return L; } },
    // A Casa de Dentro: uma casa em arame se constrói, com um coração de luz
    mentorias: { et: ["Alicerce", "Paredes", "Telhado", "Dentro"], f: function (t) {
      var L = [], w = 2.2, d = 1.8, hh = 2.4;
      L.push([[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w, 0, -d]]);
      [[-w, -d], [w, -d], [w, d], [-w, d]].forEach(function (c) { L.push([[c[0], 0, c[1]], [c[0], hh, c[1]]]); });
      L.push([[-w, hh, -d], [w, hh, -d], [w, hh, d], [-w, hh, d], [-w, hh, -d]]);
      L.push([[-w, hh, -d], [0, hh + 1.6, -d], [w, hh, -d]]); L.push([[-w, hh, d], [0, hh + 1.6, d], [w, hh, d]]); L.push([[0, hh + 1.6, -d], [0, hh + 1.6, d]]);
      L.push([[-.5, 0, d], [-.5, 1.4, d], [.5, 1.4, d], [.5, 0, d]]);
      for (var r = 1; r <= 3; r++) { var s = .25 * r + Math.sin(t / 30 + r) * .06; L.push({ p: anel(s, 1.3 + Math.sin(t / 40) * .1, 40).map(function (p) { return [p[0], p[1] + p[2] * 0, p[2]]; }), c: 1 }); }
      return L; } },
    // Cema: tecido drapeado ondulando
    cema: { et: ["Tecido", "Drapeado", "Movimento"], f: function (t) {
      var L = [], N = 22;
      function pt(i, j) { var u = i / N, v = j / N; var x = (u - .5) * 6, y = 4 - v * 5.5; var z = Math.sin(u * 9 + t / 28) * .5 * v + Math.cos(v * 5 + t / 35) * .25; x += Math.sin(v * 3 + t / 50) * .4 * v; return [x, y - 1.5, z]; }
      for (var i = 0; i <= N; i += 1) { var a = []; for (var j = 0; j <= N; j++) a.push(pt(i, j)); L.push(i % 4 ? a : { p: a, c: 1 }); }
      for (var j = 0; j <= N; j += 3) { var b = []; for (var i = 0; i <= N; i++) b.push(pt(i, j)); L.push(b); }
      return L; } },
    // Journal: livro aberto com páginas virando
    journal: { et: ["Capa", "Páginas", "Leitura"], f: function (t) {
      var L = [], W = 2.6, D = 3.4;
      function folha(a, cur) { var p = []; for (var k = 0; k <= 16; k++) { var q = k / 16, r = q * W; var aa = a + Math.sin(q * Math.PI) * cur; p.push([Math.cos(aa) * r, Math.sin(aa) * r, 0]); } return p; }
      function lados(a, cur, c) { var f = folha(a, cur); L.push({ p: f.map(function (p) { return [p[0], p[1], -D / 2]; }), c: c }); L.push({ p: f.map(function (p) { return [p[0], p[1], D / 2]; }), c: c }); var e = f[f.length - 1]; L.push({ p: [[e[0], e[1], -D / 2], [e[0], e[1], D / 2]], c: c }); }
      for (var i = 0; i < 6; i++) { lados(.12 + i * .03, .08, 0); lados(Math.PI - .12 - i * .03, -.08, 0); }
      var v = ((t / 160) % 1), a = .3 + v * (Math.PI - .6); lados(a, -.35 * Math.sin(v * Math.PI), 1);
      for (var k = 1; k < 7; k++) L.push([[.5, .3, -D / 2 + k * .45], [2.1, .35, -D / 2 + k * .45]]);
      return L; } },
    // Contato: novelo de linha girando, com o fio saindo
    contato: { et: ["Fio", "Novelo", "Conexão"], f: function (t) {
      var L = [];
      for (var i = 0; i < 9; i++) { var ax = i * .7, ay = i * 1.3, p = []; for (var k = 0; k <= 60; k++) { var a = k / 60 * PI2, x = Math.cos(a) * 1.9, y = Math.sin(a) * 1.9, z = 0; var y2 = y * Math.cos(ax) - z * Math.sin(ax), z2 = y * Math.sin(ax); var x3 = x * Math.cos(ay) + z2 * Math.sin(ay), z3 = -x * Math.sin(ay) + z2 * Math.cos(ay); p.push([x3, y2 + 2, z3]); } L.push(p); }
      var s = []; for (var k = 0; k <= 70; k++) { var q = k / 70; s.push([1.9 + q * 3.2, 2 - q * 2 + Math.sin(q * 8 + t / 20) * .25, Math.cos(q * 5) * .5]); } L.push({ p: s, c: 1 });
      return L; } }
  };
  var ROT = {
    sobre: ["Iracema", "A mãe", "O ateliê", "Cema · 2021", "Identidade"],
    projetos: ["Marca Pessoal", "Identidade e Estilo", "Corporativos", "Assessoria", "Dress Code", "Styling", "Coloração", "Visagismo"],
    mentorias: ["Auto imagem", "Auto estima", "Auto segurança"],
    cema: ["Sob medida", "Exclusivo", "Intenção", "Iracema"],
    repertorio: ["Repertório", "Coerência", "Narrativa", "Visão de mundo"],
    contato: ["Identidade", "Repertório", "Posicionamento", "Direção"]
  };
  var C = CENAS[pg === "repertorio" ? "journal" : pg]; if (!C) return;
  if (pg === "sobre" && document.querySelector("main > section .foto img")) return;
  var sec = document.querySelector("main > section"); if (!sec) return;
  try {
    var escuro = sec.classList.contains("dark") || pg === "sobre";
    var host = pg === "sobre" ? (sec.querySelector(".foto") || sec) : sec;
    var cv = document.createElement("canvas"); cv.className = "cena3d c3-" + pg; cv.setAttribute("aria-hidden", "true");
    var lv = document.createElement("div"); lv.className = "m-etapa c3-etapa"; lv.setAttribute("aria-hidden", "true");
    host.appendChild(cv); if (host === sec) sec.appendChild(lv);
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    var cx = cv.getContext("2d"), vis = true, mx = 0, my = 0, tmx = 0, tmy = 0, t0 = performance.now();
    addEventListener("pointermove", function (e) { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
    var DPR = function () { return Math.min(devicePixelRatio || 1, innerWidth > 980 ? 2 : 1.5); };
    function rs() { var r = DPR(); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; }
    addEventListener("resize", rs); rs();
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !vis) requestAnimationFrame(draw); vis = v; }).observe(cv);
    var base = escuro ? "241,239,232" : "41,41,41", acc = escuro ? "184,179,170" : "51,50,47";
    function draw() {
      if (!vis) return;
      var t = calmo ? 0 : (performance.now() - t0) / 16, w = cv.width, h = cv.height, dp = DPR();
      if (!w || !h) { rs(); if (!calmo) requestAnimationFrame(draw); return; }
      mx += (tmx - mx) * .05; my += (tmy - my) * .05;
      var ang = .5 + t / 520 + mx * 1.1, incl = .3 + my * .25, s = Math.min(w, h) / 11, ox = w / 2, oy = h * (pg === "sobre" ? .5 : pg === "projetos" ? .5 : .62);
      var cA = Math.cos(ang), sA = Math.sin(ang);
      function P(p) { var X = p[0] * cA - p[2] * sA, Z = p[0] * sA + p[2] * cA; return [ox + X * s, oy - p[1] * s + Z * s * incl, Z]; }
      cx.clearRect(0, 0, w, h); cx.lineCap = cx.lineJoin = "round";
      var sh = P([0, -2.6, 0]), sg = cx.createRadialGradient(sh[0], sh[1], 0, sh[0], sh[1], s * 3.2); sg.addColorStop(0, "rgba(" + base + ",.10)"); sg.addColorStop(1, "rgba(" + base + ",0)"); cx.save(); cx.translate(sh[0], sh[1]); cx.scale(1, .3); cx.translate(-sh[0], -sh[1]); cx.fillStyle = sg; cx.beginPath(); cx.arc(sh[0], sh[1], s * 3.2, 0, PI2); cx.fill(); cx.restore();
      var L = C.f(t), n = L.length, pb = Math.min(1, t / 170), built = calmo ? n : n * (1 - Math.pow(1 - pb, 3));
      var et = C.et, st = Math.min(et.length - 1, Math.floor(built / n * et.length - .001));
      lv.innerHTML = "<b>" + String(st + 1).padStart(2, "0") + "</b> / " + String(et.length).padStart(2, "0") + "<span>" + et[st] + "</span>";
      cx.setLineDash([2 * dp, 6 * dp]); cx.strokeStyle = "rgba(" + base + ",.12)"; cx.lineWidth = dp; cx.beginPath();
      for (var a = 0; a <= 64; a++) { var th = a / 64 * PI2, q = P([Math.cos(th) * 3.6, -2.6, Math.sin(th) * 3.6]); a ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }
      cx.stroke(); cx.setLineDash([]);
      for (var i = 0; i < n && i < built; i++) {
        var o = L[i], pts = o.p || o, acento = o.c, frac = Math.min(1, built - i), m = Math.max(2, Math.ceil(pts.length * frac));
        var pr = pts.slice(0, m).map(P), z = 0; pr.forEach(function (q) { z += q[2]; }); z /= pr.length;
        var al = acento ? .85 : (.22 + (z < 0 ? .28 : 0));
        cx.strokeStyle = "rgba(" + (acento ? acc : base) + "," + al + ")"; cx.lineWidth = dp * (acento ? 1.6 : .9);
        cx.beginPath(); pr.forEach(function (q, k) { k ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1]); }); cx.stroke();
        if (acento && frac >= 1 && !calmo) { var lq = pr[Math.floor(((t / 160 + i * .37) % 1) * (pr.length - 1))], gg = cx.createRadialGradient(lq[0], lq[1], 0, lq[0], lq[1], 14 * dp); gg.addColorStop(0, "rgba(255,252,245,.95)"); gg.addColorStop(.25, "rgba(" + acc + ",.35)"); gg.addColorStop(1, "rgba(" + acc + ",0)"); cx.fillStyle = gg; cx.beginPath(); cx.arc(lq[0], lq[1], 14 * dp, 0, PI2); cx.fill(); }
      }
      // rótulos do conteúdo da página orbitando o objeto
      var R = ROT[pg] || [], kr = calmo ? 1 : Math.max(0, Math.min(2, (t - 170) / 90)), fs = Math.round(Math.max(13, s * .36));
      if (kr > 0) R.forEach(function (txt, i) {
        var th = i / R.length * PI2, y = (i % 2 ? .6 : 2.4) - (pg === "cema" ? 1 : 0), q = P([Math.cos(th) * 3.4, y, Math.sin(th) * 3.4]), c = P([Math.cos(th) * 2.4, y, Math.sin(th) * 2.4]);
        var ki = Math.max(0, Math.min(1, (kr - i * .12) * 2)), fr = q[2] < 0, al = ki * (fr ? .9 : .22);
        cx.strokeStyle = "rgba(" + acc + "," + (al * .6) + ")"; cx.lineWidth = dp; cx.beginPath(); cx.moveTo(c[0], c[1]); cx.lineTo(q[0], q[1]); cx.stroke();
        cx.fillStyle = "rgba(" + acc + "," + al + ")"; cx.beginPath(); cx.arc(q[0], q[1], 2.5 * dp, 0, PI2); cx.fill();
        cx.font = "italic " + (fr ? 400 : 300) + " " + fs + "px 'EB Garamond', serif"; cx.textAlign = q[0] > w / 2 ? "left" : "right";
        cx.fillStyle = "rgba(" + base + "," + al + ")"; cx.fillText(txt, q[0] + (q[0] > w / 2 ? 8 : -8) * dp, q[1] + fs * .3);
      });
      if (!calmo) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  } catch (e) { console.warn("cena3d:", e); }
})();
