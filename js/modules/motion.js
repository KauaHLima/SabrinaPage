/**
 * Base de movimento do site:
 * - Tokens de duracao, easing e distancia alinhados com css/tokens.css
 * - Lenis (inercia 1.2s) integrado ao GSAP ScrollTrigger
 * - Simplificacao automatica em telas de toque (pointer: coarse)
 * - Respeito integral a prefers-reduced-motion
 */

export const MOTION_TOKENS = {
  duration: {
    fast: 0.3,
    medium: 0.6,
    slow: 1.0
  },
  ease: {
    enter: "power3.out",
    transition: "power2.inOut"
  },
  distance: {
    subtle: 20,
    medium: 36
  }
};

export function obterEstadoMovimento() {
  const prefereMenosMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const telaToque =
    window.matchMedia("(pointer: coarse)").matches ||
    ("ontouchstart" in window && navigator.maxTouchPoints > 0);

  return { prefereMenosMovimento, telaToque };
}

export function iniciarMovimento() {
  const { prefereMenosMovimento, telaToque } = obterEstadoMovimento();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const Lenis = window.Lenis;

  if (gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  let lenis = null;

  // Lenis ativo apenas em desktop sem prefers-reduced-motion
  if (!prefereMenosMovimento && !telaToque && Lenis && gsap && ScrollTrigger) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  configurarAncoras(lenis, prefereMenosMovimento);
  configurarEntradas(gsap, ScrollTrigger, prefereMenosMovimento, telaToque);
  configurarRefreshImagens(ScrollTrigger);

  return { lenis, prefereMenosMovimento, telaToque };
}

function configurarAncoras(lenis, prefereMenosMovimento) {
  const cabecalho = document.querySelector(".cabecalho");
  const offsetCabecalho = () =>
    cabecalho ? -(cabecalho.offsetHeight + 8) : -80;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.closest("[data-menu-overlay]")) return;
    link.addEventListener("click", (evento) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const alvo = document.querySelector(id);
      if (!alvo) return;

      evento.preventDefault();

      if (lenis) {
        lenis.scrollTo(alvo, {
          offset: offsetCabecalho(),
          duration: 1.2
        });
      } else {
        const topo =
          alvo.getBoundingClientRect().top + window.scrollY + offsetCabecalho();
        window.scrollTo({
          top: Math.max(0, topo),
          behavior: prefereMenosMovimento ? "auto" : "smooth"
        });
      }
    });
  });
}

function configurarEntradas(gsap, ScrollTrigger, prefereMenosMovimento, telaToque) {
  const blocos = document.querySelectorAll("[data-anim-entrada]");
  if (!blocos.length) return;

  // Em prefers-reduced-motion, sem deslocamento/scrub: apenas fade simples ou estatico
  if (prefereMenosMovimento || !gsap || !ScrollTrigger) {
    blocos.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    return;
  }

  const distancia = telaToque ? 0 : MOTION_TOKENS.distance.subtle;

  blocos.forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: distancia },
      {
        opacity: 1,
        y: 0,
        duration: MOTION_TOKENS.duration.medium,
        ease: MOTION_TOKENS.ease.enter,
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true
        }
      }
    );
  });
}

function configurarRefreshImagens(ScrollTrigger) {
  if (!ScrollTrigger) return;

  let timerResize = 0;
  const agendarRefresh = () => {
    clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  };

  window.addEventListener("load", () => {
    ScrollTrigger.refresh();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }

  window.addEventListener("resize", agendarRefresh, { passive: true });

  document.querySelectorAll("img").forEach((img) => {
    if (!img.complete) {
      img.addEventListener(
        "load",
        () => {
          ScrollTrigger.refresh();
        },
        { once: true }
      );
    }
  });
}
