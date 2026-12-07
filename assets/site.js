// Cabeçalho, rodapé e efeitos comuns a todas as páginas.
(function () {
  var pagina = document.body.getAttribute("data-pagina") || "";
  var claro = document.body.hasAttribute("data-topo-claro");
  var WA = "https://wa.me/5545999999999?text=Ol%C3%A1%2C%20Aline!%20Gostaria%20de%20conversar%20sobre%20um%20projeto.";
  var itens = [["index.html", "Home", "home"], ["sobre.html", "Sobre", "sobre"], ["projetos.html", "Projetos", "projetos"], ["mentorias.html", "Mentorias", "mentorias"], ["cema.html", "Cema", "cema"], ["journal.html", "Journal", "journal"], ["contato.html", "Contato", "contato"]];

  var h = document.createElement("header");
  h.className = "top" + (claro ? " claro" : "");
  h.innerHTML = '<div class="wrap"><a class="logo" href="index.html" aria-label="Aline Loof, página inicial">ALINE LOOF</a>' +
    '<button class="burger" aria-expanded="false" aria-controls="menu">Menu</button>' +
    '<nav class="menu" id="menu" aria-label="Principal">' + itens.map(function (i) {
      return '<a href="' + i[0] + '"' + (i[2] === pagina ? ' class="on" aria-current="page"' : "") + ">" + i[1] + "</a>";
    }).join("") + "</nav></div>";
  document.body.insertBefore(h, document.body.firstChild);

  var f = document.createElement("footer");
  f.className = "rodape";
  f.innerHTML = '<div class="wrap"><div class="assin">ALINE LOOF</div><div class="pilar">Imagem · Comunicação · Marca pessoal</div>' +
    '<p class="frase">Muito além do que se veste.</p>' +
    '<div class="redes"><a href="https://www.instagram.com/alineloof" target="_blank" rel="noopener">Instagram</a><a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:contato@alineloof.com.br">E-mail</a><a href="contato.html">Toledo – PR & online</a></div>' +
    '<div class="legal"><span>© ' + new Date().getFullYear() + ' Aline Loof. Todos os direitos reservados.</span><a href="privacidade.html">Política de privacidade (LGPD)</a></div></div>';
  document.body.appendChild(f);

  var w = document.createElement("a");
  w.className = "whats"; w.href = WA; w.target = "_blank"; w.rel = "noopener"; w.textContent = "WhatsApp";
  document.body.appendChild(w);

  var b = h.querySelector(".burger");
  b.addEventListener("click", function () { var a = document.body.classList.toggle("aberto"); b.setAttribute("aria-expanded", a); b.textContent = a ? "Fechar" : "Menu"; });
  var solido = function () { h.classList.toggle("solid", scrollY > 40); };
  addEventListener("scroll", solido, { passive: true }); solido();

  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 });
  document.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });

  // Formulário de contato: monta a mensagem e abre o WhatsApp
  var form = document.querySelector("form.ficha");
  if (form) form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = new FormData(form), txt = "Olá, Aline! Vim pelo site.\n\nNome: " + d.get("nome") + "\nE-mail: " + d.get("email") + "\nWhatsApp: " + d.get("whatsapp") + "\nUniverso: " + d.get("universo") + "\n\n" + d.get("mensagem");
    var num = (document.querySelector('a[href*="wa.me/"]') || { href: WA }).href.match(/wa\.me\/(\d+)/)[1];
    window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(txt), "_blank");
    form.querySelector(".ok").textContent = "Obrigada! Sua mensagem foi preparada no WhatsApp — é só enviar.";
  });
})();
