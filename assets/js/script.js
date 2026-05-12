const menuBtn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    document.body.classList.toggle("nav-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      document.body.classList.remove("nav-open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

const revealItems = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealItems.forEach((item) => observer.observe(item));


/* =========================================================
   Navegação interna mais estável em arquivo local e GitHub Pages
   ========================================================= */
document.querySelectorAll("a[data-scroll]").forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("data-scroll");
    const target = document.getElementById(targetId);

    if (!target) return;

    event.preventDefault();

    const header = document.querySelector(".header");
    const headerHeight = header ? header.offsetHeight + 28 : 96;
    const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({
      top: Math.max(top, 0),
      behavior: "smooth"
    });

    try {
      history.replaceState(null, "", `${location.pathname}${location.search}#${targetId}`);
    } catch (_) {
      /* Em file:// alguns navegadores podem restringir history. O scroll já ocorreu. */
    }
  });
});

/* =========================================================
   Camadas superficiais de proteção contra inspeção e cópia
   Observação: isso dificulta, mas não impede usuários avançados.
   ========================================================= */
(() => {
  const protectionMessage = "Conteúdo protegido pela WorkMind Studio.";

  document.body.classList.add("protect-select");

  const showToast = (message = protectionMessage) => {
    let toast = document.querySelector(".security-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "security-toast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.__securityToastTimer);
    window.__securityToastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  };

  const blockEvent = (event, message) => {
    event.preventDefault();
    event.stopPropagation();
    showToast(message);
    return false;
  };

  // Bloqueia botão direito
  document.addEventListener("contextmenu", (event) => {
    blockEvent(event, "Menu de contexto desativado.");
  }, true);

  // Bloqueia arrastar imagens e elementos
  document.addEventListener("dragstart", (event) => {
    blockEvent(event, "Arrastar conteúdo foi desativado.");
  }, true);

  // Bloqueia seleção/cópia/recorte
  ["copy", "cut"].forEach((type) => {
    document.addEventListener(type, (event) => {
      blockEvent(event, "Cópia de conteúdo desativada.");
    }, true);
  });

  // Bloqueia atalhos comuns de inspeção, salvar, visualizar código e imprimir
  document.addEventListener("keydown", (event) => {
    const key = String(event.key || "").toLowerCase();
    const ctrl = event.ctrlKey || event.metaKey;
    const shift = event.shiftKey;

    const blocked =
      event.key === "F12" ||
      (ctrl && shift && ["i", "j", "c"].includes(key)) ||
      (ctrl && ["u", "s", "p"].includes(key));

    if (blocked) {
      blockEvent(event, "Atalho desativado para proteção do conteúdo.");
    }
  }, true);

  // Dificulta abrir imagem em nova guia por interação direta
  document.querySelectorAll("img").forEach((img) => {
    img.setAttribute("draggable", "false");
    img.setAttribute("loading", img.getAttribute("loading") || "lazy");
    img.addEventListener("mousedown", (event) => {
      if (event.button === 2) {
        blockEvent(event, "Imagem protegida.");
      }
    });
  });

  // Detecção simples de DevTools aberta, apenas aviso e limpeza visual
  let devtoolsWarningShown = false;
  const checkDevTools = () => {
    const widthDiff = Math.abs(window.outerWidth - window.innerWidth);
    const heightDiff = Math.abs(window.outerHeight - window.innerHeight);

    if ((widthDiff > 180 || heightDiff > 180) && !devtoolsWarningShown) {
      devtoolsWarningShown = true;
      showToast("Inspeção desativada para proteção do conteúdo.");
    }

    if (widthDiff <= 180 && heightDiff <= 180) {
      devtoolsWarningShown = false;
    }
  };

  window.addEventListener("resize", checkDevTools);
  setInterval(checkDevTools, 1600);
})();
