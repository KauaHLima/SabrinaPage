import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";
import { MOTION_TOKENS, obterEstadoMovimento } from "./motion.js";

const CHAVE_SESSAO_INTRO = "sabrina-intro-vista";

/**
 * Controla a abertura do site:
 * 1. Loader de largada (0:00.00 -> 2:02.86) com cortina clip-path e botao Pular
 * 2. Entrada coreografada do Hero (stagger por linha, fade-up, zoom-out 1.15 -> 1.0)
 * 3. Parallax da foto e aceleracao lateral do titulo no scroll
 * 4. Cursor personalizado (apenas desktop)
 * 5. Botoes primarios magneticos
 */
export function iniciarAbertura() {
  const { prefereMenosMovimento, telaToque } = obterEstadoMovimento();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  iniciarLoader(gsap, prefereMenosMovimento, () => {
    animarEntradaHero(gsap, prefereMenosMovimento);
  });

  if (!prefereMenosMovimento && !telaToque && gsap && ScrollTrigger) {
    iniciarParallaxHero(gsap);
    iniciarCursorPersonalizado(gsap);
    iniciarBotoesMagneticos(gsap);
  }
}

function iniciarLoader(gsap, prefereMenosMovimento, aoConcluir) {
  const loader = document.querySelector("[data-loader]");
  const cronometro = document.querySelector("[data-loader-cronometro]");
  const barra = document.querySelector("[data-loader-progresso]");
  const btnPular = document.querySelector("[data-loader-pular]");

  let jaViu = false;
  try {
    jaViu = window.sessionStorage.getItem(CHAVE_SESSAO_INTRO) === "1";
  } catch {
    jaViu = false;
  }

  if (!loader || !cronometro || jaViu || prefereMenosMovimento) {
    if (loader) loader.hidden = true;
    aoConcluir();
    return;
  }

  loader.hidden = false;
  let encerrado = false;
  let rafId = 0;

  const finalizarLoader = (imediato = false) => {
    if (encerrado) return;
    encerrado = true;
    if (rafId) cancelAnimationFrame(rafId);

    try {
      window.sessionStorage.setItem(CHAVE_SESSAO_INTRO, "1");
    } catch {
      // Ignora storage indisponivel
    }

    if (imediato || !gsap) {
      loader.hidden = true;
      aoConcluir();
      return;
    }

    gsap.to(loader, {
      clipPath: "inset(0 0 100% 0)",
      duration: MOTION_TOKENS.duration.medium,
      ease: MOTION_TOKENS.ease.transition,
      onComplete: () => {
        loader.hidden = true;
        aoConcluir();
      }
    });
  };

  if (btnPular) {
    btnPular.addEventListener("click", () => finalizarLoader(false));
  }

  const alvoCs = 12286; // 2:02.86 em centissegundos
  const duracaoContagem = 1450;
  const inicio = performance.now();

  const passo = (agora) => {
    if (encerrado) return;
    const progresso = Math.min((agora - inicio) / duracaoContagem, 1);
    const suavizado = 1 - Math.pow(1 - progresso, 2.6);
    const atual = Math.round(alvoCs * suavizado);

    const min = Math.floor(atual / 6000);
    const resto = atual % 6000;
    const seg = String(Math.floor(resto / 100)).padStart(2, "0");
    const cs = String(resto % 100).padStart(2, "0");
    cronometro.textContent = `${min}:${seg}.${cs}`;

    if (barra) {
      barra.style.transform = `scaleX(${suavizado})`;
    }

    if (progresso < 1) {
      rafId = requestAnimationFrame(passo);
    } else {
      cronometro.textContent = "2:02.86";
      cronometro.classList.add("travado");
      setTimeout(() => finalizarLoader(false), 320);
    }
  };

  rafId = requestAnimationFrame(passo);
}

function animarEntradaHero(gsap, prefereMenosMovimento) {
  const linhas = document.querySelectorAll("[data-hero-linha]");
  const sequencia = document.querySelectorAll("[data-hero-fade]");
  const foto = document.querySelector("[data-hero-foto]");

  if (prefereMenosMovimento || !gsap) {
    linhas.forEach((el) => {
      el.style.transform = "none";
      el.style.opacity = "1";
    });
    sequencia.forEach((el) => {
      el.style.transform = "none";
      el.style.opacity = "1";
    });
    if (foto) foto.style.transform = "scale(1)";
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: MOTION_TOKENS.ease.enter }
  });

  if (foto) {
    tl.fromTo(
      foto,
      { scale: 1.15 },
      { scale: 1, duration: MOTION_TOKENS.duration.slow },
      0
    );
  }

  if (linhas.length) {
    tl.fromTo(
      linhas,
      { yPercent: 105, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: MOTION_TOKENS.duration.medium,
        stagger: 0.1
      },
      0.08
    );
  }

  if (sequencia.length) {
    tl.fromTo(
      sequencia,
      { y: MOTION_TOKENS.distance.subtle, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: MOTION_TOKENS.duration.medium,
        stagger: 0.1,
        clearProps: "transform"
      },
      0.24
    );
  }
}

function iniciarParallaxHero(gsap) {
  const hero = document.getElementById("inicio");
  const fotoWrap = document.querySelector("[data-hero-parallax-foto]");
  const titulo = document.querySelector("[data-hero-parallax-titulo]");
  if (!hero) return;

  if (fotoWrap) {
    gsap.to(fotoWrap, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }

  if (titulo) {
    gsap.to(titulo, {
      x: -48,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }
}

function iniciarCursorPersonalizado(gsap) {
  const cursor = document.querySelector("[data-cursor]");
  if (!cursor) return;

  const moverX = gsap.quickTo(cursor, "left", {
    duration: 0.18,
    ease: "power3.out"
  });
  const moverY = gsap.quickTo(cursor, "top", {
    duration: 0.18,
    ease: "power3.out"
  });

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    cursor.classList.add("ativo");
    moverX(e.clientX);
    moverY(e.clientY);
  });

  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("ativo");
  });

  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      if (!el.hasAttribute("data-cursor-ver")) {
        cursor.classList.add("cursor-pista--link");
      }
    });
    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("cursor-pista--link");
    });
  });

  document.querySelectorAll("[data-cursor-ver]").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      const idioma = document.documentElement.lang || "pt-BR";
      const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
      cursor.textContent = textos.cursorVer || "Ver";
      cursor.classList.remove("cursor-pista--link");
      cursor.classList.add("cursor-pista--ver");
    });
    el.addEventListener("mouseleave", () => {
      cursor.textContent = "";
      cursor.classList.remove("cursor-pista--ver");
    });
  });
}

function iniciarBotoesMagneticos(gsap) {
  const botoes = document.querySelectorAll(".botao-principal");
  const forca = 0.22;

  botoes.forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * forca;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * forca;
      gsap.to(btn, {
        x: Math.max(-8, Math.min(8, dx)),
        y: Math.max(-8, Math.min(8, dy)),
        duration: MOTION_TOKENS.duration.fast,
        ease: MOTION_TOKENS.ease.enter
      });
    });

    btn.addEventListener("mouseleave", () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: MOTION_TOKENS.duration.fast,
        ease: MOTION_TOKENS.ease.enter
      });
    });
  });
}
