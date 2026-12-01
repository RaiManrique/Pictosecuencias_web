// Motor unificado de mascotas SVG interactivas (60 FPS, fondo transparente)
// Soporta múltiples mascotas registradas en mascotas_catalogo.js

import { CATALOGO_MASCOTAS, MASCOTA_POR_DEFECTO } from "./mascotas_catalogo.js";

const STORAGE_MASCOTA_KEY = "pictosecuencias_mascota_activa";

export class ControladorMascota {
  constructor() {
    const guardada = this._leerMascotaGuardada();
    this.mascotaId = CATALOGO_MASCOTAS[guardada] ? guardada : MASCOTA_POR_DEFECTO;
    this.estado = "wave";
    this.contenedorActual = null;
    this.svgEl = null;
    this.burbujaEl = null;
    this.timerRetorno = null;
    this.timerCaricia = null;
    this.timerParpadeo = null;
    this.timerBurbuja = null;

    this._escenaEl = document.createElement("div");
    this._escenaEl.className = "mascota-escena-interna";
    this._construirMascota();
    this._enlazarSeguimientoMirada();
    this._programarParpadeo();
  }

  _leerMascotaGuardada() {
    try {
      return window.localStorage.getItem(STORAGE_MASCOTA_KEY);
    } catch (_) {
      return null;
    }
  }

  obtenerListaMascotas() {
    return Object.values(CATALOGO_MASCOTAS);
  }

  obtenerMascotaActiva() {
    return CATALOGO_MASCOTAS[this.mascotaId] || CATALOGO_MASCOTAS[MASCOTA_POR_DEFECTO];
  }

  cambiarMascota(nuevoId) {
    if (!CATALOGO_MASCOTAS[nuevoId] || nuevoId === this.mascotaId) return false;
    this.mascotaId = nuevoId;
    try {
      window.localStorage.setItem(STORAGE_MASCOTA_KEY, nuevoId);
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
    this._construirMascota();
    this.establecerEstado(this.estado);
    return true;
  }

  _construirMascota() {
    const def = this.obtenerMascotaActiva();
    this._escenaEl.innerHTML = `
      <div class="mascota-burbuja oculta-espacio" aria-live="polite"></div>
      ${def.svgMarkup}
    `;
    this.burbujaEl = this._escenaEl.querySelector(".mascota-burbuja");
    this.svgEl = this._escenaEl.querySelector(".mascota-svg-el");

    if (this.svgEl) {
      this.svgEl.addEventListener("click", () => this.acariciar());
    }
    this._aplicarVisualEstado();
  }

  /**
   * Monta la mascota SVG transparente en el slot de la pantalla activa.
   */
  montarEn(elementoSlot) {
    if (!elementoSlot) return;
    if (this.contenedorActual !== elementoSlot) {
      this.contenedorActual = elementoSlot;
      elementoSlot.innerHTML = "";
      elementoSlot.appendChild(this._escenaEl);
    }
  }

  obtenerFrase(categoria) {
    const def = this.obtenerMascotaActiva();
    const lista = def.dialogos?.[categoria];
    if (!lista || lista.length === 0) return "";
    return lista[Math.floor(Math.random() * lista.length)];
  }

  /**
   * Cambia el estado emocional de la mascota y opcionalmente muestra un diálogo breve.
   * Estados compatibles: "idle", "wave", "happy", "thinking", "talking", "sleepy"
   */
  establecerEstado(nuevoEstado, opciones = {}) {
    const {
      frase = null,
      duracionFraseMs = 0,
      temporalMs = 0,
      estadoRetorno = "idle",
      ocultarBurbuja = false,
    } = opciones;

    const def = this.obtenerMascotaActiva();
    const estadoValido = def.estados[nuevoEstado] ? nuevoEstado : "idle";

    if (this.timerRetorno) {
      clearTimeout(this.timerRetorno);
      this.timerRetorno = null;
    }

    this.estado = estadoValido;
    this._aplicarVisualEstado();

    if (ocultarBurbuja) {
      this.ocultarDialogo();
    } else if (typeof frase === "string" && frase.trim()) {
      this.mostrarDialogo(frase, duracionFraseMs);
    }

    if (temporalMs > 0) {
      this.timerRetorno = window.setTimeout(() => {
        this.timerRetorno = null;
        this.establecerEstado(estadoRetorno, { ocultarBurbuja: true });
      }, temporalMs);
    }
  }

  mostrarDialogo(texto, duracionMs = 0) {
    if (!this.burbujaEl) return;
    if (this.timerBurbuja) {
      clearTimeout(this.timerBurbuja);
      this.timerBurbuja = null;
    }

    this.burbujaEl.textContent = texto;
    this.burbujaEl.classList.remove("oculta-espacio");
    // Forzar reflow para transición suave
    void this.burbujaEl.offsetWidth;
    this.burbujaEl.classList.add("visible");

    if (duracionMs > 0) {
      this.timerBurbuja = window.setTimeout(() => {
        this.ocultarDialogo();
      }, duracionMs);
    }
  }

  ocultarDialogo() {
    if (!this.burbujaEl) return;
    if (this.timerBurbuja) {
      clearTimeout(this.timerBurbuja);
      this.timerBurbuja = null;
    }
    this.burbujaEl.classList.remove("visible");
    this.burbujaEl.classList.add("oculta-espacio");
  }

  _buscarElemento(nombre) {
    if (!this.svgEl || !nombre) return null;
    return this.svgEl.querySelector(`.${nombre}, #${nombre}`);
  }

  _aplicarVisualEstado() {
    if (!this.svgEl) return;
    const def = this.obtenerMascotaActiva();
    const cfg = def.estados[this.estado] || def.estados.idle;
    const claseEstado = cfg.claseEstado || this.estado;

    this.svgEl.setAttribute("class", `${def.claseBase} state-${claseEstado}`);
    this._activarExpresion(cfg.eyes, cfg.mouth);

    const pupilLeft = this._buscarElemento("pupil-left");
    const pupilRight = this._buscarElemento("pupil-right");
    if (pupilLeft && pupilRight) {
      if (this.estado === "thinking") {
        pupilLeft.style.transform = "translate(4px, -5px)";
        pupilRight.style.transform = "translate(4px, -5px)";
      } else {
        pupilLeft.style.transform = "translate(0px, 0px)";
        pupilRight.style.transform = "translate(0px, 0px)";
      }
    }
  }

  _activarExpresion(eyesKey, mouthKey) {
    if (!this.svgEl) return;
    const def = this.obtenerMascotaActiva();
    (def.eyesLayers || []).forEach((key) => {
      const el = this._buscarElemento(key);
      if (el) el.classList.toggle("active", key === eyesKey);
    });
    (def.mouthLayers || []).forEach((key) => {
      const el = this._buscarElemento(key);
      if (el) el.classList.toggle("active", key === mouthKey);
    });
  }

  acariciar() {
    if (!this.svgEl) return;
    if (this.timerCaricia) clearTimeout(this.timerCaricia);

    const def = this.obtenerMascotaActiva();
    const cfgFeliz = def.estados.happy || def.estados.idle;

    this.svgEl.classList.remove("is-petted");
    void this.svgEl.offsetWidth;
    this.svgEl.classList.add("is-petted");
    this._activarExpresion(cfgFeliz.eyes, cfgFeliz.mouth);
    this._lanzarCorazones();

    const frase = this.obtenerFrase("caricia");
    if (frase) this.mostrarDialogo(frase, 2200);

    this.timerCaricia = window.setTimeout(() => {
      if (!this.svgEl) return;
      this.svgEl.classList.remove("is-petted");
      const cfg = def.estados[this.estado] || def.estados.idle;
      this._activarExpresion(cfg.eyes, cfg.mouth);
    }, 950);
  }

  _lanzarCorazones() {
    const fxHearts = this._buscarElemento("fx-hearts");
    if (!fxHearts) return;
    const posiciones = [
      { x: 155, y: 155, delay: 0 },
      { x: 345, y: 145, delay: 140 },
    ];
    posiciones.forEach((pos) => {
      window.setTimeout(() => {
        const heart = document.createElementNS("http://www.w3.org/2000/svg", "path");
        heart.setAttribute(
          "d",
          "M0,-6 C-5,-13 -14,-8 -14,-1 C-14,6 -4,12 0,16 C4,12 14,6 14,-1 C14,-8 5,-13 0,-6 Z"
        );
        heart.setAttribute("fill", "#D63F5B");
        heart.setAttribute("stroke", "#4E1E12");
        heart.setAttribute("stroke-width", "2.5");
        heart.setAttribute("transform", `translate(${pos.x}, ${pos.y}) scale(0.8)`);
        heart.style.animation = "foxFloatUpFade 1s ease-out forwards";
        fxHearts.appendChild(heart);
        window.setTimeout(() => heart.remove(), 1050);
      }, pos.delay);
    });
  }

  _programarParpadeo() {
    const delay = 3200 + Math.random() * 2400;
    this.timerParpadeo = window.setTimeout(() => {
      if (this.svgEl) {
        const normalActivo = this._buscarElemento("eyes-normal")?.classList.contains("active");
        if (normalActivo && !this.svgEl.classList.contains("is-petted")) {
          this.svgEl.classList.add("is-blinking");
          window.setTimeout(() => this.svgEl?.classList.remove("is-blinking"), 130);
        }
      }
      this._programarParpadeo();
    }, delay);
  }

  _enlazarSeguimientoMirada() {
    const actualizar = (clientX, clientY) => {
      if (!this.svgEl || this.estado === "thinking" || this.estado === "sleepy" || this.estado === "happy") {
        return;
      }
      const rect = this.svgEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.4;
      const dx = Math.max(-1, Math.min(1, (clientX - cx) / (rect.width * 1.1))) * 6.5;
      const dy = Math.max(-1, Math.min(1, (clientY - cy) / (rect.height * 1.1))) * 6.5;

      const pupilLeft = this._buscarElemento("pupil-left");
      const pupilRight = this._buscarElemento("pupil-right");
      if (pupilLeft && pupilRight) {
        pupilLeft.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        pupilRight.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }
    };

    window.addEventListener("mousemove", (e) => actualizar(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches[0]) actualizar(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
  }
}
