import { obterEstadoMovimento } from "./motion.js";

/**
 * Sincroniza as sequencias de quadros WebP no <canvas> com o scroll
 * usando GSAP ScrollTrigger (integrado ao Lenis).
 * Pre-carrega os quadros apenas quando a galeria se aproxima da tela
 * para proteger o LCP e a performance no celular.
 */
export function iniciarVideosScroll() {
  const palcos = document.querySelectorAll("[data-scroll-video-box]");
  if (!palcos.length) return;

  const { prefereMenosMovimento, telaToque } = obterEstadoMovimento();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  palcos.forEach((box) => {
    const canvas = box.querySelector("canvas");
    const dir = box.getAttribute("data-scroll-video-dir");
    const total = Number.parseInt(
      box.getAttribute("data-scroll-video-frames") || "0",
      10
    );
    if (!canvas || !dir || total <= 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const caminhoQuadro = (indice) =>
      `${dir}/frame_${String(indice).padStart(4, "0")}.webp`;

    const imagens = new Array(total);
    let ultimoDesenhado = -1;
    let quadrosCarregados = false;

    const desenhar = (indice) => {
      const idx = Math.max(0, Math.min(indice, total - 1));
      if (idx === ultimoDesenhado) return;
      const img = imagens[idx];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      if (
        canvas.width !== img.naturalWidth ||
        canvas.height !== img.naturalHeight
      ) {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      ultimoDesenhado = idx;
    };

    const primeiro = new Image();
    primeiro.src = caminhoQuadro(1);
    primeiro.onload = () => desenhar(0);
    imagens[0] = primeiro;

    if (prefereMenosMovimento || !gsap || !ScrollTrigger) {
      return;
    }

    const passo = telaToque ? 3 : 1;
    const carregarDemaisQuadros = () => {
      if (quadrosCarregados) return;
      quadrosCarregados = true;
      for (let i = 2; i <= total; i += passo) {
        const img = new Image();
        img.src = caminhoQuadro(i);
        imagens[i - 1] = img;
      }
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entradas) => {
          if (entradas[0].isIntersecting) {
            carregarDemaisQuadros();
            obs.disconnect();
          }
        },
        { rootMargin: "600px 0px" }
      );
      obs.observe(box);
    } else {
      carregarDemaisQuadros();
    }

    const estado = { frame: 0 };

    gsap.to(estado, {
      frame: total - 1,
      ease: "none",
      scrollTrigger: {
        trigger: box,
        start: "top 85%",
        end: "bottom 15%",
        scrub: telaToque ? 0.3 : 0.6
      },
      onUpdate: () => {
        const alvo = Math.round(estado.frame);
        const alinhado = Math.floor(alvo / passo) * passo;
        desenhar(alinhado);
      }
    });
  });
}
