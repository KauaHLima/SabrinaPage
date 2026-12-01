import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";

const CHAVE_STORAGE = "sabrina-pena-idioma";

/**
 * Inicializa e controla o alternador de idioma PT-BR / EN.
 */
export function iniciarIdioma() {
  const botoes = document.querySelectorAll("[data-lang-btn]");
  if (!botoes.length) return;

  let idiomaInicial = "pt-BR";
  try {
    const salvo = window.localStorage.getItem(CHAVE_STORAGE);
    if (salvo && CONTEUDO_IDIOMAS[salvo]) {
      idiomaInicial = salvo;
    }
  } catch {
    idiomaInicial = "pt-BR";
  }

  aplicarIdioma(idiomaInicial, botoes);

  botoes.forEach((btn) => {
    btn.addEventListener("click", () => {
      const novoIdioma = btn.getAttribute("data-lang-btn");
      if (!novoIdioma || !CONTEUDO_IDIOMAS[novoIdioma]) return;
      document.documentElement.classList.add("i18n-trocando");
      setTimeout(() => {
        aplicarIdioma(novoIdioma, botoes);
        document.documentElement.classList.remove("i18n-trocando");
      }, 120);
      try {
        window.localStorage.setItem(CHAVE_STORAGE, novoIdioma);
      } catch {
        // Ignora indisponibilidade de storage em modo privado
      }
    });
  });
}

function aplicarIdioma(idioma, botoes) {
  const textos = CONTEUDO_IDIOMAS[idioma];
  document.documentElement.lang = idioma;

  if (textos.metaTitulo) {
    document.title = textos.metaTitulo;
  }

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && textos.metaDescricao) {
    metaDesc.setAttribute("content", textos.metaDescricao);
  }

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const chave = el.getAttribute("data-i18n");
    if (chave && textos[chave] !== undefined) {
      el.textContent = textos[chave];
    }
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const pares = el.getAttribute("data-i18n-attr").split(",");
    pares.forEach((par) => {
      const [attr, chave] = par.split(":").map((s) => s.trim());
      if (attr && chave && textos[chave] !== undefined) {
        el.setAttribute(attr, textos[chave]);
      }
    });
  });

  botoes.forEach((btn) => {
    const ativo = btn.getAttribute("data-lang-btn") === idioma;
    btn.setAttribute("aria-pressed", ativo ? "true" : "false");
  });
}
