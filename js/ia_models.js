// Modelos de razonamiento adaptativo (port fiel de ia_models/agente_qlearning.py y baseline_heuristico.py)

import {
  ACCION_ESPERAR,
  ACCION_PISTA_NIVEL_2,
  TOTAL_ACCIONES,
  TOTAL_CASILLAS,
  RUTA_MODELO_Q,
} from "./config.js";

const PESO_DISTANCIA_CASILLAS = 10.0;
const PESO_PENALIZACION_FALLOS = 3.5;
const PESO_PENALIZACION_INACTIVIDAD = 5.0;

/**
 * Agente principal de razonamiento adaptativo mediante Aprendizaje por Refuerzo (Q-Learning).
 * Carga la política preentrenada desde data/modelo_q_entrenado.json.
 */
export class AgenteQLearning {
  constructor() {
    this.nombre = "Agente Adaptativo (Q-Learning Tabular)";
    this.tablaQ = {};
    this.cargado = false;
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
        this.tablaQ = tablaNormalizada;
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
