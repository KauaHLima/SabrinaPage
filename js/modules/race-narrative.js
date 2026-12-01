import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";
import { obterEstadoMovimento } from "./motion.js";

/**
 * Sincroniza metro por metro (0m..800m), o cronometro (0:00.00..2:02.86),
 * a raia lateral (200m/400m/600m/800m) e a barra horizontal com o scroll.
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
    { id: "inicio", indiceSplit: -1 },
    { id: "sobre", indiceSplit: 0 },
    { id: "resultados", indiceSplit: 1 },
    { id: "alcance", indiceSplit: 2 },
    { id: "parcerias", indiceSplit: 3 },
    { id: "galeria", indiceSplit: 3 },
    { id: "contato", indiceSplit: 3, chegada: true }
  ];

  // Marcos da corrida: 0m (topo), 200m (sobre), 400m (resultados), 600m (alcance), 800m (parcerias)
  const splitIds = ["sobre", "resultados", "alcance", "parcerias"];
  const splitTriggers = [];
  let emChegada = false;

  const definirSecaoAtiva = (item) => {
    emChegada = Boolean(item.chegada);

    if (secaoContato) {
      secaoContato.classList.toggle("contato--chegada-ativa", emChegada);
    }

    document.querySelectorAll('.cabecalho__link[href^="#"], .menu-mobile__link[href^="#"]').forEach((link) => {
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
  };

  ordemSecoes.forEach((item) => {
    const el = document.getElementById(item.id);
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top center",
      end: "bottom center",
      refreshPriority: -1,
      onEnter: () => definirSecaoAtiva(item),
      onEnterBack: () => definirSecaoAtiva(item)
    });

    const idxSplit = splitIds.indexOf(item.id);
    if (idxSplit !== -1) {
      splitTriggers[idxSplit] = st;
    }
  });

  // Retorna progresso continuo da prova (0.0 = 0m no topo -> 1.0 = 800m em Parcerias)
  const calcularProgressoCorrida = (scrollAtual) => {
    if (splitTriggers.length < 4) return 0;
    const pontos = [
      0,
      splitTriggers[0] ? splitTriggers[0].start : 0, // 200m (0.25)
      splitTriggers[1] ? splitTriggers[1].start : 0, // 400m (0.50)
      splitTriggers[2] ? splitTriggers[2].start : 0, // 600m (0.75)
      splitTriggers[3] ? splitTriggers[3].start : 0  // 800m (1.00)
    ];

    if (scrollAtual <= pontos[0]) return 0;
    if (scrollAtual >= pontos[4]) return 1;

    for (let i = 0; i < 4; i++) {
      if (scrollAtual >= pontos[i] && scrollAtual <= pontos[i + 1]) {
        const trecho = Math.max(1, pontos[i + 1] - pontos[i]);
        const frac = (scrollAtual - pontos[i]) / trecho;
        return (i + frac) / 4;
      }
    }
    return 0;
  };

  const formatarTempo = (progresso) => {
    const totalCs = Math.round(12286 * Math.max(0, Math.min(progresso, 1)));
    const min = Math.floor(totalCs / 6000);
    const resto = totalCs % 6000;
    const seg = String(Math.floor(resto / 100)).padStart(2, "0");
    const cs = String(resto % 100).padStart(2, "0");
    return `${min}:${seg}.${cs}`;
  };

  const atualizarCronometroEMetros = (scrollAtual, progressoGlobal) => {
    const pCorrida = calcularProgressoCorrida(scrollAtual);
    // Na raia lateral, o 1o ponto (200m) esta em 0% e o 4o ponto (800m) em 100%
    const pRaia = Math.max(0, Math.min((pCorrida - 0.25) / 0.75, 1));

    if (barraHorizontal) {
      barraHorizontal.style.transform = `scaleX(${progressoGlobal})`;
    }
    if (pontoBarra) {
      pontoBarra.style.left = `${progressoGlobal * 100}%`;
    }
    if (preenchimento) {
      preenchimento.style.transform = `scaleY(${pRaia})`;
    }
    if (atletaPonto && trilho) {
      const alturaUtil = Math.max(0, trilho.clientHeight - 24);
      atletaPonto.style.transform = `translateY(${alturaUtil * pRaia}px)`;
    }

    const metros = Math.round(pCorrida * 800);
    if (tempoEl) {
      tempoEl.textContent = emChegada ? "2:02.86" : formatarTempo(pCorrida);
    }
    if (parcialEl) {
      if (emChegada) {
        const idioma = document.documentElement.lang || "pt-BR";
        const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
        parcialEl.textContent = textos.corridaChegadaCurta || "800m · Chegada";
      } else {
        parcialEl.textContent = `${metros}m`;
      }
    }
  };

  ScrollTrigger.create({
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    refreshPriority: -1,
    onUpdate: (self) => {
      atualizarCronometroEMetros(self.scroll(), self.progress);
    }
  });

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

    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const pGlobal = Math.max(0, Math.min(window.scrollY / maxScroll, 1));
    atualizarCronometroEMetros(window.scrollY, pGlobal);
  };

  ScrollTrigger.addEventListener("refresh", sincronizarEstadoInicial);
  ScrollTrigger.refresh();
}
