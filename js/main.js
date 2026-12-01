import { iniciarIdioma } from "./modules/i18n.js";
import { iniciarNavegacao } from "./modules/navigation.js";
import { iniciarMovimento } from "./modules/motion.js";
import { iniciarAbertura } from "./modules/opening.js";
import { iniciarCoreografiaSecoes } from "./modules/choreography.js";
import { iniciarVideosGaleria } from "./modules/video-gallery.js";
import { iniciarNarrativaCorrida } from "./modules/race-narrative.js";
import { iniciarCronometroPlacar } from "./modules/scoreboard.js";
import { iniciarGaleria } from "./modules/gallery.js";
import { iniciarContato } from "./modules/contact-form.js";
import { iniciarAnalytics } from "./modules/analytics.js";
import { iniciarAcabamentoUX } from "./modules/ux-polish.js";

document.addEventListener("DOMContentLoaded", () => {
  iniciarIdioma();
  const { lenis } = iniciarMovimento();
  iniciarNavegacao(lenis);
  iniciarAbertura();
  // Cria os ScrollTriggers com pin ANTES dos triggers do indicador
  iniciarCoreografiaSecoes();
  iniciarVideosGaleria();
  iniciarNarrativaCorrida();
  iniciarCronometroPlacar();
  iniciarGaleria();
  iniciarContato();
  iniciarAnalytics();
  iniciarAcabamentoUX(lenis);
});
