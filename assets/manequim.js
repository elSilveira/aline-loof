// Manequim de costura 3D em linhas (canvas 2D, projeção própria — leve e sem bibliotecas).
// Constrói-se em etapas, gira devagar e acompanha o mouse/dedo. Inspirado na obra 3D do site Red Land.
(function () {
  var hero = document.querySelector(".n-hero"); if (!hero) return;
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    var cv = document.createElement("canvas"); cv.className = "manequim"; cv.setAttribute("aria-hidden", "true");
    var lv = document.createElement("div"); lv.className = "m-etapa"; lv.setAttribute("aria-hidden", "true");
    hero.insertBefore(cv, hero.firstChild); hero.appendChild(lv);
    var cx = cv.getContext("2d");
    var ET = ["Base", "Estrutura", "Silhueta", "Volume", "Medidas", "Caimento", "Identidade"], N = ET.length;
    var mx = 0, my = 0, tmx = 0, tmy = 0, vis = true;
    addEventListener("pointermove", function (e) { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
    var DPR = function () { return Math.min(devicePixelRatio || 1, innerWidth > 980 ? 2 : 1.5); };
    function rs() { var r = DPR(); cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; }
    addEventListener("resize", rs); rs();
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !vis) requestAnimationFrame(draw); vis = v; }).observe(cv);

    // perfil do busto: [altura, raio]
    var PERF = [[4.0, 1.85], [4.6, 2.05], [5.3, 1.95], [6.1, 1.55], [6.6, 1.5], [7.3, 1.75], [8.0, 2.0], [8.6, 1.95], [9.1, 1.75], [9.45, 1.3], [9.75, .62], [10.4, .5], [10.7, .52]];
    function raio(y) {
      for (var i = 0; i < PERF.length - 1; i++) {
        var a = PERF[i], b = PERF[i + 1];
        if (y >= a[0] && y <= b[0]) { var k = (y - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * k; }
      }
      return 0;
    }
    var t0 = performance.now();
    function draw() {
      if (!vis) return;
      var t = (performance.now() - t0) / 16, w = cv.width, h = cv.height, big = innerWidth > 980, dp = DPR();
      var s = Math.min(h / 14.5, w / 9);
      mx += (tmx - mx) * .05; my += (tmy - my) * .05;
      var ang = t / 480 + mx * 1.2, incl = .32 + my * .25;
      var ox = w * .5, oy = h * .97;
      cx.clearRect(0, 0, w, h); cx.lineCap = cx.lineJoin = "round";
      var cosA = Math.cos(ang), sinA = Math.sin(ang);
      function P(x, y, z) { var X = x * cosA - z * sinA, Z = x * sinA + z * cosA; return [ox + X * s, oy - y * s + Z * s * incl]; }
      function prof(x, z) { return x * sinA + z * cosA; } // profundidade p/ esmaecer o fundo
      function L(a, b, col, lw) { cx.strokeStyle = col; cx.lineWidth = (lw || 1) * dp; cx.beginPath(); var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); }
      var ciclo = N + 3.5;
      var built = calmo ? N : Math.min(N, (t / 48) % ciclo), st = Math.min(N - 1, Math.floor(built));
      var f = function (k) { return Math.max(0, Math.min(1, built - k)); };
      lv.innerHTML = "<b>" + String(st + 1).padStart(2, "0") + "</b> / " + String(N).padStart(2, "0") + "<span>" + ET[st] + "</span>";
      var C = function (a) { return "rgba(41,41,41," + a + ")"; }, CH = function (a) { return "rgba(73,59,51," + a + ")"; };

      // chão: elipse e grade suave
      cx.setLineDash([2 * dp, 6 * dp]);
      for (var gi = 1; gi <= 3; gi++) { cx.strokeStyle = C(.12); cx.lineWidth = dp; cx.beginPath(); for (var a = 0; a <= 64; a++) { var th = a / 64 * Math.PI * 2, p = P(Math.cos(th) * gi * 1.3, 0, Math.sin(th) * gi * 1.3); a ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); } cx.stroke(); }
      cx.setLineDash([]);

      // fantasma do manequim pronto
      for (var y = 4; y <= 10.7; y += .45) { var r = raio(y); cx.strokeStyle = C(.06); cx.lineWidth = dp; cx.beginPath(); for (var a = 0; a <= 48; a++) { var th = a / 48 * Math.PI * 2, p = P(Math.cos(th) * r, y, Math.sin(th) * r * .72); a ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); } cx.stroke(); }

      // 1 base: tripé
      var k1 = f(0);
      for (var i = 0; i < 3; i++) { var th = i / 3 * Math.PI * 2 + .5, e = [Math.cos(th) * 2.1, 0, Math.sin(th) * 2.1]; var m = [0, .8, 0]; var q = [m[0] + (e[0] - m[0]) * k1, m[1] + (e[1] - m[1]) * k1, m[2] + (e[2] - m[2]) * k1]; if (k1 > 0) L(m, q, C(.75), 1.4); }
      // 2 estrutura: haste
      var k2 = f(1); if (k2 > 0) { L([0, .8, 0], [0, .8 + 3.2 * k2, 0], C(.8), 2); }
      // 3 silhueta: anéis de baixo para cima
      var k3 = f(2), topo = 4 + 6.7 * k3;
      for (var y = 4; y <= topo; y += .3) {
        var r = raio(y); cx.lineWidth = dp * (Math.abs(y - 6.35) < .2 ? 1.4 : .8);
        cx.beginPath();
        for (var a = 0; a <= 64; a++) { var th = a / 64 * Math.PI * 2, X = Math.cos(th) * r, Z = Math.sin(th) * r * .72, p = P(X, y, Z); a ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
        cx.strokeStyle = C(.38); cx.stroke();
      }
      // 4 volume: meridianos
      var k4 = f(3);
      if (k4 > 0) for (var mI = 0; mI < 16; mI++) {
        var th = mI / 16 * Math.PI * 2, d = prof(Math.cos(th), Math.sin(th));
        cx.strokeStyle = C(.18 + (d < 0 ? .4 : 0)); cx.lineWidth = dp * .9; cx.beginPath();
        var fim = 4 + 6.7 * k4;
        for (var y = 4; y <= fim; y += .12) { var r = raio(y), p = P(Math.cos(th) * r, y, Math.sin(th) * r * .72); y === 4 ? cx.moveTo(p[0], p[1]) : cx.lineTo(p[0], p[1]); }
        cx.stroke();
      }
      // 5 medidas: fita métrica na cintura e no busto
      var k5 = f(4);
      if (k5 > 0) [[6.45, 1.53], [8.0, 2.0]].forEach(function (yr, j) {
        var y = yr[0], r = yr[1] + .08, n = Math.floor(80 * k5);
        cx.strokeStyle = CH(.9); cx.lineWidth = dp * 2.2; cx.beginPath();
        for (var a = 0; a <= n; a++) { var th = a / 80 * Math.PI * 2, p = P(Math.cos(th) * r, y, Math.sin(th) * r * .72); a ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
        cx.stroke();
        for (var a = 0; a <= n; a += 4) { var th = a / 80 * Math.PI * 2; L([Math.cos(th) * r, y - .12, Math.sin(th) * r * .72], [Math.cos(th) * r, y + (a % 20 ? .1 : .25), Math.sin(th) * r * .72], CH(.7), .8); }
      });
      // 6 caimento: saia de tecido que cai da cintura, ondulando
      var k6 = f(5);
      if (k6 > 0) for (var mI = 0; mI < 28; mI++) {
        var th = mI / 28 * Math.PI * 2, d = prof(Math.cos(th), Math.sin(th));
        cx.strokeStyle = CH(d < 0 ? .55 : .18); cx.lineWidth = dp; cx.beginPath();
        var desce = 6.4 - 4.9 * k6;
        for (var y = 6.4; y >= desce; y -= .15) {
          var q = (6.4 - y) / 4.9, r = 1.55 + q * 1.9 + Math.sin(th * 5 + t / 30) * .12 * q;
          var p = P(Math.cos(th) * r, y, Math.sin(th) * r * .72); y === 6.4 ? cx.moveTo(p[0], p[1]) : cx.lineTo(p[0], p[1]);
        }
        cx.stroke();
      }
      // 7 identidade: brilho no peito + monograma flutuando
      var k7 = f(6);
      if (k7 > 0) {
        var c = P(0, 8.3, -2.2), g = cx.createRadialGradient(c[0], c[1], 0, c[0], c[1], s * 2.4);
        g.addColorStop(0, "rgba(184,179,170," + (.35 * k7) + ")"); g.addColorStop(1, "rgba(184,179,170,0)");
        cx.fillStyle = g; cx.beginPath(); cx.arc(c[0], c[1], s * 2.4, 0, Math.PI * 2); cx.fill();
        var m = P(0, 11.6 + Math.sin(t / 40) * .15, 0);
        cx.fillStyle = "rgba(73,59,51," + (.85 * k7) + ")"; cx.font = "italic 300 " + Math.round(s * .9) + "px 'Cormorant Garamond', serif"; cx.textAlign = "center"; cx.fillText("AL", m[0], m[1]);
      }
      // cotas laterais
      if (built > 4.5) {
        var a1 = P(-2.9, 4, 0), a2 = P(-2.9, 10.7, 0);
        cx.strokeStyle = C(.25); cx.lineWidth = dp; cx.setLineDash([3 * dp, 4 * dp]); cx.beginPath(); cx.moveTo(a1[0], a1[1]); cx.lineTo(a2[0], a2[1]); cx.stroke(); cx.setLineDash([]);
        cx.fillStyle = C(.45); cx.font = (10 * dp) + "px Inter, sans-serif"; cx.textAlign = "right";
        cx.fillText("BUSTO 92", a2[0] - 8 * dp, P(-2.9, 8, 0)[1]); cx.fillText("CINTURA 68", a2[0] - 8 * dp, P(-2.9, 6.45, 0)[1]);
      }
      if (!calmo) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  } catch (e) { console.warn("manequim:", e); }
})();
