/**
 * Anima os digitos do cronometro oficial, ranking e delta de evolucao.
 * Formatos aceitos:
 *   - data-cronometro="M:SS.CC" ou "SS.CC" (ex.: 2:02.86, 54.83, 4:28.07)
 *   - data-contador-inteiro="2" com data-prefixo="#" -> #2
 *   - data-contador-delta="2.18" com data-prefixo="−" e data-sufixo=" s" -> −2,18 s
 */
export function iniciarCronometroPlacar() {
  const cronometros = document.querySelectorAll("[data-cronometro]");
  const inteiros = document.querySelectorAll("[data-contador-inteiro]");
  const deltas = document.querySelectorAll("[data-contador-delta]");
  if (!cronometros.length && !inteiros.length && !deltas.length) return;

  const prefereMenosMovimento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const formatarDelta = (el, valor) => {
    const prefixo = el.getAttribute("data-prefixo") || "";
    const sufixo = el.getAttribute("data-sufixo") || "";
    const separador = document.documentElement.lang === "en" ? "." : ",";
    return `${prefixo}${valor.toFixed(2).replace(".", separador)}${sufixo}`;
  };

  const finalizar = (el) => {
    if (el.hasAttribute("data-cronometro")) {
      el.textContent = el.getAttribute("data-cronometro");
    } else if (el.hasAttribute("data-contador-inteiro")) {
      const prefixo = el.getAttribute("data-prefixo") || "";
      el.textContent = `${prefixo}${el.getAttribute("data-contador-inteiro")}`;
    } else if (el.hasAttribute("data-contador-delta")) {
      const alvo = Number.parseFloat(el.getAttribute("data-contador-delta")) || 0;
      el.textContent = formatarDelta(el, alvo);
    }
  };

  if (prefereMenosMovimento) {
    cronometros.forEach(finalizar);
    inteiros.forEach(finalizar);
    deltas.forEach(finalizar);
    return;
  }

  const animarElemento = (el) => {
    if (el.dataset.animado === "true") return;
    el.dataset.animado = "true";

    if (el.hasAttribute("data-contador-inteiro")) {
      const alvo = Number.parseInt(el.getAttribute("data-contador-inteiro"), 10) || 0;
      const prefixo = el.getAttribute("data-prefixo") || "";
      const duracaoMs = 650;
      const inicio = performance.now();

      const passo = (agora) => {
        const progresso = Math.min((agora - inicio) / duracaoMs, 1);
        const valor = Math.round(alvo * progresso);
        el.textContent = `${prefixo}${valor}`;
        if (progresso < 1) {
          requestAnimationFrame(passo);
        } else {
          el.textContent = `${prefixo}${alvo}`;
        }
      };

      requestAnimationFrame(passo);
      return;
    }

    if (el.hasAttribute("data-contador-delta")) {
      const alvo = Number.parseFloat(el.getAttribute("data-contador-delta")) || 0;
      const duracaoMs = 900;
      const inicio = performance.now();

      const passo = (agora) => {
        const progresso = Math.min((agora - inicio) / duracaoMs, 1);
        const suavizado = 1 - Math.pow(1 - progresso, 3);
        el.textContent = formatarDelta(el, alvo * suavizado);
        if (progresso < 1) {
          requestAnimationFrame(passo);
        } else {
          el.textContent = formatarDelta(el, alvo);
        }
      };

      requestAnimationFrame(passo);
      return;
    }

    const alvoTexto = el.getAttribute("data-cronometro");
    const temMinutos = alvoTexto.includes(":");
    const totalCentissegundos = converterParaCentissegundos(alvoTexto);
    const duracaoMs = 900;
    const inicio = performance.now();

    const passo = (agora) => {
      const progresso = Math.min((agora - inicio) / duracaoMs, 1);
      const suavizado = 1 - Math.pow(1 - progresso, 3);
      const atual = Math.round(totalCentissegundos * suavizado);
      el.textContent = formatarCentissegundos(atual, temMinutos);

      if (progresso < 1) {
        requestAnimationFrame(passo);
      } else {
        el.textContent = alvoTexto;
      }
    };

    requestAnimationFrame(passo);
  };

  const todos = [...cronometros, ...inteiros, ...deltas];

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            animarElemento(entrada.target);
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    todos.forEach((el) => observador.observe(el));
  } else {
    todos.forEach(finalizar);
  }
}

function converterParaCentissegundos(texto) {
  if (texto.includes(":")) {
    const [minStr, segStr] = texto.split(":");
    const minutos = Number.parseInt(minStr, 10) || 0;
    const segundos = Number.parseFloat(segStr) || 0;
    return Math.round((minutos * 60 + segundos) * 100);
  }
  const segundos = Number.parseFloat(texto) || 0;
  return Math.round(segundos * 100);
}

function formatarCentissegundos(totalCs, temMinutos) {
  const minutos = Math.floor(totalCs / 6000);
  const restoCs = totalCs % 6000;
  const segundos = Math.floor(restoCs / 100);
  const centesimos = restoCs % 100;

  const segFormatado = String(segundos).padStart(2, "0");
  const csFormatado = String(centesimos).padStart(2, "0");

  if (temMinutos) {
    return `${minutos}:${segFormatado}.${csFormatado}`;
  }
  return `${segFormatado}.${csFormatado}`;
}
