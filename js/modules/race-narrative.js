import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";
import { obterEstadoMovimento } from "./motion.js";

/**
 * Sincroniza o indicador de corrida (200m/400m/600m/800m), a barra horizontal
 * e o cronometro do header usando ScrollTrigger (com prioridade menor que os pins).
 */
export function iniciarNarrativaCorrida() {
  const { prefereMenosMovimento } = obterEstadoMovimento();
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  const preenchimento = document.querySelector("[data-raia-preenchimento]");
  const atletaPonto = document.querySelector("[data-raia-atleta]");
  const trilho = document.querySelector(".raia-progresso__trilho");
  const marcos = Array.from(document.querySelectorAll("[data-raia-marco]"));
  const pontoBarra = document.querySelector("[data-progresso-atleta]");
  const barraHorizontal = document.querySelector("[data-progresso-barra]");

  const tempoEl = document.querySelector("[data-cronometro-corrida-tempo]");
  const parcialEl = document.querySelector("[data-cronometro-corrida-parcial]");
  const secaoContato = document.getElementById("contato");
  const caminhosSvg = Array.from(document.querySelectorAll("[data-raia-svg-path]"));

  caminhosSvg.forEach((path) => {
    const len = path.getTotalLength ? path.getTotalLength() : 1200;
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = prefereMenosMovimento ? "0" : `${len}`;
  });

  if (prefereMenosMovimento || !gsap || !ScrollTrigger) {
    if (tempoEl) tempoEl.textContent = "2:02.86";
    if (parcialEl) parcialEl.textContent = "800m";
    return;
  }

  const ordemSecoes = [
    { id: "inicio", indiceSplit: -1, metros: 0 },
    { id: "sobre", indiceSplit: 0, metros: 200 },
    { id: "resultados", indiceSplit: 1, metros: 400 },
    { id: "alcance", indiceSplit: 2, metros: 600 },
    { id: "parcerias", indiceSplit: 3, metros: 800 },
    { id: "galeria", indiceSplit: 3, metros: 800 },
    { id: "contato", indiceSplit: 3, metros: 800, chegada: true }
  ];

  let emChegada = false;

  const definirSecaoAtiva = (item) => {
    emChegada = Boolean(item.chegada);

    if (secaoContato) {
      secaoContato.classList.toggle("contato--chegada-ativa", emChegada);
    }

    // Sincroniza links do header com a mesma fonte de verdade (ScrollTrigger)
    document.querySelectorAll('.cabecalho__link[href^="#"]').forEach((link) => {
      const alvoId = link.getAttribute("href").slice(1);
      const idMapa = item.id === "galeria" ? "parcerias" : item.id;
      const ativo = alvoId === idMapa;
      link.classList.toggle("cabecalho__link--ativa", ativo);
      if (ativo) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    marcos.forEach((m, idx) => {
      m.classList.toggle("ativa", item.indiceSplit >= idx);
      m.classList.toggle("atual", item.indiceSplit === idx);
    });

    if (emChegada && tempoEl) {
      tempoEl.textContent = "2:02.86";
    }

    if (parcialEl) {
      const idioma = document.documentElement.lang || "pt-BR";
      const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
      parcialEl.textContent = emChegada
        ? textos.corridaChegadaCurta || "800m · Chegada"
        : `${item.metros}m`;
    }
  };

  // Triggers por secao (criados apos os pins, com refreshPriority: -1)
  ordemSecoes.forEach((item) => {
    const el = document.getElementById(item.id);
    if (!el) return;

    ScrollTrigger.create({
      trigger: el,
      start: "top center",
      end: "bottom center",
      refreshPriority: -1,
      onEnter: () => definirSecaoAtiva(item),
      onEnterBack: () => definirSecaoAtiva(item)
    });
  });

  const formatarTempo = (progresso) => {
    const totalCs = Math.round(12286 * Math.max(0, Math.min(progresso, 1)));
    const min = Math.floor(totalCs / 6000);
    const resto = totalCs % 6000;
    const seg = String(Math.floor(resto / 100)).padStart(2, "0");
    const cs = String(resto % 100).padStart(2, "0");
    return `${min}:${seg}.${cs}`;
  };

  // Progresso global da pagina com scrub (barra horizontal, ponto da atleta e cronometro)
  ScrollTrigger.create({
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    refreshPriority: -1,
    onUpdate: (self) => {
      const p = self.progress;
      if (barraHorizontal) {
        barraHorizontal.style.transform = `scaleX(${p})`;
      }
      if (pontoBarra) {
        pontoBarra.style.left = `${p * 100}%`;
      }
      if (preenchimento) {
        preenchimento.style.transform = `scaleY(${p})`;
      }
      if (atletaPonto && trilho) {
        const alturaUtil = Math.max(0, trilho.clientHeight - 24);
        atletaPonto.style.transform = `translateY(${alturaUtil * p}px)`;
      }
      if (tempoEl && !emChegada) {
        tempoEl.textContent = formatarTempo(p);
      }
    }
  });

  // Linhas de raia em SVG
  caminhosSvg.forEach((path) => {
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: document.documentElement,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        refreshPriority: -1
      }
    });
  });

  // Checagem inicial caso a pagina abra com hash ou ja rolada no meio
  const sincronizarEstadoInicial = () => {
    const meio = window.innerHeight * 0.5;
    let ativo = ordemSecoes[0];
    for (const item of ordemSecoes) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= meio) {
        ativo = item;
      }
    }
    definirSecaoAtiva(ativo);
  };

  ScrollTrigger.addEventListener("refresh", sincronizarEstadoInicial);
  ScrollTrigger.refresh();
}
