// Modelos de razonamiento adaptativo (Q-Learning con aprendizaje adaptativo local + Baseline Heurístico)

import {
  ACCION_ESPERAR,
  ACCION_PISTA_NIVEL_2,
  ACCION_PISTA_NIVEL_3,
  TOTAL_ACCIONES,
  TOTAL_CASILLAS,
  RUTA_MODELO_Q,
} from "./config.js";

const PESO_DISTANCIA_CASILLAS = 10.0;
const PESO_PENALIZACION_FALLOS = 3.5;
const PESO_PENALIZACION_INACTIVIDAD = 5.0;

// Recompensas del MDP (fieles a ia_models/entorno_simulacion.py)
const RECOMPENSA_ACIERTO_AUTONOMO = 15.0;
const RECOMPENSA_ACIERTO_ASISTIDO = 8.0;
const PENALIZACION_SOBREASISTENCIA = -3.0;
const PENALIZACION_SUBASISTENCIA = -10.0;
const PENALIZACION_PASO_FALLIDO = -1.0;

// Hiperparámetros conservadores para adaptación online segura en navegador
const ALFA_ONLINE = 0.08;
const GAMMA_DESCUENTO = 0.95;
const STORAGE_Q_LOCAL_KEY = "pictosecuencias_q_local_v1";

function clonarTablaQ(tabla) {
  const copia = {};
  for (const [clave, acciones] of Object.entries(tabla || {})) {
    copia[clave] = { ...acciones };
  }
  return copia;
}

/**
 * Agente principal de razonamiento adaptativo mediante Aprendizaje por Refuerzo (Q-Learning).
 * Carga la política preentrenada desde data/modelo_q_entrenado.json y la adapta localmente
 * en localStorage según las interacciones reales del jugador.
 */
export class AgenteQLearning {
  constructor() {
    this.nombre = "Agente Adaptativo (Q-Learning Tabular)";
    this.tablaQBase = {};
    this.tablaQ = {};
    this.cargado = false;
    this.actualizacionesLocales = 0;
  }

  serializarEstado(estado) {
    return `${estado[0]}_${estado[1]}_${estado[2]}_${estado[3]}`;
  }

  obtenerValoresQ(estado) {
    const clave = this.serializarEstado(estado);
    if (!this.tablaQ[clave]) {
      this.tablaQ[clave] = {};
      for (let a = 0; a < TOTAL_ACCIONES; a++) {
        this.tablaQ[clave][a] = 0.0;
      }
    }
    return this.tablaQ[clave];
  }

  seleccionarAccion(estado) {
    const valoresQ = this.obtenerValoresQ(estado);
    let maxValor = -Infinity;
    for (let a = 0; a < TOTAL_ACCIONES; a++) {
      const v = valoresQ[a] ?? 0.0;
      if (v > maxValor) maxValor = v;
    }
    const mejoresAcciones = [];
    for (let a = 0; a < TOTAL_ACCIONES; a++) {
      const v = valoresQ[a] ?? 0.0;
      if (v === maxValor) mejoresAcciones.push(a);
    }
    const idx = Math.floor(Math.random() * mejoresAcciones.length);
    return mejoresAcciones[idx];
  }

  calcularRecompensa(estadoAnterior, accion, acierto) {
    const [, fallos, nivelPistaActual, inactividad] = estadoAnterior;

    if (accion === ACCION_ESPERAR && (fallos >= 2 || inactividad === 1)) {
      return PENALIZACION_SUBASISTENCIA;
    }
    if (
      (accion === ACCION_PISTA_NIVEL_2 || accion === ACCION_PISTA_NIVEL_3) &&
      fallos === 0 &&
      inactividad === 0
    ) {
      return PENALIZACION_SOBREASISTENCIA;
    }
    if (accion > ACCION_ESPERAR && accion === nivelPistaActual && fallos > 0) {
      return PENALIZACION_SOBREASISTENCIA;
    }
    if (acierto) {
      if (accion === ACCION_ESPERAR && fallos === 0) {
        return RECOMPENSA_ACIERTO_AUTONOMO;
      }
      return RECOMPENSA_ACIERTO_ASISTIDO;
    }
    return PENALIZACION_PASO_FALLIDO;
  }

  /**
   * Actualización online de Bellman (Aprendizaje Adaptativo Local):
   * Q(s, a) <- Q(s, a) + alfa * [ R + gamma * max_a' Q(s', a') - Q(s, a) ]
   */
  actualizarOnline(estadoAnterior, accion, acierto, estadoSiguiente, terminado) {
    const clave = this.serializarEstado(estadoAnterior);
    const valores = this.obtenerValoresQ(estadoAnterior);
    const qActual = valores[accion] ?? 0.0;
    const recompensa = this.calcularRecompensa(estadoAnterior, accion, acierto);

    let objetivo = recompensa;
    if (!terminado && estadoSiguiente) {
      const qSig = this.obtenerValoresQ(estadoSiguiente);
      const maxQSig = Math.max(...Object.values(qSig));
      objetivo = recompensa + GAMMA_DESCUENTO * maxQSig;
    }

    const nuevoQ = qActual + ALFA_ONLINE * (objetivo - qActual);
    this.tablaQ[clave][accion] = Number(nuevoQ.toFixed(6));
    this.actualizacionesLocales += 1;
    this._guardarAdaptacionLocal();
    return { recompensa, nuevoQ };
  }

  _guardarAdaptacionLocal() {
    try {
      const payload = {
        actualizacionesLocales: this.actualizacionesLocales,
        tablaQ: this.tablaQ,
      };
      window.localStorage.setItem(STORAGE_Q_LOCAL_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignorar si localStorage no está disponible o lleno
    }
  }

  _cargarAdaptacionLocal() {
    try {
      const texto = window.localStorage.getItem(STORAGE_Q_LOCAL_KEY);
      if (!texto) return;
      const datos = JSON.parse(texto);
      if (datos && datos.tablaQ && typeof datos.tablaQ === "object") {
        for (const [clave, acciones] of Object.entries(datos.tablaQ)) {
          if (!this.tablaQ[clave]) this.tablaQ[clave] = {};
          for (const [acc, val] of Object.entries(acciones)) {
            this.tablaQ[clave][Number(acc)] = Number(val);
          }
        }
        this.actualizacionesLocales = Number(datos.actualizacionesLocales) || 0;
      }
    } catch (_) {
      // Si el almacenamiento estuviera corrupto, continuar con el modelo base
    }
  }

  reiniciarAprendizajeLocal() {
    try {
      window.localStorage.removeItem(STORAGE_Q_LOCAL_KEY);
    } catch (_) {
      // Ignorar
    }
    this.tablaQ = clonarTablaQ(this.tablaQBase);
    this.actualizacionesLocales = 0;
  }

  obtenerResumenAprendizaje() {
    return {
      actualizacionesLocales: this.actualizacionesLocales,
      estadosAprendidos: Object.keys(this.tablaQ).length,
    };
  }

  async cargarModelo(ruta = RUTA_MODELO_Q) {
    try {
      const respuesta = await fetch(ruta);
      if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status}`);
      }
      const datos = await respuesta.json();
      if (datos && datos.tabla_q) {
        const tablaNormalizada = {};
        for (const [clave, acciones] of Object.entries(datos.tabla_q)) {
          tablaNormalizada[clave] = {};
          for (const [acc, val] of Object.entries(acciones)) {
            tablaNormalizada[clave][Number(acc)] = Number(val);
          }
        }
        this.tablaQBase = clonarTablaQ(tablaNormalizada);
        this.tablaQ = clonarTablaQ(tablaNormalizada);
        this._cargarAdaptacionLocal();
        this.cargado = true;
      }
    } catch (error) {
      console.warn("No se pudo cargar modelo_q_entrenado.json:", error);
    }
  }
}

/**
 * Modelo Baseline de razonamiento mediante reglas heurísticas estáticas.
 */
export class BaselineHeuristico {
  constructor() {
    this.nombre = "Baseline Heurístico (Reglas Estáticas)";
  }

  calcularHeuristica(estado) {
    const [casillaActiva, intentosFallidos, , nivelInactividad] = estado;
    const distanciaCasillas = Math.max(0, TOTAL_CASILLAS - casillaActiva);
    return (
      distanciaCasillas * PESO_DISTANCIA_CASILLAS +
      intentosFallidos * PESO_PENALIZACION_FALLOS +
      nivelInactividad * PESO_PENALIZACION_INACTIVIDAD
    );
  }

  seleccionarAccion(estado) {
    const [, intentosFallidos, , nivelInactividad] = estado;
    if (intentosFallidos > 0 || nivelInactividad === 1) {
      return ACCION_PISTA_NIVEL_2;
    }
    return ACCION_ESPERAR;
  }
}
