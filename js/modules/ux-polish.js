import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";
import { obterEstadoMovimento } from "./motion.js";

/**
 * Acabamentos de UI/UX:
 * - Blur-up / transicao suave ao carregar imagens
 * - Botoes de copiar e-mail / WhatsApp com toast
 * - Botao Voltar ao Topo
 * - Barra fixa de reforco no mobile apos o Hero
 * - Aviso em tempo real caso fique offline
 */
export function iniciarAcabamentoUX(lenis) {
  iniciarTransicaoImagens();
  iniciarCopiarComToast();
  iniciarVoltarAoTopo(lenis);
  iniciarCtaMobileFixo();
  iniciarEstadoOffline();
}

export function mostrarToast(mensagem) {
  const toast = document.querySelector("[data-toast]");
  if (!toast || !mensagem) return;
  toast.textContent = mensagem;
  toast.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function iniciarTransicaoImagens() {
  const { prefereMenosMovimento } = obterEstadoMovimento();
  if (prefereMenosMovimento) return;

  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) return;
    img.classList.add("img-suave", "img-carregando");
    img.addEventListener(
      "load",
      () => {
        img.classList.remove("img-carregando");
      },
      { once: true }
    );
  });
}

function iniciarCopiarComToast() {
  document.querySelectorAll("[data-copiar-valor]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const valor = btn.getAttribute("data-copiar-valor") || "";
      const idioma = document.documentElement.lang || "pt-BR";
      const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];

      try {
        if (navigator.clipboard && valor) {
          await navigator.clipboard.writeText(valor);
          mostrarToast(textos.toastCopiado || "Copiado.");
        } else {
          mostrarToast(textos.toastCopiado || "Copiado.");
        }
      } catch {
        mostrarToast(textos.toastCopiado || "Copiado.");
      }
    });
  });
}

function iniciarVoltarAoTopo(lenis) {
  const btn = document.querySelector("[data-voltar-topo]");
  if (!btn) return;

  const atualizar = () => {
    btn.classList.toggle("visivel", window.scrollY > 560);
  };

  window.addEventListener("scroll", atualizar, { passive: true });
  atualizar();

  btn.addEventListener("click", () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

function iniciarCtaMobileFixo() {
  const barra = document.querySelector("[data-cta-mobile-fixo]");
  const hero = document.getElementById("inicio");
  const contato = document.getElementById("contato");
  const rodape = document.querySelector("footer");
  if (!barra || !hero || !("IntersectionObserver" in window)) return;

  let heroVisivel = true;
  let fimVisivel = false;

  const atualizar = () => {
    barra.classList.toggle("visivel", !heroVisivel && !fimVisivel);
  };

  const obsHero = new IntersectionObserver(
    (entradas) => {
      heroVisivel = entradas[0].isIntersecting;
      atualizar();
    },
    { threshold: 0.1 }
  );
  obsHero.observe(hero);

  const visiveisFim = new Set();
  const obsFim = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) visiveisFim.add(e.target);
        else visiveisFim.delete(e.target);
      });
      fimVisivel = visiveisFim.size > 0;
      atualizar();
    },
    { threshold: 0.05 }
  );

  if (contato) obsFim.observe(contato);
  if (rodape) obsFim.observe(rodape);
}

function iniciarEstadoOffline() {
  window.addEventListener("offline", () => {
    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    mostrarToast(textos.toastOffline || "Sem conexão com a internet.");
  });

  window.addEventListener("online", () => {
    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    mostrarToast(textos.toastOnline || "Conexão restabelecida.");
  });
}
