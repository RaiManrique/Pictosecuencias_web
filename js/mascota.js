// Controlador de animaciones por frames de la mascota de PictoSecuencias

const RUTA_FRAMES = "./assets/mascota/frames";

// Secuencias de frames y tiempos (en ms) para cada animación
const ANIMACIONES_MASCOTA = {
  idle: {
    // Mantiene ojos abiertos con un parpadeo natural periódico
    pasos: [
      { archivo: "idle_0.png", duracion: 2400 },
      { archivo: "idle_1.png", duracion: 110 },
      { archivo: "idle_2.png", duracion: 90 },
      { archivo: "idle_3.png", duracion: 90 },
      { archivo: "idle_4.png", duracion: 120 },
      { archivo: "idle_2.png", duracion: 90 },
      { archivo: "idle_1.png", duracion: 110 },
    ],
  },
  saludo: {
    // Saludo continuo y amigable
    pasos: [
      { archivo: "saludo_0.png", duracion: 220 },
      { archivo: "saludo_1.png", duracion: 190 },
      { archivo: "saludo_2.png", duracion: 190 },
      { archivo: "saludo_3.png", duracion: 230 },
      { archivo: "saludo_2.png", duracion: 190 },
      { archivo: "saludo_1.png", duracion: 190 },
    ],
  },
  apoyo: {
    // Expresión de empatía y reflexión para pistas o intentos fallidos
    pasos: [
      { archivo: "apoyo_0.png", duracion: 280 },
      { archivo: "apoyo_1.png", duracion: 360 },
      { archivo: "apoyo_2.png", duracion: 520 },
      { archivo: "apoyo_3.png", duracion: 950 },
      { archivo: "apoyo_2.png", duracion: 480 },
    ],
  },
  celebrar: {
    // Salto de alegría y festejo con estrellas
    pasos: [
      { archivo: "celebrar_0.png", duracion: 160 },
      { archivo: "celebrar_1.png", duracion: 220 },
      { archivo: "celebrar_3.png", duracion: 340 },
      { archivo: "celebrar_2.png", duracion: 200 },
      { archivo: "celebrar_3.png", duracion: 320 },
    ],
  },
};

export class ControladorMascota {
  constructor() {
    this.estado = "saludo";
    this.indicePaso = 0;
    this.timerFrame = null;
    this.timerRetorno = null;
    this.elementosImg = [];
    this.cachePrecarga = new Map();

    this._precargarFrames();
  }

  _precargarFrames() {
    const archivos = new Set();
    Object.values(ANIMACIONES_MASCOTA).forEach((anim) => {
      anim.pasos.forEach((p) => archivos.add(p.archivo));
    });

    archivos.forEach((archivo) => {
      const url = `${RUTA_FRAMES}/${archivo}`;
      const img = new Image();
      img.src = url;
      this.cachePrecarga.set(archivo, url);
    });
  }

  registrarImagenes(listaElementos) {
    this.elementosImg = listaElementos.filter(Boolean);
    this._aplicarFrameActual();
  }

  establecerEstado(nuevoEstado, opciones = {}) {
    const { temporalMs = 0, estadoRetorno = "idle", reiniciar = false } = opciones;
    const estadoValido = ANIMACIONES_MASCOTA[nuevoEstado] ? nuevoEstado : "idle";

    if (this.timerRetorno) {
      clearTimeout(this.timerRetorno);
      this.timerRetorno = null;
    }

    if (this.estado !== estadoValido || reiniciar) {
      this.estado = estadoValido;
      this.indicePaso = 0;
      this._reiniciarBucle();
    } else if (!this.timerFrame) {
      this._reiniciarBucle();
    }

    if (temporalMs > 0) {
      this.timerRetorno = window.setTimeout(() => {
        this.timerRetorno = null;
        this.establecerEstado(estadoRetorno);
      }, temporalMs);
    }
  }

  detener() {
    if (this.timerFrame) {
      clearTimeout(this.timerFrame);
      this.timerFrame = null;
    }
    if (this.timerRetorno) {
      clearTimeout(this.timerRetorno);
      this.timerRetorno = null;
    }
  }

  _reiniciarBucle() {
    if (this.timerFrame) {
      clearTimeout(this.timerFrame);
      this.timerFrame = null;
    }
    this._avanzarYProgramar();
  }

  _avanzarYProgramar() {
    const anim = ANIMACIONES_MASCOTA[this.estado] || ANIMACIONES_MASCOTA.idle;
    const paso = anim.pasos[this.indicePaso % anim.pasos.length];
    this._aplicarFrameActual(paso.archivo);

    this.timerFrame = window.setTimeout(() => {
      this.indicePaso = (this.indicePaso + 1) % anim.pasos.length;
      this._avanzarYProgramar();
    }, paso.duracion);
  }

  _aplicarFrameActual(archivoExplicito = null) {
    const anim = ANIMACIONES_MASCOTA[this.estado] || ANIMACIONES_MASCOTA.idle;
    const archivo = archivoExplicito || anim.pasos[this.indicePaso % anim.pasos.length].archivo;
    const url = this.cachePrecarga.get(archivo) || `${RUTA_FRAMES}/${archivo}`;

    this.elementosImg.forEach((img) => {
      if (img.getAttribute("src") !== url) {
        img.src = url;
      }
      img.dataset.estadoMascota = this.estado;
    });
  }
}
