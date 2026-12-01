/**
 * Sequencia de quadros em WebP controlada pelo scroll no fundo do Hero.
 * Baseado em Canvas 2D + Interpolacao Linear (Lerp).
 */
export function iniciarSequenciaHero() {
  const hero = document.getElementById("inicio");
  const palco = document.querySelector(".hero__palco");
  const canvas = document.getElementById("hero-canvas");
  if (!hero || !palco || !canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const frameCount = 174;
  const currentFrame = (index) =>
    `assets/video-frames/frame_${String(index).padStart(4, "0")}.webp`;

  const prefereMenosMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const images = new Array(frameCount);
  let targetFrame = 0;
  let currentDisplayFrame = 0;
  const lerpFactor = 0.25;
  let ultimoIndiceDesenhado = -1;

  const desenharQuadro = (img) => {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };

  // Carrega o primeiro quadro imediatamente
  const primeiro = new Image();
  primeiro.src = currentFrame(1);
  primeiro.onload = () => {
    if (ultimoIndiceDesenhado === -1) {
      desenharQuadro(primeiro);
      ultimoIndiceDesenhado = 0;
    }
  };
  images[0] = primeiro;

  if (prefereMenosMovimento) return;

  // Pre-carrega os demais quadros em sequencia
  for (let i = 2; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images[i - 1] = img;
  }

  const atualizarAlvoScroll = () => {
    const rect = hero.getBoundingClientRect();
    const alturaUtil = hero.offsetHeight - palco.offsetHeight;
    if (alturaUtil <= 0) {
      targetFrame = 0;
      return;
    }
    const topoCabecalho = parseFloat(getComputedStyle(palco).top) || 72;
    const progressoBruto = (topoCabecalho - rect.top) / alturaUtil;
    const scrollFraction = Math.max(0, Math.min(progressoBruto, 1));
    targetFrame = (frameCount - 1) * scrollFraction;
  };

  const renderHero = () => {
    currentDisplayFrame += (targetFrame - currentDisplayFrame) * lerpFactor;
    const index = Math.round(currentDisplayFrame);
    const imgIndex = Math.max(0, Math.min(index, frameCount - 1));

    if (imgIndex !== ultimoIndiceDesenhado) {
      const img = images[imgIndex];
      if (img && img.complete && img.naturalWidth !== 0) {
        desenharQuadro(img);
        ultimoIndiceDesenhado = imgIndex;
      }
    }

    requestAnimationFrame(renderHero);
  };

  window.addEventListener("scroll", atualizarAlvoScroll, { passive: true });
  window.addEventListener("resize", atualizarAlvoScroll, { passive: true });
  atualizarAlvoScroll();
  requestAnimationFrame(renderHero);
}
