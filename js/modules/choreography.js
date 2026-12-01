import { MOTION_TOKENS, obterEstadoMovimento } from "./motion.js";

/**
 * Coreografia de scroll por secao:
 * - SOBRE: revelacao palavra por palavra (scrub 0.2 -> 1), foto parallax e clip-path
 * - RESULTADOS: palco pinned trocando os 4 recordes + evolucao (-2,18 s scale + SVG scrub) + podio stagger
 * - ALCANCE: entrada unica e barra SVG progressiva
 * - PARCERIAS: cascata de cotas + brilho na destaque + tilt 3D sutil no desktop
 * - GALERIA: scroll horizontal pinned no desktop (carrossel swipe no mobile)
 * - CONTATO: revelacao por linha no titulo + labels animados ao focar
 */
export function iniciarCoreografiaSecoes() {
  const { prefereMenosMovimento, telaToque } = obterEstadoMovimento();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  prepararLabelsContato();

  if (prefereMenosMovimento || !gsap || !ScrollTrigger) {
    return;
  }

  animarSobre(gsap, telaToque);
  animarResultadosEEvolucao(gsap, telaToque);
  animarAlcance(gsap);
  animarParcerias(gsap);
  animarGaleriaHorizontal(gsap, telaToque);
  animarContatoTitulo(gsap);
}

function animarSobre(gsap, telaToque) {
  const paragrafos = document.querySelectorAll("[data-sobre-scrub]");
  const quadro = document.querySelector("[data-sobre-clip]");
  const foto = document.querySelector(".sobre__foto");

  if (paragrafos.length) {
    const palavras = [];
    paragrafos.forEach((p) => {
      const nos = Array.from(p.childNodes);
      p.textContent = "";
      nos.forEach((no) => {
        if (no.nodeType === Node.TEXT_NODE) {
          no.textContent.split(/(\s+)/).forEach((parte) => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) {
              p.appendChild(document.createTextNode(parte));
            } else {
              const span = document.createElement("span");
              span.className = "sobre-palavra";
              span.textContent = parte;
              p.appendChild(span);
              palavras.push(span);
            }
          });
        } else {
          no.classList?.add("sobre-palavra");
          p.appendChild(no);
          palavras.push(no);
        }
      });
    });

    if (palavras.length) {
      gsap.fromTo(
        palavras,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: ".sobre__paragrafos",
            start: "top 80%",
            end: "bottom 55%",
            scrub: 0.4
          }
        }
      );
    }
  }

  if (quadro) {
    gsap.fromTo(
      quadro,
      { clipPath: "inset(14% 0% 14% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: MOTION_TOKENS.duration.slow,
        ease: MOTION_TOKENS.ease.enter,
        scrollTrigger: {
          trigger: quadro,
          start: "top 82%",
          once: true
        }
      }
    );
  }

  if (foto && !telaToque) {
    gsap.fromTo(
      foto,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".sobre__midia",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }
}

function animarResultadosEEvolucao(gsap, telaToque) {
  const palco = document.querySelector("[data-resultados-pin]");
  const cards = Array.from(document.querySelectorAll("[data-recorde-card]"));
  const deltaEl = document.querySelector("[data-evolucao-scale]");
  const curvaLinha = document.querySelector("[data-evolucao-curva]");
  const podioLinhas = document.querySelectorAll(".podio__linha");

  // Cards de recordes pinned no desktop trocando um a um
  if (palco && cards.length && !telaToque && window.innerWidth >= 960) {
    const ativarCard = (indice) => {
      cards.forEach((c, idx) => {
        c.classList.toggle("recorde-card--ativo", idx === indice);
      });
    };
    ativarCard(0);

    gsap.to(
      { passo: 0 },
      {
        passo: cards.length - 1,
        ease: "none",
        scrollTrigger: {
          trigger: palco,
          start: "top 80px",
          end: "+=1400",
          pin: true,
          scrub: 0.4,
          refreshPriority: 10,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.floor(self.progress * cards.length)
            );
            ativarCard(idx);
          }
        }
      }
    );
  }

  // Evolucao: -2,18 s cresce em escala conforme o scroll + linha SVG scrub
  if (deltaEl) {
    gsap.fromTo(
      deltaEl,
      { scale: 0.78 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".evolucao-card",
          start: "top 85%",
          end: "center 45%",
          scrub: 0.4
        }
      }
    );
  }

  if (curvaLinha) {
    const len = curvaLinha.getTotalLength ? curvaLinha.getTotalLength() : 320;
    curvaLinha.style.strokeDasharray = `${len}`;
    curvaLinha.style.strokeDashoffset = `${len}`;
    gsap.to(curvaLinha, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".evolucao-card",
        start: "top 82%",
        end: "center 45%",
        scrub: 0.4
      }
    });
  }

  // Mini podio sobe da base com stagger
  if (podioLinhas.length) {
    gsap.fromTo(
      podioLinhas,
      { y: MOTION_TOKENS.distance.medium, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: MOTION_TOKENS.duration.medium,
        stagger: 0.14,
        ease: MOTION_TOKENS.ease.enter,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".podio",
          start: "top 80%",
          once: true
        }
      }
    );
  }
}

function animarAlcance(gsap) {
  const cards = document.querySelectorAll(".metrica-card");
  const linhaProgresso = document.querySelector("[data-alcance-linha]");

  if (cards.length) {
    gsap.fromTo(
      cards,
      { y: MOTION_TOKENS.distance.subtle, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: MOTION_TOKENS.duration.medium,
        stagger: 0.1,
        ease: MOTION_TOKENS.ease.enter,
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".alcance__metricas",
          start: "top 84%",
          once: true
        }
      }
    );
  }

  if (linhaProgresso) {
    gsap.fromTo(
      linhaProgresso,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: MOTION_TOKENS.duration.slow,
        ease: MOTION_TOKENS.ease.enter,
        scrollTrigger: {
          trigger: ".alcance__metricas",
          start: "top 84%",
          once: true
        }
      }
    );
  }
}

function animarParcerias(gsap) {
  const cotas = document.querySelectorAll(".cota-card");
  if (!cotas.length) return;

  gsap.fromTo(
    cotas,
    { y: MOTION_TOKENS.distance.medium, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: MOTION_TOKENS.duration.medium,
      stagger: 0.12,
      ease: MOTION_TOKENS.ease.enter,
      clearProps: "transform",
      scrollTrigger: {
        trigger: ".cotas__grade",
        start: "top 82%",
        once: true
      }
    }
  );
}

function animarGaleriaHorizontal(gsap, telaToque) {
  const wrapper = document.querySelector("[data-galeria-pin]");
  const trilha = document.querySelector("[data-galeria-trilha]");
  if (!wrapper || !trilha || telaToque || window.innerWidth < 960) return;

  const distancia = () => Math.max(0, trilha.scrollWidth - wrapper.clientWidth);
  if (distancia() <= 0) return;

  const tween = gsap.to(trilha, {
    x: () => -distancia(),
    ease: "none",
    scrollTrigger: {
      trigger: wrapper,
      start: "top 90px",
      end: () => `+=${distancia()}`,
      pin: true,
      scrub: 0.5,
      refreshPriority: 10,
      invalidateOnRefresh: true
    }
  });

  // Profundidade parallax horizontal sutil entre as fotos
  trilha.querySelectorAll("[data-galeria-vel]").forEach((item) => {
    const vel = Number.parseFloat(item.getAttribute("data-galeria-vel") || "0");
    if (!vel) return;
    gsap.to(item, {
      x: vel * 40,
      ease: "none",
      scrollTrigger: {
        trigger: wrapper,
        containerAnimation: tween,
        start: "left right",
        end: "right left",
        scrub: true
      }
    });
  });
}

function animarContatoTitulo(gsap) {
  const linhas = document.querySelectorAll("[data-contato-linha]");
  if (!linhas.length) return;

  gsap.fromTo(
    linhas,
    { yPercent: 105, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      duration: MOTION_TOKENS.duration.medium,
      stagger: 0.1,
      ease: MOTION_TOKENS.ease.enter,
      scrollTrigger: {
        trigger: "#contato",
        start: "top 80%",
        once: true
      }
    }
  );
}

function prepararLabelsContato() {
  const campos = document.querySelectorAll(
    ".formulario__input, .formulario__textarea, .formulario__select"
  );
  campos.forEach((campo) => {
    const grupo = campo.closest(".formulario__campo");
    if (!grupo) return;

    const atualizar = () => {
      const preenchido =
        campo.tagName === "SELECT" || campo.value.trim().length > 0;
      grupo.classList.toggle("campo--focado", document.activeElement === campo);
      grupo.classList.toggle("campo--preenchido", preenchido);
    };

    campo.addEventListener("focus", atualizar);
    campo.addEventListener("blur", atualizar);
    campo.addEventListener("input", atualizar);
    atualizar();
  });
}
