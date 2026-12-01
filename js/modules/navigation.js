import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";
import { obterEstadoMovimento } from "./motion.js";

/**
 * Controla o overlay de menu mobile em tela cheia (filho direto do <body>):
 * - Trava scroll de fundo (lenis.stop + body overflow hidden) sem pulo
 * - Adiciona classe body.menu-open para ocultar elementos fixos
 * - Fecha pelo X, ao tocar em link (com scroll apos 300ms), com ESC e ao redimensionar >= 768px
 */
export function iniciarNavegacao(lenis) {
  const botaoMenu = document.querySelector("[data-menu-toggle]");
  const overlay = document.querySelector("[data-menu-overlay]");
  const cabecalho = document.querySelector(".cabecalho");
  if (!botaoMenu || !overlay) return;

  const { prefereMenosMovimento } = obterEstadoMovimento();
  let aberto = false;
  let timerFechar = 0;

  const definirEstado = (novoEstado) => {
    if (aberto === novoEstado) return;
    aberto = novoEstado;
    clearTimeout(timerFechar);

    overlay.setAttribute("aria-hidden", aberto ? "false" : "true");
    botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");

    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    botaoMenu.setAttribute(
      "aria-label",
      aberto ? textos.menuFecharAria : textos.menuAbrirAria
    );

    document.body.classList.toggle("menu-open", aberto);
    if (aberto) {
      overlay.hidden = false;
      requestAnimationFrame(() => {
        overlay.classList.add("esta-aberto");
      });
      if (lenis) lenis.stop();
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      overlay.classList.remove("esta-aberto");
      timerFechar = setTimeout(
        () => {
          if (!aberto) overlay.hidden = true;
        },
        prefereMenosMovimento ? 0 : 280
      );
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (lenis) lenis.start();
    }
  };

  botaoMenu.addEventListener("click", () => {
    definirEstado(!aberto);
  });

  // Links de ancora dentro do overlay: fecha primeiro e rola apos 300ms
  overlay.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (evento) => {
      const id = link.getAttribute("href");
      const alvo = id && id !== "#" ? document.querySelector(id) : null;
      if (!alvo) {
        definirEstado(false);
        return;
      }

      evento.preventDefault();
      evento.stopImmediatePropagation();
      definirEstado(false);

      const offset = cabecalho ? -(cabecalho.offsetHeight + 8) : -80;
      setTimeout(() => {
        if (lenis) {
          lenis.scrollTo(alvo, { offset, duration: 1.2 });
        } else {
          const topo =
            alvo.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({
            top: Math.max(0, topo),
            behavior: prefereMenosMovimento ? "auto" : "smooth"
          });
        }
      }, 300);
    });
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && aberto) {
      definirEstado(false);
      botaoMenu.focus();
    }
  });

  window.addEventListener(
    "resize",
    () => {
      if (aberto && window.innerWidth >= 768) {
        definirEstado(false);
      }
    },
    { passive: true }
  );
}
