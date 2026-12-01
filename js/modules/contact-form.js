import { CONTEUDO_IDIOMAS } from "../data/athlete-content.js";

/**
 * Controla o formulario comercial, pre-selecao de cotas e botao flutuante de WhatsApp.
 */
export function iniciarContato() {
  iniciarSelecaoCotas();
  iniciarFormulario();
  iniciarMediaKitContato();
  iniciarWhatsAppFlutuante();
}

function iniciarSelecaoCotas() {
  const botoes = document.querySelectorAll("[data-cota-escolher]");
  const select = document.getElementById("contato-interesse");
  const aviso = document.querySelector("[data-cota-selecionada]");
  if (!botoes.length) return;

  botoes.forEach((btn) => {
    btn.addEventListener("click", () => {
      const valor = btn.getAttribute("data-cota-escolher");
      if (select && valor) {
        select.value = valor;
      }
      if (aviso && valor) {
        const idioma = document.documentElement.lang || "pt-BR";
        const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
        aviso.textContent = `${textos.contatoCotaAvisoPrefixo}${valor}`;
        aviso.hidden = false;
      }
    });
  });
}

function iniciarFormulario() {
  const form = document.querySelector("[data-contato-form]");
  const statusEl = document.querySelector("[data-form-status]");
  if (!form || !statusEl) return;

  const btnEnviar = form.querySelector('button[type="submit"]');

  const limparErros = () => {
    form.querySelectorAll("[data-erro-campo]").forEach((el) => {
      el.textContent = "";
    });
    statusEl.hidden = true;
    statusEl.className = "formulario__status";
  };

  const validarCampo = (campo) => {
    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    const idCurto = campo.name === "lgpd" ? "lgpd" : campo.name;
    const erroEl = form.querySelector(`[data-erro-campo="${idCurto}"]`);
    if (!erroEl) return true;

    let msg = "";
    if (campo.type === "checkbox") {
      if (!campo.checked) msg = textos.formErroLgpd;
    } else if (!campo.value.trim()) {
      msg = textos.formErroObrigatorio;
    } else if (
      campo.type === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campo.value.trim())
    ) {
      msg = textos.formErroEmail;
    }
    erroEl.textContent = msg;
    return msg === "";
  };

  // Validacao em tempo real
  form
    .querySelectorAll("#contato-nome, #contato-empresa, #contato-email, #contato-whatsapp, #contato-mensagem, #contato-lgpd")
    .forEach((campo) => {
      const eventoTipo = campo.type === "checkbox" ? "change" : "blur";
      campo.addEventListener(eventoTipo, () => validarCampo(campo));
      if (campo.type !== "checkbox") {
        campo.addEventListener("input", () => {
          const erroEl = form.querySelector(`[data-erro-campo="${campo.name}"]`);
          if (erroEl && erroEl.textContent) validarCampo(campo);
        });
      }
    });

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparErros();

    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];

    // Protecao anti-spam (honeypot)
    const isca = form.querySelector('input[name="website"]');
    if (isca && isca.value.trim() !== "") return;

    const campos = [
      form.querySelector("#contato-nome"),
      form.querySelector("#contato-empresa"),
      form.querySelector("#contato-email"),
      form.querySelector("#contato-whatsapp"),
      form.querySelector("#contato-mensagem"),
      form.querySelector("#contato-lgpd")
    ];

    const valido = campos.every((c) => (c ? validarCampo(c) : true));

    if (!valido) {
      statusEl.textContent = textos.formStatusErroValidacao;
      statusEl.classList.add("formulario__status--erro");
      statusEl.hidden = false;
      return;
    }

    const endpoint = form.getAttribute("data-form-endpoint") || "";
    if (!endpoint.startsWith("https://")) {
      statusEl.textContent = textos.formStatusEndpointPendente;
      statusEl.classList.add("formulario__status--sucesso");
      statusEl.hidden = false;
      return;
    }

    if (btnEnviar) {
      btnEnviar.disabled = true;
      btnEnviar.classList.add("esta-carregando");
    }

    try {
      const dados = new FormData(form);
      const resposta = await fetch(endpoint, {
        method: "POST",
        body: dados,
        headers: { Accept: "application/json" }
      });

      if (resposta.ok) {
        form.reset();
        statusEl.textContent = textos.formStatusSucesso;
        statusEl.classList.add("formulario__status--sucesso");
        statusEl.hidden = false;
      } else {
        throw new Error("Erro HTTP");
      }
    } catch {
      statusEl.textContent = textos.formStatusErroEnvio;
      statusEl.classList.add("formulario__status--erro");
      statusEl.hidden = false;
    } finally {
      if (btnEnviar) {
        btnEnviar.disabled = false;
        btnEnviar.classList.remove("esta-carregando");
      }
    }
  });
}

function iniciarMediaKitContato() {
  const btn = document.querySelector("[data-mediakit-contato-btn]");
  const aviso = document.querySelector("[data-mediakit-contato-aviso]");
  if (!btn || !aviso) return;

  btn.addEventListener("click", () => {
    const idioma = document.documentElement.lang || "pt-BR";
    const textos = CONTEUDO_IDIOMAS[idioma] || CONTEUDO_IDIOMAS["pt-BR"];
    aviso.textContent = textos.contatoMediaKitAviso;
  });
}

function iniciarWhatsAppFlutuante() {
  const botao = document.querySelector("[data-whatsapp-flutuante]");
  const alvosOcultar = [
    document.getElementById("contato"),
    document.querySelector("footer")
  ].filter(Boolean);

  if (!botao || !alvosOcultar.length || !("IntersectionObserver" in window)) return;

  const visiveis = new Set();

  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          visiveis.add(entrada.target);
        } else {
          visiveis.delete(entrada.target);
        }
      });
      botao.classList.toggle("esta-oculto", visiveis.size > 0);
    },
    { threshold: 0.08 }
  );

  alvosOcultar.forEach((alvo) => observador.observe(alvo));
}
