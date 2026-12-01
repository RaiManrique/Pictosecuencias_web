// Motor de animaciones visuales:
// 1. Confeti y fuegos artificiales en Canvas 60 FPS para celebraciones.
// 2. Animación paso a paso del tutorial interactivo del juego.

import { rutaPictograma } from "./config.js";

const COLORES_CONFETI = [
  "#60a5fa",
  "#4ade80",
  "#fbbf24",
  "#fb923c",
  "#a78bfa",
  "#38bdf8",
];

/**
 * Motor Canvas de partículas (confeti + fuegos artificiales) para celebraciones.
 */
export class MotorCelebracion {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.particulas = [];
    this.rafId = null;
    this.intervaloFuegos = null;
    this.modoContinuo = false;

    this._redimensionar = this._redimensionar.bind(this);
    this._bucle = this._bucle.bind(this);
    window.addEventListener("resize", this._redimensionar);
    this._redimensionar();
  }

  _redimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.ancho = window.innerWidth;
    this.alto = window.innerHeight;
    this.canvas.width = Math.floor(this.ancho * dpr);
    this.canvas.height = Math.floor(this.alto * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  lanzarConfetiBreve() {
    this.detener();
    this.modoContinuo = false;
    this._crearRafagaConfeti(this.ancho * 0.2, this.alto * 0.35, 32);
    this._crearRafagaConfeti(this.ancho * 0.5, this.alto * 0.25, 36);
    this._crearRafagaConfeti(this.ancho * 0.8, this.alto * 0.35, 32);
    this._crearFuegoArtificial(this.ancho * 0.28, this.alto * 0.24, 24);
    this._crearFuegoArtificial(this.ancho * 0.72, this.alto * 0.24, 24);
    this._iniciarBucle();

    window.setTimeout(() => {
      if (this.modoContinuo) return;
      this._crearLluviaConfeti(26);
      this._iniciarBucle();
    }, 450);
  }

  iniciarFestejoFinal() {
    this.detener();
    this.modoContinuo = true;

    // Estallido inicial suave (baja sobrecarga sensorial para Kallpa)
    this._crearRafagaConfeti(this.ancho * 0.25, this.alto * 0.3, 24);
    this._crearRafagaConfeti(this.ancho * 0.75, this.alto * 0.3, 24);

    this.intervaloFuegos = window.setInterval(() => {
      if (!this.modoContinuo) return;
      this._crearLluviaConfeti(10);
    }, 1150);

    this._iniciarBucle();
  }

  detener() {
    this.modoContinuo = false;
    if (this.intervaloFuegos) {
      clearInterval(this.intervaloFuegos);
      this.intervaloFuegos = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.particulas = [];
    this.ctx.clearRect(0, 0, this.ancho, this.alto);
  }

  _crearRafagaConfeti(origenX, origenY, cantidad) {
    for (let i = 0; i < cantidad; i++) {
      const angulo = Math.random() * Math.PI * 2;
      const velocidad = 2.8 + Math.random() * 7.2;
      this.particulas.push({
        tipo: "confeti",
        x: origenX,
        y: origenY,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad - 3.5,
        gravedad: 0.14,
        ancho: 7 + Math.random() * 6,
        alto: 5 + Math.random() * 5,
        rotacion: Math.random() * Math.PI * 2,
        velRot: (Math.random() - 0.5) * 0.25,
        color: COLORES_CONFETI[i % COLORES_CONFETI.length],
        vida: 1.0,
        decaer: 0.008 + Math.random() * 0.006,
      });
    }
  }

  _crearLluviaConfeti(cantidad) {
    for (let i = 0; i < cantidad; i++) {
      this.particulas.push({
        tipo: "confeti",
        x: Math.random() * this.ancho,
        y: -15,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 2.0 + Math.random() * 3.0,
        gravedad: 0.04,
        ancho: 8 + Math.random() * 5,
        alto: 5 + Math.random() * 4,
        rotacion: Math.random() * Math.PI * 2,
        velRot: (Math.random() - 0.5) * 0.2,
        color: COLORES_CONFETI[Math.floor(Math.random() * COLORES_CONFETI.length)],
        vida: 1.0,
        decaer: 0.0055,
      });
    }
  }

  _crearFuegoArtificial(origenX, origenY, cantidad) {
    const colorBase = COLORES_CONFETI[Math.floor(Math.random() * COLORES_CONFETI.length)];
    for (let i = 0; i < cantidad; i++) {
      const angulo = (Math.PI * 2 * i) / cantidad + (Math.random() - 0.5) * 0.12;
      const velocidad = 2.2 + Math.random() * 5.2;
      this.particulas.push({
        tipo: "estrella",
        x: origenX,
        y: origenY,
        vx: Math.cos(angulo) * velocidad,
        vy: Math.sin(angulo) * velocidad,
        gravedad: 0.07,
        radio: 2.6 + Math.random() * 2.6,
        color: i % 3 === 0 ? "#facc15" : colorBase,
        vida: 1.0,
        decaer: 0.015 + Math.random() * 0.008,
      });
    }
  }

  _iniciarBucle() {
    if (!this.rafId) {
      this.rafId = requestAnimationFrame(this._bucle);
    }
  }

  _bucle() {
    this.ctx.clearRect(0, 0, this.ancho, this.alto);

    for (let i = this.particulas.length - 1; i >= 0; i--) {
      const p = this.particulas[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravedad;
      p.vx *= 0.99;
      p.vida -= p.decaer;

      if (p.vida <= 0 || p.y > this.alto + 40) {
        this.particulas.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, Math.min(1, p.vida));
      this.ctx.fillStyle = p.color;

      if (p.tipo === "confeti") {
        p.rotacion += p.velRot;
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rotacion);
        this.ctx.fillRect(-p.ancho / 2, -p.alto / 2, p.ancho, p.alto);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    if (this.particulas.length > 0 || this.modoContinuo) {
      this.rafId = requestAnimationFrame(this._bucle);
    } else {
      this.rafId = null;
    }
  }
}

/**
 * Controlador de la animación tutorial paso a paso (3 pasos demostrativos).
 */
export class ControladorTutorialAnimado {
  constructor(audioMotor) {
    this.audioMotor = audioMotor;
    this.timers = [];
    this.pasoActual = 0;
    this.tokenPaso = 0;
    this.activo = false;

    this.escenario = document.getElementById("escenario-tutorial");
    this.cursor = document.getElementById("tut-cursor");
    this.fantasma = document.getElementById("tut-fantasma");
    this.fantasmaImg = document.getElementById("tut-fantasma-img");
    this.fantasmaTxt = document.getElementById("tut-fantasma-txt");
    this.ondas = document.getElementById("tut-ondas");
    this.burbuja = document.getElementById("tut-burbuja");
    this.pistaDemo = document.getElementById("tut-pista-demo");
    this.btnAyuda = document.getElementById("tut-btn-ayuda");
    this.oracionPreview = document.getElementById("tut-oracion-preview");

    this.slots = [
      document.getElementById("tut-slot-0"),
      document.getElementById("tut-slot-1"),
      document.getElementById("tut-slot-2"),
    ];
    this.cards = {
      pasto: document.getElementById("tut-card-pasto"),
      caballo: document.getElementById("tut-card-caballo"),
      come: document.getElementById("tut-card-come"),
    };

    this.badgePaso = document.getElementById("tut-badge-paso");
    this.tituloPaso = document.getElementById("tut-titulo-paso");
    this.descPaso = document.getElementById("tut-desc-paso");
    this.barraRelleno = document.getElementById("tut-barra-relleno");
    this.pills = Array.from(document.querySelectorAll(".paso-pill"));

    this.pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const paso = Number(pill.dataset.paso || 0);
        this.irAPaso(paso);
      });
    });
  }

  iniciar() {
    this.detener();
    this.activo = true;
    this.irAPaso(0);
  }

  detener() {
    this.activo = false;
    this.tokenPaso += 1;
    this._limpiarTimers();
    this.audioMotor?.detener();
    this._reiniciarEscena();
  }

  irAPaso(indicePaso) {
    this.tokenPaso += 1;
    this._limpiarTimers();
    this._reiniciarEscena();
    this.pasoActual = indicePaso;

    this.pills.forEach((p, idx) => {
      p.classList.toggle("activo", idx === indicePaso);
    });
    this.barraRelleno.style.width = `${((indicePaso + 1) / 3) * 100}%`;

    if (indicePaso === 0) {
      this._ejecutarPaso1Escuchar();
    } else if (indicePaso === 1) {
      this._ejecutarPaso2Arrastrar();
    } else {
      this._ejecutarPaso3Ayuda();
    }
  }

  _programar(fn, ms) {
    const id = window.setTimeout(() => {
      if (this.activo) fn();
    }, ms);
    this.timers.push(id);
  }

  _limpiarTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  _esperarMs(ms) {
    return new Promise((resolver) => {
      this._programar(resolver, ms);
    });
  }

  _esPasoVigente(token) {
    return this.activo && token === this.tokenPaso;
  }

  _reiniciarEscena() {
    this.cursor.classList.remove("visible", "presionado");
    this.fantasma.style.opacity = "0";
    this.fantasma.style.transition = "none";
    this.ondas.classList.remove("activo");
    this.burbuja.classList.remove("visible");
    this.pistaDemo.classList.remove("visible");
    this.btnAyuda.classList.remove("pulsando");
    this.oracionPreview.classList.remove("completada");
    this.oracionPreview.innerHTML = 'Arma la oración: <strong>"El caballo come pasto"</strong>';

    this.slots.forEach((slot) => {
      slot.classList.remove("activa", "objetivo-hover", "completada");
      slot.querySelector(".tut-contenido-colocado").innerHTML = "";
    });
    Object.values(this.cards).forEach((card) => {
      card.classList.remove("resaltada", "usada");
    });
  }

  _centroRelativo(elemento) {
    const rectEsc = this.escenario.getBoundingClientRect();
    const rectEl = elemento.getBoundingClientRect();
    return {
      x: rectEl.left - rectEsc.left + rectEl.width / 2,
      y: rectEl.top - rectEsc.top + rectEl.height / 2,
    };
  }

  _moverCursorA(elemento) {
    const pos = this._centroRelativo(elemento);
    this.cursor.style.left = `${pos.x}px`;
    this.cursor.style.top = `${pos.y}px`;
    this.cursor.classList.add("visible");
  }

  _colocarEnSlotDemo(indiceSlot, archivo, etiqueta) {
    const slot = this.slots[indiceSlot];
    const cont = slot.querySelector(".tut-contenido-colocado");
    cont.innerHTML = `<img src="${rutaPictograma(archivo)}" alt="${etiqueta}" /><span>${etiqueta}</span>`;
    slot.classList.remove("activa", "objetivo-hover");
    slot.classList.add("completada");
  }

  async _ejecutarPaso1Escuchar() {
    const token = this.tokenPaso;
    this.badgePaso.textContent = "PASO 1 DE 3";
    this.tituloPaso.textContent = "Toca una tarjeta para escuchar su pronunciación";
    this.descPaso.textContent =
      "Al tocar cualquier pictograma de la bandeja inferior, escucharás su nombre en voz alta para reconocerlo fácilmente.";

    this.slots[0].classList.add("activa");

    const audioOk = await this.audioMotor.reproducirHastaFinalizar("ui", "1_tocar_pictograma.mp3");
    if (!this._esPasoVigente(token)) return;
    if (!audioOk) await this._esperarMs(1200);
    if (!this._esPasoVigente(token)) return;

    this._moverCursorA(this.cards.caballo);
    await this._esperarMs(650);
    if (!this._esPasoVigente(token)) return;

    this.cursor.classList.add("presionado");
    this.cards.caballo.classList.add("resaltada");
    this.ondas.classList.add("activo");
    this.burbuja.classList.add("visible");

    const picOk = await this.audioMotor.reproducirHastaFinalizar("pictogramas", "pic_caballo.mp3");
    if (!this._esPasoVigente(token)) return;
    this.cursor.classList.remove("presionado");
    if (!picOk) await this._esperarMs(1000);

    await this._esperarMs(700);
    if (!this._esPasoVigente(token)) return;
    this.irAPaso(1);
  }

  async _ejecutarPaso2Arrastrar() {
    const token = this.tokenPaso;
    this.badgePaso.textContent = "PASO 2 DE 3";
    this.tituloPaso.textContent = "Arrastra cada tarjeta a su casilla en orden (1 → 2 → 3)";
    this.descPaso.textContent =
      "Primero coloca el SUJETO (¿Quién?), luego la ACCIÓN (¿Qué hace?) y por último el COMPLEMENTO (¿Qué?).";

    const promesaAudio = this.audioMotor.reproducirHastaFinalizar("ui", "2_arrastra_pictograma.mp3");

    const secuencia = [
      { card: this.cards.caballo, slotIdx: 0, archivo: "Caballo.jpg", etiqueta: "CABALLO" },
      { card: this.cards.come, slotIdx: 1, archivo: "Comer.jpg", etiqueta: "COME" },
      { card: this.cards.pasto, slotIdx: 2, archivo: "Pasto.jpg", etiqueta: "PASTO" },
    ];

    const promesaAnimacion = new Promise((resolver) => {
      let tiempo = 200;
      secuencia.forEach((item) => {
        const tInicio = tiempo;

        this._programar(() => {
          this.slots[item.slotIdx].classList.add("activa");
          this._moverCursorA(item.card);
        }, tInicio);

        this._programar(() => {
          const origen = this._centroRelativo(item.card);
          const destino = this._centroRelativo(this.slots[item.slotIdx]);

          this.cursor.classList.add("presionado");
          item.card.classList.add("usada");
          this.fantasmaImg.src = rutaPictograma(item.archivo);
          this.fantasmaTxt.textContent = item.etiqueta;
          this.fantasma.style.transition = "none";
          this.fantasma.style.left = `${origen.x}px`;
          this.fantasma.style.top = `${origen.y}px`;
          this.fantasma.style.opacity = "1";

          // Forzar reflow para que la transición de arrastre sea suave
          void this.fantasma.offsetWidth;
          this.fantasma.style.transition =
            "left 0.65s cubic-bezier(0.35, 0.05, 0.2, 1), top 0.65s cubic-bezier(0.35, 0.05, 0.2, 1)";
          this.fantasma.style.left = `${destino.x}px`;
          this.fantasma.style.top = `${destino.y}px`;
          this._moverCursorA(this.slots[item.slotIdx]);
          this.slots[item.slotIdx].classList.add("objetivo-hover");
        }, tInicio + 650);

        this._programar(() => {
          this.cursor.classList.remove("presionado");
          this.fantasma.style.opacity = "0";
          this._colocarEnSlotDemo(item.slotIdx, item.archivo, item.etiqueta);
        }, tInicio + 1350);

        tiempo += 1650;
      });

      this._programar(() => {
        this.oracionPreview.classList.add("completada");
        this.oracionPreview.innerHTML = '¡Oración completada! <strong>"El caballo come pasto"</strong>';
        resolver();
      }, tiempo + 100);
    });

    await Promise.all([promesaAudio, promesaAnimacion]);
    if (!this._esPasoVigente(token)) return;

    await this._esperarMs(1500);
    if (!this._esPasoVigente(token)) return;
    this.irAPaso(2);
  }

  async _ejecutarPaso3Ayuda() {
    const token = this.tokenPaso;
    this.badgePaso.textContent = "PASO 3 DE 3";
    this.tituloPaso.textContent = "Si necesitas apoyo, el Tutor IA te ayudará";
    this.descPaso.textContent =
      "Pulsa el botón naranja AYUDA en cualquier momento. El tutor te dará pistas verbales, visuales o reducirá distractores sin penalizaciones.";

    const promesaAudio = this.audioMotor.reproducirHastaFinalizar("ui", "3_pide_ayuda.mp3");
    this.slots[0].classList.add("activa");
    this.btnAyuda.classList.add("pulsando");

    const promesaAnimacion = new Promise((resolver) => {
      this._programar(() => {
        this._moverCursorA(this.btnAyuda);
      }, 350);

      this._programar(() => {
        this.cursor.classList.add("presionado");
      }, 1050);

      this._programar(() => {
        this.cursor.classList.remove("presionado");
        this.pistaDemo.classList.add("visible");
        resolver();
      }, 1350);
    });

    await Promise.all([promesaAudio, promesaAnimacion]);
    if (!this._esPasoVigente(token)) return;

    // Repetir el ciclo automáticamente para que el usuario pueda verlo las veces que quiera
    await this._esperarMs(2200);
    if (!this._esPasoVigente(token)) return;
    this.irAPaso(0);
  }
}
