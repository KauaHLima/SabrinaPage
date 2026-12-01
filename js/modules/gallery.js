/**
 * Controla a galeria com lightbox acessivel e os players de video sob demanda.
 */
export function iniciarGaleria() {
  iniciarLightbox();
  iniciarVideosSobDemanda();
}

function iniciarLightbox() {
  const botoes = Array.from(document.querySelectorAll("[data-lightbox-index]"));
  const modal = document.querySelector("[data-lightbox]");
  if (!botoes.length || !modal) return;

  const imgModal = modal.querySelector("[data-lightbox-img]");
  const legendaModal = modal.querySelector("[data-lightbox-legenda]");
  const contadorModal = modal.querySelector("[data-lightbox-contador]");
  const btnFechar = modal.querySelector("[data-lightbox-fechar]");
  const btnAnterior = modal.querySelector("[data-lightbox-anterior]");
  const btnProximo = modal.querySelector("[data-lightbox-proximo]");

  let indiceAtual = 0;
  let ultimoFoco = null;

  const obterItem = (indice) => {
    const btn = botoes[indice];
    const img = btn.querySelector("img");
    const legenda = btn.querySelector(".galeria__legenda-texto");
    return {
      src: btn.getAttribute("data-lightbox-src") || img.src,
      alt: img.alt,
      legenda: legenda ? legenda.textContent : img.alt
    };
  };

  const atualizarModal = () => {
    const item = obterItem(indiceAtual);
    if (!item) return;
    imgModal.src = item.src;
    imgModal.alt = item.alt;
    legendaModal.textContent = item.legenda;
    contadorModal.textContent = `${String(indiceAtual + 1).padStart(2, "0")} / ${String(botoes.length).padStart(2, "0")}`;
  };

  const abrir = (indice) => {
    ultimoFoco = document.activeElement;
    indiceAtual = indice;
    atualizarModal();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    btnFechar.focus();
  };

  const fechar = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (ultimoFoco && typeof ultimoFoco.focus === "function") {
      ultimoFoco.focus();
    }
  };

  const irPara = (delta) => {
    indiceAtual = (indiceAtual + delta + botoes.length) % botoes.length;
    atualizarModal();
  };

  botoes.forEach((btn, idx) => {
    btn.addEventListener("click", () => abrir(idx));
  });

  btnFechar.addEventListener("click", fechar);
  btnAnterior.addEventListener("click", () => irPara(-1));
  btnProximo.addEventListener("click", () => irPara(1));

  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) {
      fechar();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (modal.hidden) return;
    if (evento.key === "Escape") fechar();
    if (evento.key === "ArrowLeft") irPara(-1);
    if (evento.key === "ArrowRight") irPara(1);
  });

  // Swipe horizontal no mobile dentro do lightbox
  let toqueInicioX = 0;
  modal.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length === 1) {
        toqueInicioX = e.touches[0].clientX;
      }
    },
    { passive: true }
  );
  modal.addEventListener(
    "touchend",
    (e) => {
      if (modal.hidden || !e.changedTouches.length) return;
      const deltaX = e.changedTouches[0].clientX - toqueInicioX;
      if (Math.abs(deltaX) > 45) {
        irPara(deltaX < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );
}

function iniciarVideosSobDemanda() {
  const caixas = document.querySelectorAll("[data-video-box]");
  caixas.forEach((caixa) => {
    const capa = caixa.querySelector("[data-video-capa]");
    const btnPlay = caixa.querySelector("[data-video-play]");
    const player = caixa.querySelector("[data-video-player]");
    if (!capa || !btnPlay || !player) return;

    btnPlay.addEventListener("click", () => {
      capa.hidden = true;
      player.hidden = false;
      const src = player.getAttribute("data-video-src");
      if (src && !player.getAttribute("src")) {
        player.setAttribute("src", src);
      }
      player.play().catch(() => {
        // Caso o navegador exija segundo toque, controles nativos ficam visiveis
      });
    });
  });
}
