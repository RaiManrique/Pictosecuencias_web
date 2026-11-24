// Gestor de audio web con caché en memoria y compatibilidad con políticas de autoplay en móvil

import { rutaAudio } from "./config.js";

export class GestorAudio {
  constructor() {
    this.cacheSonidos = new Map();
    this.audioActual = null;
    this.silenciado = false;
    this.onEstadoAudio = null;
  }

  establecerSilencio(silenciar) {
    this.silenciado = Boolean(silenciar);
    if (this.silenciado) {
      this.detener();
    }
  }

  alternarSilencio() {
    this.establecerSilencio(!this.silenciado);
    return this.silenciado;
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

    audio.onended = () => {
      if (this.audioActual === audio) {
        this.audioActual = null;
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
          // Navegadores móviles bloquean autoplay hasta la primera interacción del usuario
          this._notificarEstado(false);
          return false;
        });
    }

    this._notificarEstado(true);
    return Promise.resolve(true);
  }

  detener() {
    if (this.audioActual) {
      try {
        this.audioActual.pause();
        this.audioActual.currentTime = 0;
      } catch (_) {
        // Ignorar errores de pausa si no había cargado aún
      }
      this.audioActual = null;
    }
    this._notificarEstado(false);
  }

  _notificarEstado(reproduciendo) {
    if (typeof this.onEstadoAudio === "function") {
      this.onEstadoAudio(reproduciendo);
    }
  }
}
