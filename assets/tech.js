// Camada tecnológica: seda líquida em WebGL (reage ao mouse e ao toque),
// textos que se "decodificam" e relógio ao vivo de Toledo.
// Tudo opcional: sem WebGL ou com "reduzir movimento", o site segue igual.
(function () {
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function seguro(fn) { try { fn(); } catch (e) { console.warn("tech:", e); } }

  // ---------- 1) Seda líquida (WebGL) ----------
  var FRAG = [
    "precision mediump float;",
    "uniform vec2 r; uniform float t; uniform vec2 m; uniform float tom;",
    "float dobra(vec2 p, float t){",
    "  float v = 0.0;",
    "  v += sin(p.x*1.6 + t*0.35 + sin(p.y*1.3 + t*0.22)*1.7);",
    "  v += sin(p.y*2.1 - t*0.28 + sin(p.x*1.1 - t*0.18)*1.4)*0.7;",
    "  v += sin((p.x+p.y)*1.2 + t*0.15)*0.5;",
    "  return v;",
    "}",
    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / r;",
    "  vec2 p = (gl_FragCoord.xy - 0.5*r) / min(r.x, r.y) * 2.4;",
    "  vec2 mm = (m - 0.5) * vec2(r.x/min(r.x,r.y), r.y/min(r.x,r.y)) * 2.4;",
    "  float d = length(p - mm);",
    "  p += normalize(p - mm + 0.0001) * 0.35 * exp(-d*d*1.6);",
    "  float e = 0.02;",
    "  float h  = dobra(p, t);",
    "  float hx = dobra(p + vec2(e,0.0), t);",
    "  float hy = dobra(p + vec2(0.0,e), t);",
    "  vec3 n = normalize(vec3((h-hx)/e*0.22, (h-hy)/e*0.22, 1.0));",
    "  vec3 luz = normalize(vec3(-0.4, 0.6, 0.8));",
    "  float dif = clamp(dot(n, luz), 0.0, 1.0);",
    "  float bri = pow(clamp(dot(reflect(-luz, n), vec3(0.0,0.0,1.0)), 0.0, 1.0), 40.0);",
    "  vec3 escuro = mix(vec3(0.10,0.10,0.10), vec3(0.155,0.155,0.155), tom);",
    "  vec3 claro  = mix(vec3(0.55,0.53,0.50), vec3(0.72,0.69,0.64), tom);",
    "  vec3 c = mix(escuro, claro, dif*0.85);",
    "  c += bri * 0.22;",
    "  c *= 0.85 + 0.15*smoothstep(1.4, 0.2, length(uv-0.5));",
    "  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)) + t) * 43758.5453);",
    "  c += (g - 0.5) * 0.035;",
    "  gl_FragColor = vec4(c, 1.0);",
    "}"
  ].join("\n");
  var VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a,0.0,1.0); }";

  function seda(host, tom) {
    var cv = document.createElement("canvas");
    cv.className = "seda"; cv.setAttribute("aria-hidden", "true");
    var gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return null;
    function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var U = { r: gl.getUniformLocation(pr, "r"), t: gl.getUniformLocation(pr, "t"), m: gl.getUniformLocation(pr, "m"), tom: gl.getUniformLocation(pr, "tom") };
    host.appendChild(cv);
    var dpr = Math.min(innerWidth < 700 ? 1 : 1.5, devicePixelRatio || 1);
    var escala = innerWidth < 700 ? .6 : .75; // renderiza menor e estica: leve até em celular simples
    function tam() { var w = host.clientWidth, h = host.clientHeight; cv.width = Math.max(2, w * dpr * escala); cv.height = Math.max(2, h * dpr * escala); gl.viewport(0, 0, cv.width, cv.height); }
    tam(); addEventListener("resize", tam);
    var mx = .5, my = .5, tx = .5, ty = .5, visivel = false, t0 = performance.now();
    function mira(x, y) { var r = host.getBoundingClientRect(); tx = (x - r.left) / r.width; ty = 1 - (y - r.top) / r.height; }
    addEventListener("mousemove", function (e) { mira(e.clientX, e.clientY); }, { passive: true });
    addEventListener("touchmove", function (e) { if (e.touches[0]) mira(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    new IntersectionObserver(function (es) { visivel = es[0].isIntersecting; if (visivel) requestAnimationFrame(quadro); }).observe(host);
    function quadro(agora) {
      if (!visivel) return;
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      gl.uniform2f(U.r, cv.width, cv.height);
      gl.uniform1f(U.t, (agora - t0) / 1000 * (calmo ? 0 : 1));
      gl.uniform2f(U.m, mx, my);
      gl.uniform1f(U.tom, tom);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!calmo) requestAnimationFrame(quadro);
    }
    requestAnimationFrame(function () { cv.classList.add("on"); });
    return cv;
  }

  seguro(function () {
    var j = document.querySelector(".seda-bloco"); if (j) seda(j, .2);
    var hf = document.querySelector(".hero .foto"); if (hf && !hf.querySelector("img")) seda(hf, .35);
    var d = document.querySelector("section.dark.page-hero"); if (d) { d.classList.add("com-seda"); seda(d, .0); }
    var it = document.querySelector(".intro"); if (it) { it.classList.add("com-seda"); seda(it, .1); }
    var c = document.querySelector(".cema-hero"); if (c) { c.classList.add("com-seda", "seda-clara"); seda(c, 1); }
  });
})();
// monograma nas placas sem foto
(function () {
  document.querySelectorAll(".foto").forEach(function (f) {
    if (f.querySelector("img,.mono,.seda")) return;
    var m = document.createElement("span"); m.className = "mono"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = "<b>AL</b>"; f.appendChild(m);
  });
})();
