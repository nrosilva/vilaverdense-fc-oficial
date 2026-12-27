(function () {
  function initMenu() {
    var toggle = document.querySelector("[data-menu-toggle]");
    var menu = document.querySelector("[data-menu]");
    if (!toggle || !menu) return;

    function close() {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    }

    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("menu-open", open);
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", close);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });
  }

  function initHeader() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initSlider() {
    var root = document.querySelector("[data-slider]");
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll(".slide"));
    var dotsWrap = root.querySelector("[data-dots]");
    var index = 0;
    var timer = null;
    var startX = 0;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Ir para o destaque " + (i + 1));
      dot.addEventListener("click", function () {
        go(i);
        play();
      });
      if (dotsWrap) dotsWrap.appendChild(dot);
    });

    function go(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
          dot.classList.toggle("is-active", i === index);
        });
      }
    }

    function play() {
      stop();
      timer = window.setInterval(function () {
        go(index + 1);
      }, 5600);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
    }

    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    if (prev) prev.addEventListener("click", function () { go(index - 1); play(); });
    if (next) next.addEventListener("click", function () { go(index + 1); play(); });

    root.addEventListener("touchstart", function (event) {
      startX = event.changedTouches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", function (event) {
      var delta = event.changedTouches[0].clientX - startX;
      if (Math.abs(delta) < 40) return;
      go(delta < 0 ? index + 1 : index - 1);
      play();
    }, { passive: true });

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", play);

    go(0);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) play();
  }

  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    function show(node) { node.classList.add("is-in"); }
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(show);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function initCounters() {
    document.querySelectorAll("[data-count]").forEach(function (node) {
      var target = Number(node.getAttribute("data-count"));
      if (!target) return;
      var started = false;
      function run() {
        if (started) return;
        started = true;
        var start = 0;
        var duration = 900;
        var begin = performance.now();
        function tick(now) {
          var progress = Math.min(1, (now - begin) / duration);
          node.textContent = String(Math.round(start + (target - start) * progress));
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
      if (!("IntersectionObserver" in window)) {
        run();
        return;
      }
      var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          run();
          observer.disconnect();
        }
      }, { threshold: 0.4 });
      observer.observe(node);
    });
  }

  function initLightbox() {
    var buttons = document.querySelectorAll("[data-lightbox]");
    if (!buttons.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = '<button type="button" aria-label="Fechar fotografia">×</button><img alt="">';
    document.body.appendChild(box);
    var image = box.querySelector("img");
    var closeBtn = box.querySelector("button");

    function close() {
      box.classList.remove("is-open");
      document.body.classList.remove("lightbox-open");
      image.removeAttribute("src");
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        image.src = button.getAttribute("data-lightbox");
        image.alt = button.getAttribute("data-alt") || "";
        box.classList.add("is-open");
        document.body.classList.add("lightbox-open");
      });
    });

    closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (event) {
      if (event.target === box) close();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });
  }

  function initPlantel() {
    var list = document.querySelector("[data-plantel]");
    var empty = document.querySelector("[data-plantel-vazio]");
    var players = window.PLANTEL || [];
    if (!list) return;
    if (!players.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    var filters = document.querySelector("[data-filtros]");
    if (filters) filters.hidden = false;
    players.forEach(function (player) {
      var card = document.createElement("article");
      card.className = "player";
      card.setAttribute("data-zona", player.zona || "");
      card.innerHTML =
        '<div class="player-photo"></div>' +
        '<p class="player-num">' + (player.numero || "—") + "</p>" +
        "<h3>" + player.nome + "</h3>" +
        "<p>" + player.posicao + "</p>";
      if (player.foto) {
        var img = document.createElement("img");
        img.src = player.foto;
        img.alt = player.nome;
        img.style.width = "100%";
        img.style.height = "230px";
        img.style.objectFit = "cover";
        card.querySelector(".player-photo").appendChild(img);
      }
      list.appendChild(card);
    });
    if (!filters) return;
    filters.addEventListener("click", function (event) {
      var button = event.target.closest("button");
      if (!button) return;
      filters.querySelectorAll("button").forEach(function (item) {
        item.classList.toggle("is-active", item === button);
      });
      var zona = button.getAttribute("data-zona");
      list.querySelectorAll(".player").forEach(function (card) {
        card.hidden = !(zona === "todos" || card.getAttribute("data-zona") === zona);
      });
    });
  }

  function initForm() {
    var form = document.querySelector("[data-form]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var dados = new FormData(form);
      var texto = [
        "Contacto pelo site do Vilaverdense",
        "Nome: " + dados.get("nome"),
        "Email: " + dados.get("email"),
        "Telefone: " + (dados.get("telefone") || "—"),
        "Perfil: " + dados.get("perfil"),
        "",
        String(dados.get("mensagem") || "")
      ].join("\n");
      var result = document.querySelector("[data-form-result]");
      var output = document.querySelector("[data-form-text]");
      if (output) output.textContent = texto;
      if (result) result.hidden = false;
      var copy = document.querySelector("[data-copy]");
      if (copy) {
        copy.onclick = function () {
          navigator.clipboard.writeText(texto).then(function () {
            copy.textContent = "Texto copiado";
          });
        };
      }
      if (result) result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function initLoja() {
    var filtros = document.querySelector("[data-loja-filtros]");
    var lista = document.querySelector("[data-loja]");
    var vazio = document.querySelector("[data-loja-vazio]");
    var form = document.querySelector("[data-loja-form]");
    var produto = document.querySelector("[data-loja-produto]");

    function filtrar(categoria) {
      if (!lista) return;
      var visiveis = 0;
      lista.querySelectorAll(".shop-card").forEach(function (card) {
        var mostrar = categoria === "todos" || card.getAttribute("data-categoria") === categoria;
        card.hidden = !mostrar;
        if (mostrar) visiveis += 1;
      });
      if (vazio) vazio.hidden = visiveis > 0;
      if (filtros) {
        filtros.querySelectorAll("button").forEach(function (botao) {
          botao.classList.toggle("is-active", botao.getAttribute("data-categoria") === categoria);
        });
      }
    }

    if (filtros && lista) {
      filtros.addEventListener("click", function (event) {
        var botao = event.target.closest("button");
        if (!botao) return;
        filtrar(botao.getAttribute("data-categoria"));
      });
    }

    document.querySelectorAll("[data-atalho]").forEach(function (atalho) {
      atalho.addEventListener("click", function () {
        filtrar(atalho.getAttribute("data-atalho"));
      });
    });

    document.querySelectorAll("[data-pedir]").forEach(function (botao) {
      botao.addEventListener("click", function () {
        if (produto) produto.value = botao.getAttribute("data-pedir");
        var destino = document.querySelector("#encomenda");
        if (destino) destino.scrollIntoView({ behavior: "smooth", block: "start" });
        if (produto) produto.focus();
      });
    });

    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var dados = new FormData(form);
      var texto = [
        "Encomenda da loja do Vilaverdense",
        "Nome: " + dados.get("nome"),
        "Telefone: " + dados.get("telefone"),
        "Produto: " + dados.get("produto"),
        "Tamanho: " + dados.get("tamanho"),
        "Quantidade: " + dados.get("quantidade"),
        "",
        String(dados.get("mensagem") || "Sem nota.")
      ].join("\n");
      var result = document.querySelector("[data-loja-result]");
      var output = document.querySelector("[data-loja-text]");
      if (output) output.textContent = texto;
      if (result) result.hidden = false;
      var copy = document.querySelector("[data-loja-copy]");
      if (copy) {
        copy.onclick = function () {
          navigator.clipboard.writeText(texto).then(function () {
            copy.textContent = "Texto copiado";
          });
        };
      }
      if (result) result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function initCaptacao() {
    var form = document.querySelector("[data-captacao]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var dados = new FormData(form);
      var texto = [
        "Pedido de treino experimental — Vilaverdense",
        "Atleta: " + dados.get("atleta"),
        "Ano de nascimento: " + dados.get("nascimento"),
        "Posição: " + (dados.get("posicao") || "—"),
        "Encarregado: " + dados.get("encarregado"),
        "Telefone: " + dados.get("telefone"),
        "Email: " + (dados.get("email") || "—"),
        "",
        String(dados.get("mensagem") || "Sem nota.")
      ].join("\n");
      var result = document.querySelector("[data-captacao-result]");
      var output = document.querySelector("[data-captacao-text]");
      var email = document.querySelector("[data-captacao-email]");
      if (output) output.textContent = texto;
      if (email) {
        email.href = "mailto:formacaovilaverdense@gmail.com?subject=" +
          encodeURIComponent("Treino experimental — " + dados.get("atleta")) +
          "&body=" + encodeURIComponent(texto);
      }
      if (result) result.hidden = false;
      var copy = document.querySelector("[data-captacao-copy]");
      if (copy) {
        copy.onclick = function () {
          navigator.clipboard.writeText(texto).then(function () {
            copy.textContent = "Texto copiado";
          });
        };
      }
      if (result) result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });
  }

  initMenu();
  initHeader();
  initSlider();
  initReveal();
  initCounters();
  initLightbox();
  initPlantel();
  initForm();
  initLoja();
  initCaptacao();
  initYear();
})();
