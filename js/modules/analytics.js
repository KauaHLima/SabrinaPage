/**
 * Analytics leve (GA4 / Plausible / Umami) com consentimento LGPD
 * e eventos de conversao nos botoes principais.
 */
const CHAVE_CONSENTIMENTO = "sabrina-pena-cookies";

export function iniciarAnalytics() {
  const banner = document.querySelector("[data-cookies-banner]");
  const btnAceitar = document.querySelector("[data-cookies-aceitar]");
  const btnRecusar = document.querySelector("[data-cookies-recusar]");
  const btnAbrir = document.querySelector("[data-cookies-abrir]");

  const config = document.documentElement.dataset;
  const ga4Id = config.ga4Id || "";
  const plausibleDomain = config.plausibleDomain || "";

  let estadoConsentimento = null;
  try {
    estadoConsentimento = window.localStorage.getItem(CHAVE_CONSENTIMENTO);
  } catch {
    estadoConsentimento = null;
  }

  const carregarScripts = () => {
    if (ga4Id && ga4Id.startsWith("G-") && !document.querySelector("[data-ga4-script]")) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      s.setAttribute("data-ga4-script", "true");
      document.head.appendChild(s);

      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", ga4Id, { anonymize_ip: true });
    }

    if (
      plausibleDomain &&
      !plausibleDomain.includes("PREENCHER") &&
      !document.querySelector("[data-plausible-script]")
    ) {
      const p = document.createElement("script");
      p.defer = true;
      p.setAttribute("data-domain", plausibleDomain);
      p.setAttribute("data-plausible-script", "true");
      p.src = "https://plausible.io/js/script.js";
      document.head.appendChild(p);
    }
  };

  if (estadoConsentimento === "aceito") {
    carregarScripts();
  } else if (estadoConsentimento === null && banner) {
    banner.hidden = false;
  }

  const salvar = (valor) => {
    try {
      window.localStorage.setItem(CHAVE_CONSENTIMENTO, valor);
    } catch {
      // Ignora storage indisponivel
    }
    if (banner) banner.hidden = true;
    if (valor === "aceito") carregarScripts();
  };

  if (btnAceitar) btnAceitar.addEventListener("click", () => salvar("aceito"));
  if (btnRecusar) btnRecusar.addEventListener("click", () => salvar("recusado"));
  if (btnAbrir && banner) {
    btnAbrir.addEventListener("click", (e) => {
      e.preventDefault();
      banner.hidden = false;
    });
  }

  registrarEventosConversao();
}

function dispararEvento(nome, detalhes = {}) {
  if (typeof window.gtag === "function") {
    window.gtag("event", nome, detalhes);
  }
  if (typeof window.plausible === "function") {
    window.plausible(nome, { props: detalhes });
  }
  if (window.umami && typeof window.umami.track === "function") {
    window.umami.track(nome, detalhes);
  }
}

function registrarEventosConversao() {
  document.querySelectorAll("[data-track-evento]").forEach((el) => {
    el.addEventListener("click", () => {
      const evento = el.getAttribute("data-track-evento");
      if (evento) {
        dispararEvento(evento, { origem: el.tagName.toLowerCase() });
      }
    });
  });
}
