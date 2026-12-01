// Gestor de audio web con caché en memoria, música de fondo atenuada (ducking)
// y efectos de sonido suaves generados por Web Audio API para Kallpa.

import { rutaAudio } from "./config.js";

const VOLUMEN_FONDO_NORMAL = 0.24;
const VOLUMEN_FONDO_VOZ = 0.085;

export class GestorAudio {
  constructor() {
    this.cacheSonidos = new Map();
    this.audioActual = null;
    this.musicaFondo = null;
    this.musicaIniciada = false;
    this.silenciado = false;
    this.onEstadoAudio = null;
    this.ctxFx = null;
    this.timerVozRetardada = null;
    this._cancelarEsperaFin = null;
  }

  _obtenerContextoFx() {
    if (this.silenciado) return null;
    if (!this.ctxFx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctxFx = new AudioCtx();
      }
    }
    if (this.ctxFx && this.ctxFx.state === "suspended") {
      this.ctxFx.resume().catch(() => {});
    }
    return this.ctxFx;
  }

  establecerSilencio(silenciar) {
    this.silenciado = Boolean(silenciar);
    if (this.silenciado) {
      this.detener();
      if (this.musicaFondo) {
        this.musicaFondo.pause();
      }
    } else if (this.musicaIniciada && this.musicaFondo) {
      this._ajustarVolumenFondo(false);
      this.musicaFondo.play().catch(() => {});
    }
  }

  alternarSilencio() {
    this.establecerSilencio(!this.silenciado);
    return this.silenciado;
  }

  iniciarMusicaFondo(nombreArchivo) {
    if (!nombreArchivo) return;
    if (!this.musicaFondo) {
      this.musicaFondo = new Audio(rutaAudio("fondo", nombreArchivo));
      this.musicaFondo.loop = true;
      this.musicaFondo.preload = "auto";
      this.musicaFondo.volume = VOLUMEN_FONDO_NORMAL;
    }
    this.musicaIniciada = true;
    if (this.silenciado) return;

    this._ajustarVolumenFondo(Boolean(this.audioActual));
    this.musicaFondo.play().catch(() => {});
  }

  _ajustarVolumenFondo(vozActiva) {
    if (!this.musicaFondo) return;
    this.musicaFondo.volume = vozActiva ? VOLUMEN_FONDO_VOZ : VOLUMEN_FONDO_NORMAL;
  }

  reproducir(subcarpeta, nombreArchivo) {
    if (!nombreArchivo || this.silenciado) {
      return Promise.resolve(false);
    }

    const clave = `${subcarpeta}/${nombreArchivo}`;
    let audio = this.cacheSonidos.get(clave);
    if (!audio) {
      audio = new Audio(rutaAudio(subcarpeta, nombreArchivo));
      audio.preload = "auto";
      this.cacheSonidos.set(clave, audio);
    }

    this.detener();
    audio.currentTime = 0;
    this.audioActual = audio;
    this._ajustarVolumenFondo(true);

    audio.onended = () => {
      if (this.audioActual === audio) {
        this.audioActual = null;
        this._ajustarVolumenFondo(false);
        this._notificarEstado(false);
      }
    };

    const promesa = audio.play();
    if (promesa && typeof promesa.then === "function") {
      return promesa
        .then(() => {
          this._notificarEstado(true);
          return true;
        })
        .catch(() => {
          this._ajustarVolumenFondo(false);
          this._notificarEstado(false);
          return false;
        });
    }

    this._notificarEstado(true);
    return Promise.resolve(true);
  }

  /** Reproduce un audio y resuelve cuando finaliza, falla o está silenciado. */
  reproducirHastaFinalizar(subcarpeta, nombreArchivo) {
    if (!nombreArchivo || this.silenciado) {
      return Promise.resolve(false);
    }

    return new Promise((resolver) => {
      let resuelto = false;
      const finalizar = (exito) => {
        if (resuelto) return;
        resuelto = true;
        this._cancelarEsperaFin = null;
        resolver(exito);
      };

      this.reproducir(subcarpeta, nombreArchivo).then((iniciado) => {
        if (!iniciado || !this.audioActual) {
          finalizar(false);
          return;
        }

        const audio = this.audioActual;
        const limpiarListeners = () => {
          audio.removeEventListener("ended", onTermino);
          audio.removeEventListener("error", onError);
        };
        const onTermino = () => {
          limpiarListeners();
          finalizar(true);
        };
        const onError = () => {
          limpiarListeners();
          finalizar(false);
        };

        this._cancelarEsperaFin = () => {
          limpiarListeners();
          finalizar(false);
        };

        audio.addEventListener("ended", onTermino, { once: true });
        audio.addEventListener("error", onError, { once: true });
      });
    });
  }

  reproducirDespuesDe(subcarpeta, nombreArchivo, retardoMs = 650) {
    if (this.timerVozRetardada) {
      clearTimeout(this.timerVozRetardada);
      this.timerVozRetardada = null;
    }
    this.timerVozRetardada = window.setTimeout(() => {
      this.timerVozRetardada = null;
      this.reproducir(subcarpeta, nombreArchivo);
    }, retardoMs);
  }

  detener() {
    if (this._cancelarEsperaFin) {
      this._cancelarEsperaFin();
      this._cancelarEsperaFin = null;
    }
    if (this.timerVozRetardada) {
      clearTimeout(this.timerVozRetardada);
      this.timerVozRetardada = null;
    }
    if (this.audioActual) {
      try {
        this.audioActual.pause();
        this.audioActual.currentTime = 0;
      } catch (_) {
        // Ignorar errores de pausa si no había cargado aún
      }
      this.audioActual = null;
    }
    this._ajustarVolumenFondo(false);
    this._notificarEstado(false);
  }

  // =========================================================================
  // Efectos de sonido suaves (Web Audio API, sin archivos externos)
  // =========================================================================
  _tocarNota(ctx, frecuencia, inicioSeg, duracionSeg, volumen = 0.12, tipo = "sine") {
    const osc = ctx.createOscillator();
    const ganancia = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, inicioSeg);

    ganancia.gain.setValueAtTime(0.0001, inicioSeg);
    ganancia.gain.exponentialRampToValueAtTime(volumen, inicioSeg + 0.02);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, inicioSeg + duracionSeg);

    osc.connect(ganancia);
    ganancia.connect(ctx.destination);
    osc.start(inicioSeg);
    osc.stop(inicioSeg + duracionSeg + 0.02);
  }

  /**
   * Campanita ascendente alegre al colocar una cartilla correcta.
   */
  reproducirAcierto() {
    const ctx = this._obtenerContextoFx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this._tocarNota(ctx, 523.25, t, 0.15, 0.24, "triangle"); // C5
    this._tocarNota(ctx, 659.25, t + 0.08, 0.18, 0.25, "triangle"); // E5
    this._tocarNota(ctx, 783.99, t + 0.16, 0.26, 0.26, "sine"); // G5
  }

  /**
   * Tono corto y amable al equivocarse de cartilla (sin estridencias).
   */
  reproducirError() {
    const ctx = this._obtenerContextoFx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this._tocarNota(ctx, 329.63, t, 0.17, 0.21, "sine"); // E4
    this._tocarNota(ctx, 261.63, t + 0.12, 0.24, 0.22, "sine"); // C4
  }

  /**
   * Fanfarria alegre y cálida al completar un nivel o finalizar el juego.
   */
  reproducirFanfarria() {
    const ctx = this._obtenerContextoFx();
    if (!ctx) return;
    const t = ctx.currentTime;
    this._tocarNota(ctx, 523.25, t, 0.14, 0.24, "triangle"); // C5
    this._tocarNota(ctx, 659.25, t + 0.11, 0.14, 0.25, "triangle"); // E5
    this._tocarNota(ctx, 783.99, t + 0.22, 0.16, 0.26, "triangle"); // G5
    this._tocarNota(ctx, 1046.5, t + 0.34, 0.52, 0.28, "sine"); // C6
    this._tocarNota(ctx, 783.99, t + 0.34, 0.52, 0.16, "sine"); // Armonía G5
    this._tocarNota(ctx, 659.25, t + 0.34, 0.52, 0.12, "sine"); // Armonía E5
  }

  _notificarEstado(reproduciendo) {
    if (typeof this.onEstadoAudio === "function") {
      this.onEstadoAudio(reproduciendo);
    }
  }
}
