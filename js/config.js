// Configuración general y constantes de PictoSecuencias Web (Kallpa Play AI)

export const ESTADOS = Object.freeze({
  PORTADA: "estado_portada",
  BIENVENIDA: "estado_bienvenida",
  TUTORIAL: "estado_tutorial",
  SELECCION_TEMATICA: "estado_seleccion_tematica",
  JUEGO: "estado_juego",
  VICTORIA: "estado_victoria",
  COMPLETADO_FINAL: "estado_completado_final",
  FINALIZADO_PARCIAL: "estado_finalizado_parcial",
});

export const CLAVES_TEMATICAS = ["granja", "rutinas", "aseo"];

// Constantes del MDP (fieles a ia_models/entorno_simulacion.py)
export const TOTAL_CASILLAS = 3;
export const LIMITE_FALLOS_DISCRETOS = 3;
export const TOTAL_ACCIONES = 4;

export const ACCION_ESPERAR = 0;
export const ACCION_PISTA_NIVEL_1 = 1;
export const ACCION_PISTA_NIVEL_2 = 2;
export const ACCION_PISTA_NIVEL_3 = 3;

// Temporizadores de accesibilidad y tutoría adaptativa
export const SEGUNDOS_ESPERA_AYUDA = 10.0;
export const SEGUNDOS_UMBRAL_INACTIVIDAD = 25.0;

// Distancia mínima en píxeles para considerar un arrastre intencional
export const DISTANCIA_MINIMA_ARRASTRE = 12;

// Rutas de recursos
export const RUTA_MODELO_Q = "./data/modelo_q_entrenado.json";

export function rutaPictograma(nombreArchivo) {
  if (!nombreArchivo) return "";
  return `./assets/pictogramas/${encodeURIComponent(nombreArchivo.trim())}`;
}

export function rutaAudio(subcarpeta, nombreArchivo) {
  if (!nombreArchivo) return "";
  return `./assets/audio/${encodeURIComponent(subcarpeta)}/${encodeURIComponent(nombreArchivo.trim())}`;
}
