import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";

/**
 * Controla o menu movel com suporte a teclado (Escape) e fechamento em ancoras.
 * (A barra de progresso e o estado ativo de secao sao sincronizados via ScrollTrigger em race-narrative.js.)
 */
export function iniciarNavegacao() {
  const botaoMenu = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-menu-nav]");
  if (!botaoMenu || !nav) return;

  const definirEstado = (aberto) => {
    nav.classList.toggle("esta-aberto", aberto);
    botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    botaoMenu.setAttribute(
      "aria-label",
      aberto ? textos.menuFecharAria : textos.menuAbrirAria
    );
  };

  botaoMenu.addEventListener("click", () => {
    const aberto = botaoMenu.getAttribute("aria-expanded") === "true";
    definirEstado(!aberto);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => definirEstado(false));
  });

  document.addEventListener("keydown", (evento) => {
    if (
      evento.key === "Escape" &&
      botaoMenu.getAttribute("aria-expanded") === "true"
    ) {
      definirEstado(false);
      botaoMenu.focus();
    }
  });
}
