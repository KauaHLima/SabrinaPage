import { obterEstadoMovimento } from "./motion.js";

/**
 * Controla os cards de video da galeria:
 * - Autoplay mudo em loop quando >= 60% visivel (pausa ao sair)
 * - Sem autoplay em prefers-reduced-motion (mostra apenas o poster WebP)
 * - Sincroniza fundo desfocado + video principal em object-fit: contain
 * - Abre modal com som e controles ao clicar/tocar (fecha com ESC)
 */
export function iniciarVideosGaleria() {
  const { prefereMenosMovimento } = obterEstadoMovimento();
  const cards = Array.from(document.querySelectorAll("[data-video-card]"));
  if (!cards.length) return;

  cards.forEach((card) => {
    const videos = Array.from(card.querySelectorAll("video"));
    const tempoInicial = Number.parseFloat(
      card.getAttribute("data-video-start") || "0"
    );

    if (prefereMenosMovimento) {
      videos.forEach((v) => {
        v.hidden = true;
      });
      return;
    }

    videos.forEach((v) => {
      if (tempoInicial > 0) {
        v.addEventListener(
          "loadedmetadata",
          () => {
            if (v.duration && tempoInicial < v.duration) {
              v.currentTime = tempoInicial;
            }
          },
          { once: true }
        );
      }
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entradas) => {
          const visivel = entradas[0].isIntersecting;
          videos.forEach((v) => {
            if (visivel) {
              v.play().catch(() => {});
            } else {
              v.pause();
            }
          });
        },
        { threshold: 0.6 }
      );
      obs.observe(card);
    }
  });

  iniciarModalVideo(cards);
}

function iniciarModalVideo(cards) {
  const modal = document.querySelector("[data-video-modal]");
  const player = document.querySelector("[data-video-modal-player]");
  const tituloEl = document.querySelector("[data-video-modal-titulo]");
  const btnFechar = document.querySelector("[data-video-modal-fechar]");
  if (!modal || !player || !btnFechar) return;

  let ultimoFoco = null;

  const abrir = (card) => {
    const src = card.getAttribute("data-video-modal-src");
    const poster = card.getAttribute("data-video-poster");
    const legenda = card.querySelector("[data-video-legenda]");
    if (!src) return;

    ultimoFoco = document.activeElement;
    if (poster) player.setAttribute("poster", poster);
    player.setAttribute("src", src);
    player.muted = false;
    if (tituloEl && legenda) {
      tituloEl.textContent = legenda.textContent;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    btnFechar.focus();
    player.play().catch(() => {});
  };

  const fechar = () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    modal.hidden = true;
    document.body.style.overflow = "";
    if (ultimoFoco && typeof ultimoFoco.focus === "function") {
      ultimoFoco.focus();
    }
  };

  cards.forEach((card) => {
    const trigger = card.querySelector("[data-video-trigger]");
    if (trigger) {
      trigger.addEventListener("click", () => abrir(card));
    }
  });

  btnFechar.addEventListener("click", fechar);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) fechar();
  });

  document.addEventListener("keydown", (e) => {
    if (!modal.hidden && e.key === "Escape") {
      fechar();
    }
  });
}
