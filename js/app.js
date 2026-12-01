// Controlador principal de PictoSecuencias Web (Kallpa Play AI)
// Modo 1 solo jugador, fiel a main.py, logica.py y graficos.py + bienvenida, tutorial y celebración final

import {
  ESTADOS,
  CLAVES_TEMATICAS,
  ACCION_ESPERAR,
  ACCION_PISTA_NIVEL_1,
  ACCION_PISTA_NIVEL_3,
  SEGUNDOS_ESPERA_AYUDA,
  SEGUNDOS_UMBRAL_INACTIVIDAD,
  DISTANCIA_MINIMA_ARRASTRE,
  rutaPictograma,
} from "./config.js";
import { catalogoEscenarios, catalogoAudiosInterfaz } from "./datos.js";
import { AgenteQLearning, BaselineHeuristico } from "./ia_models.js";
import { GestorAudio } from "./audio.js";
import { MotorCelebracion, ControladorTutorialAnimado } from "./animaciones.js";
import { ControladorMascota } from "./mascota.js";
import { CATALOGO_MASCOTAS, MASCOTA_POR_TEMATICA } from "./mascotas_catalogo.js";

class PictoSecuenciasApp {
  constructor() {
    this.audioMotor = new GestorAudio();
    this.agenteQLearning = new AgenteQLearning();
    this.agenteBaseline = new BaselineHeuristico();
    this.modoAgente = "qlearning";

    // Estado del juego (1 solo jugador)
    this.estadoActual = ESTADOS.PORTADA;
    this.claveTematicaSeleccionada = null;
    this.claveTematicaActual = "granja";
    this.indiceEscenarioActual = 0;
    this.retosCompletadosEnTematica = 0;

    // Estado del tablero del reto activo
    this.indiceCasillaActiva = 0;
    this.casillasColocadas = [null, null, null];
    this.opcionesDisponibles = [];

    // Control de pistas adaptativas e inactividad
    this.tiempoUltimaInteraccion = performance.now();
    this.mostrarPistaAdaptativa = false;
    this.datosPistaActual = null;
    this.intentosFallidosCasilla = 0;
    this.nivelPistaActual = 0;
    this.tarjetaDistractoraBloqueada = null;
    this.ultimaAccionTutor = ACCION_ESPERAR;
    this.avisoInactividadMostrado = false;

    // Métricas de sesión para aprendizaje adaptativo local
    this.aciertosAutonomosSesion = 0;
    this.pistasUsadasSesion = 0;

    // Estado de arrastre (Pointer Events: táctil + ratón)
    this.arrastre = null;

    // Motores visuales
    this.celebracion = new MotorCelebracion(document.getElementById("canvas-celebracion"));
    this.tutorial = new ControladorTutorialAnimado(this.audioMotor);
    this.mascota = new ControladorMascota();

    this._enlazarElementos();
    this._renderizarSelectorMascotas();
    this._enlazarEventosGlobales();
    this._iniciarBucleInactividad();
    this._inicializar();
  }

  async _inicializar() {
    this._iniciarIntroVideo();
    await this.agenteQLearning.cargarModelo();
  }

  _enlazarElementos() {
    this.vistas = {
      [ESTADOS.PORTADA]: document.getElementById("vista-portada"),
      [ESTADOS.BIENVENIDA]: document.getElementById("vista-bienvenida"),
      [ESTADOS.TUTORIAL]: document.getElementById("vista-tutorial"),
      [ESTADOS.SELECCION_TEMATICA]: document.getElementById("vista-tematicas"),
      [ESTADOS.JUEGO]: document.getElementById("vista-juego"),
      [ESTADOS.VICTORIA]: document.getElementById("vista-victoria"),
      [ESTADOS.COMPLETADO_FINAL]: document.getElementById("vista-completado-final"),
      [ESTADOS.FINALIZADO_PARCIAL]: document.getElementById("vista-finalizado-parcial"),
    };

    // Pantalla inicial de video introductorio
    this.pantallaIntro = document.getElementById("pantalla-intro");
    this.videoIntro = document.getElementById("video-intro-juego");
    this.btnIntroPlayFallback = document.getElementById("btn-intro-play-fallback");
    this.btnIntroSonido = document.getElementById("btn-intro-sonido");
    this.btnSaltarIntro = document.getElementById("btn-saltar-intro");
    this.introCerrada = !this.pantallaIntro;

    // Barra superior
    this.btnNavInicio = document.getElementById("btn-nav-inicio");
    this.btnNavTutorial = document.getElementById("btn-nav-tutorial");
    this.btnSilencio = document.getElementById("btn-silencio");
    this.iconoSonidoOn = document.getElementById("icono-sonido-on");
    this.iconoSonidoOff = document.getElementById("icono-sonido-off");
    this.btnFullscreen = document.getElementById("btn-pantalla-completa");
    this.iconoFsEntrar = document.getElementById("icono-fs-entrar");
    this.iconoFsSalir = document.getElementById("icono-fs-salir");
    this.textoFs = document.getElementById("texto-fs");

    // Slots de mascota SVG transparente (1 por vista/modal)
    this.slotsMascota = {
      portada: document.getElementById("mascota-slot-portada"),
      bienvenida: document.getElementById("mascota-slot-bienvenida"),
      juego: document.getElementById("mascota-slot-juego"),
      victoria: document.getElementById("mascota-slot-victoria"),
      final: document.getElementById("mascota-slot-final"),
      parcial: document.getElementById("mascota-slot-parcial"),
      pista: document.getElementById("mascota-slot-pista"),
    };
    this.selectorMascotas = document.getElementById("selector-mascotas");

    // Portada, Bienvenida y Tutorial
    this.btnIniciarPortada = document.getElementById("btn-iniciar-portada");
    this.btnAudioBienvenida = document.getElementById("btn-audio-bienvenida");
    this.btnIrTutorial = document.getElementById("btn-ir-tutorial");
    this.btnTutorialRepetir = document.getElementById("btn-tutorial-repetir");
    this.btnTutorialJugar = document.getElementById("btn-tutorial-jugar");

    // Temáticas
    this.gridTematicas = document.getElementById("grid-tematicas");

    // Tablero de juego
    this.tableroJuegoPanel = document.querySelector(".tablero-juego-panel");
    this.tituloTurno = document.getElementById("titulo-turno");
    this.btnAltavoz = document.getElementById("btn-altavoz");
    this.zonaCasillas = document.getElementById("zona-casillas");
    this.zonaOpciones = document.getElementById("zona-opciones");
    this.btnAyuda = document.getElementById("btn-ayuda");

    // Victoria de oración
    this.badgeProgresoVictoria = document.getElementById("badge-progreso-victoria");
    this.textoOracionCompletada = document.getElementById("texto-oracion-completada");
    this.hileraVictoria = document.getElementById("hilera-victoria");
    this.btnRepetirOracion = document.getElementById("btn-repetir-oracion");
    this.btnSiguienteReto = document.getElementById("btn-siguiente-reto");
    this.btnFinalizarJuego = document.getElementById("btn-finalizar-juego");

    // Celebración final y métricas de aprendizaje local
    this.resumenFinalTematica = document.getElementById("resumen-final-tematica");
    this.galeriaFinalPictogramas = document.getElementById("galeria-final-pictogramas");
    this.metricaAutonomos = document.getElementById("metrica-autonomos");
    this.metricaPistas = document.getElementById("metrica-pistas");
    this.metricaAdaptaciones = document.getElementById("metrica-adaptaciones");
    this.btnAudioFinal = document.getElementById("btn-audio-final");
    this.btnOtraTematica = document.getElementById("btn-otra-tematica");
    this.btnVolverInicioFinal = document.getElementById("btn-volver-inicio-final");

    // Finalización anticipada (sin completar todos los retos)
    this.resumenParcialTematica = document.getElementById("resumen-parcial-tematica");
    this.parcialAutonomos = document.getElementById("parcial-autonomos");
    this.parcialPistas = document.getElementById("parcial-pistas");
    this.btnParcialContinuar = document.getElementById("btn-parcial-continuar");
    this.btnParcialOtraTematica = document.getElementById("btn-parcial-otra-tematica");
    this.btnParcialInicio = document.getElementById("btn-parcial-inicio");

    // Modal pista adaptativa
    this.modalPista = document.getElementById("modal-pista");
    this.modalCabecera = document.getElementById("modal-pista-cabecera");
    this.modalPregunta = document.getElementById("modal-pista-pregunta");
    this.modalNivel1 = document.getElementById("modal-pista-nivel1");
    this.modalVisual = document.getElementById("modal-pista-visual");
    this.modalImg = document.getElementById("modal-pista-img");
    this.modalEtiqueta = document.getElementById("modal-pista-etiqueta");
    this.modalAvisoN3 = document.getElementById("modal-pista-aviso-n3");
    this.btnRepetirPista = document.getElementById("btn-repetir-pista");
    this.btnCerrarPista = document.getElementById("btn-cerrar-pista");
  }

  _enlazarEventosGlobales() {
    // Navegación global
    this.btnNavInicio.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.PORTADA);
    });

    this.btnNavTutorial.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.TUTORIAL);
    });

    this.btnSilencio.addEventListener("click", () => {
      const silenciado = this.audioMotor.alternarSilencio();
      this.btnSilencio.setAttribute("aria-pressed", String(silenciado));
      this.iconoSonidoOn.classList.toggle("oculto", silenciado);
      this.iconoSonidoOff.classList.toggle("oculto", !silenciado);
    });

    this.btnFullscreen.addEventListener("click", () => this.alternarPantallaCompleta());
    document.addEventListener("fullscreenchange", () => this._actualizarBotonFullscreen());

    // Portada inicial -> activa música de fondo + animación y voz de presentación
    this.btnIniciarPortada.addEventListener("click", () => {
      this.audioMotor.iniciarMusicaFondo(catalogoAudiosInterfaz.musicaFondo);
      this.cambiarEstado(ESTADOS.BIENVENIDA);
    });

    // Bienvenida
    this.btnAudioBienvenida.addEventListener("click", () => {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.bienvenida);
    });

    this.btnIrTutorial.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.TUTORIAL);
    });

    // Tutorial
    this.btnTutorialRepetir.addEventListener("click", () => {
      this.tutorial.iniciar();
    });

    this.btnTutorialJugar.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.SELECCION_TEMATICA);
    });

    // Controles del tablero
    this.btnAltavoz.addEventListener("click", () => this.repetirAudioTurno());
    this.btnAyuda.addEventListener("click", () => this.solicitarAyudaManual());

    // Victoria de oración
    this.btnRepetirOracion.addEventListener("click", () => {
      const escenario = this.obtenerEscenarioActivo();
      this.audioMotor.reproducir("oraciones", escenario.audio_oracion);
    });

    this.btnSiguienteReto.addEventListener("click", () => {
      const conjunto = catalogoEscenarios[this.claveTematicaActual];
      const esUltimo = this.indiceEscenarioActual >= conjunto.lista_escenarios.length - 1;
      if (esUltimo) {
        this.cambiarEstado(ESTADOS.COMPLETADO_FINAL);
      } else {
        this.indiceEscenarioActual += 1;
        this.cambiarEstado(ESTADOS.JUEGO);
      }
    });

    this.btnFinalizarJuego.addEventListener("click", () => {
      const conjunto = catalogoEscenarios[this.claveTematicaActual];
      const totalRetos = conjunto ? conjunto.lista_escenarios.length : 0;
      if (this.retosCompletadosEnTematica >= totalRetos) {
        this.cambiarEstado(ESTADOS.COMPLETADO_FINAL);
      } else {
        this.cambiarEstado(ESTADOS.FINALIZADO_PARCIAL);
      }
    });

    // Celebración final
    this.btnAudioFinal.addEventListener("click", () => {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.felicitacion_final);
    });

    this.btnOtraTematica.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.SELECCION_TEMATICA);
    });

    this.btnVolverInicioFinal.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.PORTADA);
    });

    // Finalización anticipada
    this.btnParcialContinuar.addEventListener("click", () => {
      const conjunto = catalogoEscenarios[this.claveTematicaActual];
      if (conjunto && this.indiceEscenarioActual < conjunto.lista_escenarios.length - 1) {
        this.indiceEscenarioActual += 1;
      }
      this.cambiarEstado(ESTADOS.JUEGO);
    });

    this.btnParcialOtraTematica.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.SELECCION_TEMATICA);
    });

    this.btnParcialInicio.addEventListener("click", () => {
      this.cambiarEstado(ESTADOS.PORTADA);
    });

    // Modal de pista
    this.btnRepetirPista.addEventListener("click", () => {
      if (this.datosPistaActual) {
        this.audioMotor.reproducir("pistas", this.datosPistaActual.audio_pregunta);
      }
    });

    this.btnCerrarPista.addEventListener("click", () => this.cerrarPista());

    // Atajos de teclado (ESC cierra intro, pista o vuelve a temáticas)
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape") {
        if (!this.introCerrada) {
          this._cerrarIntroVideo();
          return;
        }
        this._cancelarArrastre();
        if (this.mostrarPistaAdaptativa) {
          this.cerrarPista();
        } else if (this.estadoActual === ESTADOS.JUEGO || this.estadoActual === ESTADOS.VICTORIA) {
          this.cambiarEstado(ESTADOS.SELECCION_TEMATICA);
        }
      }
    });
  }

  // =========================================================================
  // Video introductorio inicial (primero en cargarse al entrar)
  // =========================================================================
  _iniciarIntroVideo() {
    if (!this.pantallaIntro || !this.videoIntro) {
      this.cambiarEstado(ESTADOS.PORTADA);
      return;
    }

    const actualizarBtnSonido = () => {
      if (!this.btnIntroSonido) return;
      const silenciado = this.videoIntro.muted;
      this.btnIntroSonido.textContent = silenciado ? "🔊 Activar sonido" : "🔇 Silenciar";
      this.btnIntroSonido.setAttribute(
        "aria-label",
        silenciado ? "Activar sonido del video" : "Silenciar sonido del video"
      );
    };

    const intentarReproducir = async () => {
      try {
        await this.videoIntro.play();
        if (this.btnIntroPlayFallback) {
          this.btnIntroPlayFallback.classList.add("oculto");
        }
      } catch (_err) {
        if (this.btnIntroPlayFallback) {
          this.btnIntroPlayFallback.classList.remove("oculto");
        }
      }
    };

    if (this.btnIntroPlayFallback) {
      this.btnIntroPlayFallback.addEventListener("click", () => {
        this.videoIntro.muted = false;
        actualizarBtnSonido();
        intentarReproducir();
      });
    }

    if (this.btnIntroSonido) {
      this.btnIntroSonido.addEventListener("click", () => {
        this.videoIntro.muted = !this.videoIntro.muted;
        if (!this.videoIntro.muted && this.videoIntro.paused) {
          intentarReproducir();
        }
        actualizarBtnSonido();
      });
    }

    if (this.btnSaltarIntro) {
      this.btnSaltarIntro.addEventListener("click", () => this._cerrarIntroVideo());
    }

    this.videoIntro.addEventListener("ended", () => this._cerrarIntroVideo(), { once: true });
    this.videoIntro.addEventListener("error", () => this._cerrarIntroVideo(), { once: true });

    actualizarBtnSonido();
    intentarReproducir();
  }

  _cerrarIntroVideo() {
    if (this.introCerrada) return;
    this.introCerrada = true;

    if (this.videoIntro) {
      this.videoIntro.pause();
    }

    if (this.pantallaIntro) {
      this.pantallaIntro.classList.add("saliendo");
      window.setTimeout(() => {
        this.pantallaIntro.classList.add("oculto");
      }, 360);
    }

    this.cambiarEstado(ESTADOS.PORTADA);
  }

  // =========================================================================
  // Pantalla completa (Fullscreen API)
  // =========================================================================
  async alternarPantallaCompleta() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn("Pantalla completa no disponible en este navegador:", error);
    }
  }

  _actualizarBotonFullscreen() {
    const activo = Boolean(document.fullscreenElement);
    this.iconoFsEntrar.classList.toggle("oculto", activo);
    this.iconoFsSalir.classList.toggle("oculto", !activo);
    this.textoFs.textContent = activo ? "Salir" : "Pantalla completa";
    this.btnFullscreen.setAttribute(
      "aria-label",
      activo ? "Salir de pantalla completa" : "Activar pantalla completa"
    );
  }

  // =========================================================================
  // Máquina de estados
  // =========================================================================
  obtenerEscenarioActivo() {
    const conjunto = catalogoEscenarios[this.claveTematicaActual];
    const lista = conjunto.lista_escenarios;
    return lista[this.indiceEscenarioActual % lista.length];
  }

  cambiarEstado(nuevoEstado) {
    this._cancelarArrastre();
    this.tutorial.detener();
    this.celebracion.detener();
    this.cerrarPista(false);

    this.estadoActual = nuevoEstado;
    this.tiempoUltimaInteraccion = performance.now();

    Object.entries(this.vistas).forEach(([clave, elemento]) => {
      elemento.classList.toggle("vista-activa", clave === nuevoEstado);
    });

    // Mostrar atajos de navegación en la barra superior cuando corresponde
    const enPortada = nuevoEstado === ESTADOS.PORTADA;
    const enBienvenida = nuevoEstado === ESTADOS.BIENVENIDA;
    const enTutorial = nuevoEstado === ESTADOS.TUTORIAL;
    this.btnNavInicio.classList.toggle("oculto", enPortada);
    this.btnNavTutorial.classList.toggle("oculto", enPortada || enBienvenida || enTutorial);

    // Fondo exterior temático únicamente cuando está en la pantalla de juego
    document.body.classList.remove("fondo-tema-granja", "fondo-tema-rutinas", "fondo-tema-aseo");
    if (nuevoEstado === ESTADOS.JUEGO) {
      document.body.classList.add(`fondo-tema-${this.claveTematicaActual}`);
    }

    window.scrollTo({ top: 0, behavior: "instant" });

    if (nuevoEstado === ESTADOS.PORTADA) {
      this.audioMotor.detener();
      this.mascota.montarEn(this.slotsMascota.portada);
      this.mascota.establecerEstado("wave", {
        frase: this.mascota.obtenerFrase("portada"),
      });
    } else if (nuevoEstado === ESTADOS.BIENVENIDA) {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.bienvenida);
      this.mascota.montarEn(this.slotsMascota.bienvenida);
      this.mascota.establecerEstado("talking", {
        frase: this.mascota.obtenerFrase("bienvenida"),
        temporalMs: 5500,
        estadoRetorno: "wave",
      });
    } else if (nuevoEstado === ESTADOS.TUTORIAL) {
      this.audioMotor.detener();
      this.mascota.establecerEstado("idle", { ocultarBurbuja: true });
      this.tutorial.iniciar();
    } else if (nuevoEstado === ESTADOS.SELECCION_TEMATICA) {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.elegir_tema);
      this.mascota.establecerEstado("idle", { ocultarBurbuja: true });
      this.claveTematicaSeleccionada = null;
      this._renderizarTematicas();
    } else if (nuevoEstado === ESTADOS.JUEGO) {
      const mascotaTema = MASCOTA_POR_TEMATICA[this.claveTematicaActual] || "zorro";
      this.mascota.cambiarMascota(mascotaTema);
      this.reiniciarTableroTurno();
      this.mascota.montarEn(this.slotsMascota.juego);
      this.mascota.establecerEstado("idle", { ocultarBurbuja: true });
      this.audioMotor.reproducir("ui", this.obtenerAudioRetoActual());
    } else if (nuevoEstado === ESTADOS.VICTORIA) {
      this.retosCompletadosEnTematica = Math.max(
        this.retosCompletadosEnTematica,
        this.indiceEscenarioActual + 1
      );
      this._renderizarVictoria();
      this.mascota.montarEn(this.slotsMascota.victoria);
      this.mascota.establecerEstado("happy", {
        frase: this.mascota.obtenerFrase("victoria"),
      });
      const escenario = this.obtenerEscenarioActivo();
      this.audioMotor.reproducirFanfarria();
      this.audioMotor.reproducirDespuesDe("oraciones", escenario.audio_oracion, 750);
      this.celebracion.lanzarConfetiBreve();
    } else if (nuevoEstado === ESTADOS.COMPLETADO_FINAL) {
      this._renderizarCelebracionFinal();
      this.mascota.montarEn(this.slotsMascota.final);
      this.mascota.establecerEstado("happy", {
        frase: this.mascota.obtenerFrase("completado_final"),
      });
      this.audioMotor.reproducirFanfarria();
      this.audioMotor.reproducirDespuesDe("ui", catalogoAudiosInterfaz.felicitacion_final, 750);
      this.celebracion.iniciarFestejoFinal();
    } else if (nuevoEstado === ESTADOS.FINALIZADO_PARCIAL) {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.finalizado_parcial);
      this._renderizarFinalizadoParcial();
      this.mascota.montarEn(this.slotsMascota.parcial);
      this.mascota.establecerEstado("wave", {
        frase: "¡Nos vemos pronto! Puedes volver cuando quieras a terminar la aventura.",
      });
    }
  }

  _renderizarSelectorMascotas() {
    if (!this.selectorMascotas) return;
    const lista = this.mascota.obtenerListaMascotas();
    if (lista.length <= 1) {
      this.selectorMascotas.classList.add("oculto");
      return;
    }
    this.selectorMascotas.classList.remove("oculto");
    this.selectorMascotas.innerHTML = "";
    lista.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn-mascota-opcion${m.id === this.mascota.mascotaId ? " activa" : ""}`;
      btn.textContent = m.nombre;
      btn.addEventListener("click", () => {
        this.mascota.cambiarMascota(m.id);
        this.mascota.establecerEstado("wave", {
          frase: this.mascota.obtenerFrase("portada"),
        });
        this._renderizarSelectorMascotas();
      });
      this.selectorMascotas.appendChild(btn);
    });
  }

  // =========================================================================
  // Selección de temática (en 2 pasos como el juego original)
  // =========================================================================
  _renderizarTematicas() {
    this.gridTematicas.innerHTML = "";

    CLAVES_TEMATICAS.forEach((clave) => {
      const conjunto = catalogoEscenarios[clave];
      const esSeleccionada = this.claveTematicaSeleccionada === clave;
      const cantidadRetos = conjunto.lista_escenarios.length;
      const idMascota = MASCOTA_POR_TEMATICA[clave] || "zorro";
      const nombreMascota = CATALOGO_MASCOTAS[idMascota]?.nombre || "Zorro Andino";

      const card = document.createElement("article");
      card.className = `tarjeta-tematica${esSeleccionada ? " seleccionada" : ""}`;
      card.setAttribute("role", "listitem");
      card.tabIndex = 0;

      card.innerHTML = `
        <div class="portada-tematica">
          <img src="${rutaPictograma(conjunto.imagen_portada)}" alt="${conjunto.titulo}" />
        </div>
        <h3>${conjunto.titulo}</h3>
        <p>${conjunto.descripcion}</p>
        <span class="badge-mascota-tema">Acompañante: ${nombreMascota}</span>
        <span class="badge-retos">${cantidadRetos} RETOS DISPONIBLES</span>
        <button class="btn-jugar-tematica" type="button">
          ${esSeleccionada ? "JUGAR AQUÍ" : "SELECCIONAR"}
        </button>
      `;

      const manejarSeleccion = () => {
        if (this.claveTematicaSeleccionada === clave) {
          this.claveTematicaActual = clave;
          this.indiceEscenarioActual = 0;
          this.retosCompletadosEnTematica = 0;
          this.cambiarEstado(ESTADOS.JUEGO);
        } else {
          this.claveTematicaSeleccionada = clave;
          this.audioMotor.reproducir("ui", conjunto.audio_descripcion);
          this._renderizarTematicas();
        }
      };

      card.addEventListener("click", manejarSeleccion);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          manejarSeleccion();
        }
      });

      this.gridTematicas.appendChild(card);
    });
  }

  // =========================================================================
  // Lógica de tablero y tutor inteligente (fiel a logica.py)
  // =========================================================================
  reiniciarTableroTurno() {
    const escenario = this.obtenerEscenarioActivo();
    this.indiceCasillaActiva = 0;
    this.casillasColocadas = [null, null, null];
    this.opcionesDisponibles = escenario.opciones.map((op) => ({
      ...op,
      usada: false,
    }));
    this.tiempoUltimaInteraccion = performance.now();
    this.mostrarPistaAdaptativa = false;
    this.datosPistaActual = null;
    this.intentosFallidosCasilla = 0;
    this.nivelPistaActual = 0;
    this.ultimaAccionTutor = ACCION_ESPERAR;
    this.avisoInactividadMostrado = false;
    this.tarjetaDistractoraBloqueada = null;
    this.btnAyuda.classList.remove("pulsando");

    this._renderizarTablero();
  }

  obtenerAudioRetoActual() {
    const lista = catalogoAudiosInterfaz.retos || [];
    return lista[this.indiceEscenarioActual] || lista[0] || "";
  }

  repetirAudioTurno() {
    this.tiempoUltimaInteraccion = performance.now();
    this.audioMotor.reproducir("ui", this.obtenerAudioRetoActual());
  }

  obtenerSegundosInactividad() {
    return (performance.now() - this.tiempoUltimaInteraccion) / 1000.0;
  }

  obtenerEstadoDiscreto() {
    const casillaActiva = Math.min(this.indiceCasillaActiva, 2);
    const fallos = Math.min(this.intentosFallidosCasilla, 3);
    const pista = this.nivelPistaActual;
    const inactividad = this.obtenerSegundosInactividad() >= SEGUNDOS_UMBRAL_INACTIVIDAD ? 1 : 0;
    return [casillaActiva, fallos, pista, inactividad];
  }

  consultarAccionTutor(esSolicitudManual = false) {
    const estado = this.obtenerEstadoDiscreto();
    let accion;
    if (this.modoAgente === "baseline") {
      accion = this.agenteBaseline.seleccionarAccion(estado);
    } else {
      accion = this.agenteQLearning.seleccionarAccion(estado);
    }

    if (esSolicitudManual && accion === ACCION_ESPERAR) {
      accion = ACCION_PISTA_NIVEL_1;
    }
    return accion;
  }

  aplicarIntervencionPedagogica(accion) {
    if (accion === ACCION_ESPERAR) {
      return false;
    }

    this.nivelPistaActual = accion;
    this.ultimaAccionTutor = accion;
    this.pistasUsadasSesion += 1;
    this.avisoInactividadMostrado = false;
    this.mostrarPistaAdaptativa = true;
    this.tiempoUltimaInteraccion = performance.now();
    this.btnAyuda.classList.remove("pulsando");

    const escenario = this.obtenerEscenarioActivo();
    const casilla = Math.min(this.indiceCasillaActiva, 2);
    const pista = escenario.pistas[casilla];
    this.datosPistaActual = pista;

    if (accion === ACCION_PISTA_NIVEL_3) {
      this.identificarTarjetaDistractora();
    } else {
      this.tarjetaDistractoraBloqueada = null;
    }

    this._renderizarTablero();
    this._mostrarModalPista();
    this.mascota.montarEn(this.slotsMascota.pista);
    this.mascota.establecerEstado("thinking", {
      frase: this.mascota.obtenerFrase("pista"),
    });
    this.audioMotor.reproducir("pistas", pista.audio_pregunta);
    return true;
  }

  identificarTarjetaDistractora() {
    const escenario = this.obtenerEscenarioActivo();
    const casilla = Math.min(this.indiceCasillaActiva, 2);
    const idObjetivo = escenario.objetivo[casilla].id;
    for (let i = 0; i < this.opcionesDisponibles.length; i++) {
      const op = this.opcionesDisponibles[i];
      if (!op.usada && op.id !== idObjetivo) {
        this.tarjetaDistractoraBloqueada = i;
        return;
      }
    }
  }

  solicitarAyudaManual() {
    const accion = this.consultarAccionTutor(true);
    this.aplicarIntervencionPedagogica(accion);
  }

  cerrarPista(reiniciarTiempo = true) {
    this.mostrarPistaAdaptativa = false;
    this.modalPista.classList.add("oculto");
    if (reiniciarTiempo) {
      this.tiempoUltimaInteraccion = performance.now();
      this.avisoInactividadMostrado = false;
      if (this.estadoActual === ESTADOS.JUEGO) {
        this.mascota.montarEn(this.slotsMascota.juego);
        this.mascota.establecerEstado("idle", { ocultarBurbuja: true });
      }
    }
  }

  _mostrarModalPista() {
    const nivel = this.nivelPistaActual || 2;
    this.modalCabecera.className = `modal-cabecera nivel-${nivel}`;
    if (nivel === 1) {
      this.modalCabecera.textContent = "PISTA NIVEL 1: ORIENTACIÓN VERBAL";
    } else if (nivel === 3) {
      this.modalCabecera.textContent = "PISTA NIVEL 3: REDUCCIÓN COGNITIVA";
    } else {
      this.modalCabecera.textContent = "PISTA NIVEL 2: APOYO VISUAL CAA";
    }

    this.modalPregunta.textContent = this.datosPistaActual?.pregunta || "";
    this.modalNivel1.classList.toggle("oculto", nivel !== 1);
    this.modalVisual.classList.toggle("oculto", nivel === 1);
    this.modalAvisoN3.classList.toggle("oculto", nivel !== 3);

    if (nivel !== 1 && this.datosPistaActual) {
      this.modalImg.src = rutaPictograma(this.datosPistaActual.archivo_ayuda);
      this.modalImg.alt = this.datosPistaActual.etiqueta_ayuda;
      this.modalEtiqueta.textContent = this.datosPistaActual.etiqueta_ayuda;
    }

    this.modalPista.classList.remove("oculto");
  }

  reproducirAudioOpcion(indiceOpcion) {
    const opcion = this.opcionesDisponibles[indiceOpcion];
    if (opcion && !opcion.usada) {
      this.tiempoUltimaInteraccion = performance.now();
      this.audioMotor.reproducir("pictogramas", opcion.audio_locucion);
    }
  }

  colocarOpcionEnCasilla(indiceOpcion, indiceCasilla = null) {
    const opcionElegida = this.opcionesDisponibles[indiceOpcion];
    if (!opcionElegida || opcionElegida.usada) {
      return false;
    }

    const estadoAnterior = this.obtenerEstadoDiscreto();
    const accionPrevia = this.ultimaAccionTutor;
    this.tiempoUltimaInteraccion = performance.now();
    this.avisoInactividadMostrado = false;
    const casillaDestino = indiceCasilla === null ? this.indiceCasillaActiva : indiceCasilla;

    // Intento en casilla distinta a la activa
    if (casillaDestino !== this.indiceCasillaActiva) {
      this.intentosFallidosCasilla += 1;
      if (this.modoAgente === "qlearning") {
        this.agenteQLearning.actualizarOnline(
          estadoAnterior,
          accionPrevia,
          false,
          this.obtenerEstadoDiscreto(),
          false
        );
      }
      this._sacudirCasilla(casillaDestino);
      this.audioMotor.reproducirError();
      const accion = this.consultarAccionTutor(false);
      const mostroPista = this.aplicarIntervencionPedagogica(accion);
      if (!mostroPista) {
        this.mascota.establecerEstado("surprised", {
          frase: this.mascota.obtenerFrase("animo_error"),
          temporalMs: 2200,
          estadoRetorno: "idle",
        });
      }
      return false;
    }

    const escenario = this.obtenerEscenarioActivo();
    const objetivoEsperado = escenario.objetivo[this.indiceCasillaActiva];

    if (opcionElegida.id === objetivoEsperado.id) {
      const fueAutonomo = this.intentosFallidosCasilla === 0 && this.nivelPistaActual === 0;
      if (fueAutonomo) {
        this.aciertosAutonomosSesion += 1;
      }

      this.casillasColocadas[this.indiceCasillaActiva] = opcionElegida;
      opcionElegida.usada = true;
      this.indiceCasillaActiva += 1;
      this.intentosFallidosCasilla = 0;
      this.nivelPistaActual = 0;
      this.ultimaAccionTutor = ACCION_ESPERAR;
      this.tarjetaDistractoraBloqueada = null;

      const terminado = this.indiceCasillaActiva >= 3;
      if (this.modoAgente === "qlearning") {
        this.agenteQLearning.actualizarOnline(
          estadoAnterior,
          accionPrevia,
          true,
          terminado ? null : this.obtenerEstadoDiscreto(),
          terminado
        );
      }

      this._renderizarTablero();
      this.audioMotor.reproducirAcierto();
      this.mascota.establecerEstado("happy", {
        frase: this.mascota.obtenerFrase("acierto_parcial"),
        temporalMs: 1700,
        estadoRetorno: "idle",
      });

      if (terminado) {
        window.setTimeout(() => {
          if (this.estadoActual === ESTADOS.JUEGO) {
            this.cambiarEstado(ESTADOS.VICTORIA);
          }
        }, 320);
      }
      return true;
    } else {
      this.intentosFallidosCasilla += 1;
      if (this.modoAgente === "qlearning") {
        this.agenteQLearning.actualizarOnline(
          estadoAnterior,
          accionPrevia,
          false,
          this.obtenerEstadoDiscreto(),
          false
        );
      }
      this._sacudirCasilla(casillaDestino);
      this.audioMotor.reproducirError();
      const accion = this.consultarAccionTutor(false);
      const mostroPista = this.aplicarIntervencionPedagogica(accion);
      if (!mostroPista) {
        this.mascota.establecerEstado("surprised", {
          frase: this.mascota.obtenerFrase("animo_error"),
          temporalMs: 2200,
          estadoRetorno: "idle",
        });
      }
      return false;
    }
  }

  _sacudirCasilla(indice) {
    const el = this.zonaCasillas.querySelector(`[data-casilla="${indice}"]`);
    if (!el) return;
    el.classList.remove("sacudida");
    void el.offsetWidth;
    el.classList.add("sacudida");
  }

  _iniciarBucleInactividad() {
    window.setInterval(() => {
      if (this.estadoActual !== ESTADOS.JUEGO || this.mostrarPistaAdaptativa) {
        return;
      }

      const segundos = this.obtenerSegundosInactividad();
      this.btnAyuda.classList.toggle("pulsando", segundos >= SEGUNDOS_ESPERA_AYUDA);

      if (segundos >= SEGUNDOS_ESPERA_AYUDA && !this.avisoInactividadMostrado) {
        this.avisoInactividadMostrado = true;
        this.mascota.establecerEstado("sleepy", {
          frase: this.mascota.obtenerFrase("inactividad"),
        });
      }

      if (segundos >= SEGUNDOS_UMBRAL_INACTIVIDAD) {
        const accion = this.consultarAccionTutor(false);
        this.aplicarIntervencionPedagogica(accion);
      }
    }, 250);
  }

  _obtenerInfoCasilla(etiqueta, indice) {
    const match = (etiqueta || "").match(/^([^(]+)\(([^)]+)\)$/);
    const rolesFallback = ["SUJETO", "ACCIÓN", "COMPLEMENTO"];
    const subtitulos = ["Sujeto", "Verbo", "Complemento"];
    const iconos = [
      `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="8.5" r="3.5"/><path d="M4.5 22c.8-3.8 3.6-5.5 6.5-5.5 1.4 0 2.6.4 3.6 1"/><circle cx="19" cy="17.5" r="4"/><line x1="22" y1="20.5" x2="25" y2="23.5"/></svg>`,
      `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="6" r="2.5" fill="currentColor" stroke="none"/><path d="M10 12.5l3.5-2 3 2.5 3.5-1"/><path d="M13.5 10.5l-1 6 4 3 1 5"/><path d="M12.5 16.5l-4.5 4.5-3-1"/></svg>`,
      `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="14,4 19.5,13 8.5,13"/><rect x="4.5" y="16.5" width="8" height="8" rx="1.2"/><circle cx="19.5" cy="20.5" r="4"/></svg>`,
    ];

    return {
      rol: (match ? match[1] : rolesFallback[indice] || "CASILLA").trim().toUpperCase(),
      pregunta: (match ? match[2] : etiqueta || "").trim(),
      subtitulo: subtitulos[indice] || "",
      icono: iconos[indice] || iconos[2],
    };
  }

  _crearContenidoTarjeta(tarjeta, extraHtml = "") {
    const mapaCategorias = {
      sujeto: "SUJETO",
      accion: "ACCIÓN",
      complemento: "COMPLEMENTO",
      objeto: "OBJETO",
    };
    const categoriaTexto = mapaCategorias[tarjeta.categoria] || "PICTOGRAMA";

    return `
      <div class="tarjeta-cabecera">
        <span class="tarjeta-categoria-pill">${categoriaTexto}</span>
        <span class="tarjeta-audio-icono" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.18"/>
            <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
            <path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>
          </svg>
        </span>
      </div>
      <div class="tarjeta-marco-img">
        <img src="${rutaPictograma(tarjeta.archivo)}" alt="${tarjeta.etiqueta}" />
      </div>
      <span class="etiqueta-pictograma">${tarjeta.etiqueta}</span>
      ${extraHtml}
    `;
  }

  // =========================================================================
  // Renderizado del tablero + Drag and Drop táctil/ratón
  // =========================================================================
  _renderizarTablero() {
    const escenario = this.obtenerEscenarioActivo();
    const conjunto = catalogoEscenarios[this.claveTematicaActual];
    const numReto = this.indiceEscenarioActual + 1;
    const totalRetos = conjunto.lista_escenarios.length;

    this.tituloTurno.textContent = `Tu Turno | Reto ${numReto} de ${totalRetos}`;

    // 1. Casillas receptoras superiores
    this.zonaCasillas.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const etiqueta = escenario.etiquetas_casillas[i];
      const infoCasilla = this._obtenerInfoCasilla(etiqueta, i);
      const esActiva = i === this.indiceCasillaActiva;
      const colocada = this.casillasColocadas[i];

      const casillaEl = document.createElement("div");
      casillaEl.dataset.casilla = String(i);
      casillaEl.className = "casilla-receptora";

      if (colocada) {
        casillaEl.classList.add("colocada");
        casillaEl.innerHTML = `
          <div class="tarjeta-pictograma en-casilla">
            ${this._crearContenidoTarjeta(colocada)}
          </div>
        `;
      } else {
        if (esActiva) casillaEl.classList.add("activa");
        casillaEl.innerHTML = `
          <div class="casilla-cabecera">
            <span class="casilla-numero">${i + 1}</span>
            <span class="casilla-rol-pill">${infoCasilla.rol}</span>
          </div>
          <div class="casilla-centro">
            <span class="casilla-icono" aria-hidden="true">${infoCasilla.icono}</span>
            <span class="casilla-pregunta">${infoCasilla.pregunta}</span>
            <span class="casilla-subtitulo">${infoCasilla.subtitulo}</span>
          </div>
          <span class="casilla-etiqueta">CASILLA ${i + 1}</span>
        `;
      }

      this.zonaCasillas.appendChild(casillaEl);

      if (i < 2) {
        const flecha = document.createElement("div");
        flecha.className = "flecha-casilla";
        flecha.setAttribute("aria-hidden", "true");
        flecha.innerHTML = `
          <svg viewBox="0 0 36 24">
            <line x1="2" y1="12" x2="26" y2="12" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
            <polygon points="34,12 22,5 22,19" fill="currentColor" />
          </svg>
        `;
        this.zonaCasillas.appendChild(flecha);
      }
    }

    // 2. Bandeja inferior de tarjetas
    this.zonaOpciones.innerHTML = "";
    this.opcionesDisponibles.forEach((opcion, indice) => {
      const tarjetaEl = document.createElement("div");
      tarjetaEl.dataset.opcion = String(indice);
      tarjetaEl.className = "tarjeta-pictograma";

      if (opcion.usada) {
        tarjetaEl.classList.add("usada");
        tarjetaEl.setAttribute("aria-label", `${opcion.etiqueta} ya colocada`);
        tarjetaEl.innerHTML = `
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <polyline points="5,15 11,21 23,7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        `;
      } else if (indice === this.tarjetaDistractoraBloqueada) {
        tarjetaEl.classList.add("atenuada");
        tarjetaEl.setAttribute("aria-disabled", "true");
        tarjetaEl.innerHTML = this._crearContenidoTarjeta(
          opcion,
          '<span class="badge-atenuada">ATENUADA (IA)</span>',
        );
      } else {
        tarjetaEl.setAttribute("role", "button");
        tarjetaEl.tabIndex = 0;
        tarjetaEl.setAttribute("aria-label", `Tarjeta ${opcion.etiqueta}. Arrastra a la casilla o toca para escuchar.`);
        tarjetaEl.innerHTML = this._crearContenidoTarjeta(opcion);

        tarjetaEl.addEventListener("pointerdown", (e) => this._iniciarArrastre(e, indice, tarjetaEl));
        tarjetaEl.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.reproducirAudioOpcion(indice);
            this.colocarOpcionEnCasilla(indice);
          }
        });
      }

      this.zonaOpciones.appendChild(tarjetaEl);
    });
  }

  _iniciarArrastre(evento, indice, tarjetaEl) {
    if (this.mostrarPistaAdaptativa || evento.button > 0) return;
    evento.preventDefault();

    // Reproducir locución inmediatamente al tocar/agarrar la tarjeta (igual que main.py)
    this.reproducirAudioOpcion(indice);

    const rect = tarjetaEl.getBoundingClientRect();
    const clon = tarjetaEl.cloneNode(true);
    clon.classList.add("tarjeta-arrastrada-flotante");
    clon.style.width = `${rect.width}px`;
    clon.style.height = `${rect.height}px`;
    clon.style.left = `${evento.clientX}px`;
    clon.style.top = `${evento.clientY}px`;
    clon.style.opacity = "0";
    document.body.appendChild(clon);

    try {
      tarjetaEl.setPointerCapture(evento.pointerId);
    } catch (_) {
      // Algunos entornos sintéticos no soportan pointerCapture
    }

    this.arrastre = {
      indice,
      pointerId: evento.pointerId,
      origenEl: tarjetaEl,
      clonEl: clon,
      inicioX: evento.clientX,
      inicioY: evento.clientY,
      distanciaMax: 0,
      arrastrandoVisual: false,
    };

    const onMove = (ev) => this._moverArrastre(ev);
    const onUp = (ev) => {
      tarjetaEl.removeEventListener("pointermove", onMove);
      tarjetaEl.removeEventListener("pointerup", onUp);
      tarjetaEl.removeEventListener("pointercancel", onUp);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      this._finalizarArrastre(ev);
    };

    tarjetaEl.addEventListener("pointermove", onMove);
    tarjetaEl.addEventListener("pointerup", onUp);
    tarjetaEl.addEventListener("pointercancel", onUp);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  _moverArrastre(evento) {
    if (!this.arrastre || evento.pointerId !== this.arrastre.pointerId) return;

    const dx = evento.clientX - this.arrastre.inicioX;
    const dy = evento.clientY - this.arrastre.inicioY;
    const distancia = Math.hypot(dx, dy);
    if (distancia > this.arrastre.distanciaMax) {
      this.arrastre.distanciaMax = distancia;
    }

    if (!this.arrastre.arrastrandoVisual && distancia > 6) {
      this.arrastre.arrastrandoVisual = true;
      this.arrastre.origenEl.classList.add("arrastrando-origen");
      this.arrastre.clonEl.style.opacity = "1";
    }

    if (this.arrastre.arrastrandoVisual) {
      this.arrastre.clonEl.style.left = `${evento.clientX}px`;
      this.arrastre.clonEl.style.top = `${evento.clientY}px`;
      this._actualizarResaltadoCasillaDestino(evento.clientX, evento.clientY);
    }
  }

  _detectarCasillaDestino(clientX, clientY) {
    const casillas = Array.from(this.zonaCasillas.querySelectorAll(".casilla-receptora"));
    const clonRect = this.arrastre?.clonEl?.getBoundingClientRect();

    let mejorCasilla = null;
    let mayorArea = 0;

    for (const el of casillas) {
      const idx = Number(el.dataset.casilla);
      const r = el.getBoundingClientRect();

      // Prioridad directa si el puntero está dentro de la casilla
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        return idx;
      }

      // Intersección de rectángulos (fiel a colliderect de main.py)
      if (clonRect) {
        const interAncho = Math.max(0, Math.min(r.right, clonRect.right) - Math.max(r.left, clonRect.left));
        const interAlto = Math.max(0, Math.min(r.bottom, clonRect.bottom) - Math.max(r.top, clonRect.top));
        const area = interAncho * interAlto;
        if (area > mayorArea) {
          mayorArea = area;
          mejorCasilla = idx;
        }
      }
    }

    return mayorArea > 0 ? mejorCasilla : null;
  }

  _actualizarResaltadoCasillaDestino(clientX, clientY) {
    const destino = this._detectarCasillaDestino(clientX, clientY);
    const casillas = this.zonaCasillas.querySelectorAll(".casilla-receptora");
    casillas.forEach((el) => {
      const idx = Number(el.dataset.casilla);
      const debeResaltar = destino === idx && idx === this.indiceCasillaActiva;
      el.classList.toggle("sobrevolando", debeResaltar);
    });
  }

  _finalizarArrastre(evento) {
    if (!this.arrastre || evento.pointerId !== this.arrastre.pointerId) return;

    const { indice, distanciaMax, origenEl, clonEl } = this.arrastre;
    let casillaDestino = null;

    if (distanciaMax > DISTANCIA_MINIMA_ARRASTRE) {
      casillaDestino = this._detectarCasillaDestino(evento.clientX, evento.clientY);
    }

    origenEl.classList.remove("arrastrando-origen");
    clonEl.remove();
    this.zonaCasillas.querySelectorAll(".casilla-receptora").forEach((el) => {
      el.classList.remove("sobrevolando");
    });
    this.arrastre = null;

    if (casillaDestino !== null) {
      this.colocarOpcionEnCasilla(indice, casillaDestino);
    }
  }

  _cancelarArrastre() {
    if (!this.arrastre) return;
    this.arrastre.origenEl.classList.remove("arrastrando-origen");
    this.arrastre.clonEl.remove();
    this.arrastre = null;
  }

  // =========================================================================
  // Pantallas de victoria y celebración final
  // =========================================================================
  _renderizarVictoria() {
    const escenario = this.obtenerEscenarioActivo();
    const conjunto = catalogoEscenarios[this.claveTematicaActual];
    const totalRetos = conjunto.lista_escenarios.length;
    const numReto = this.indiceEscenarioActual + 1;
    const esUltimoReto = this.indiceEscenarioActual >= totalRetos - 1;

    if (this.badgeProgresoVictoria) {
      this.badgeProgresoVictoria.textContent = `Reto ${numReto} de ${totalRetos} logrado · ${conjunto.titulo}`;
    }
    this.textoOracionCompletada.textContent = `"${escenario.texto_oracion}"`;
    this.hileraVictoria.innerHTML = "";

    escenario.objetivo.forEach((tarjeta) => {
      const card = document.createElement("div");
      card.className = "tarjeta-pictograma";
      card.innerHTML = this._crearContenidoTarjeta(tarjeta);
      this.hileraVictoria.appendChild(card);
    });

    if (esUltimoReto) {
      this.btnSiguienteReto.textContent = "¡VER CELEBRACIÓN FINAL!";
      this.btnSiguienteReto.className = "btn btn-exito btn-grande";
      this.btnFinalizarJuego.classList.add("oculto");
    } else {
      this.btnSiguienteReto.textContent = "SIGUIENTE RETO";
      this.btnSiguienteReto.className = "btn btn-primario btn-grande";
      this.btnFinalizarJuego.classList.remove("oculto");
    }
  }

  _renderizarCelebracionFinal() {
    const conjunto = catalogoEscenarios[this.claveTematicaActual];
    const total = conjunto.lista_escenarios.length;
    const completados = Math.max(1, this.retosCompletadosEnTematica);

    this.resumenFinalTematica.textContent =
      completados >= total
        ? `¡Completaste los ${total} retos de "${conjunto.titulo}"!`
        : `¡Gran trabajo! Completaste ${completados} de ${total} retos en "${conjunto.titulo}".`;

    // Mostrar hasta 5 pictogramas únicos de la temática como galería festiva
    this.galeriaFinalPictogramas.innerHTML = "";
    const vistos = new Set();
    const destacados = [];
    for (const esc of conjunto.lista_escenarios) {
      for (const item of esc.objetivo) {
        if (!vistos.has(item.id)) {
          vistos.add(item.id);
          destacados.push(item);
        }
        if (destacados.length >= 6) break;
      }
      if (destacados.length >= 6) break;
    }

    destacados.forEach((item) => {
      const chip = document.createElement("div");
      chip.className = "mini-pic-final";
      chip.innerHTML = `
        <img src="${rutaPictograma(item.archivo)}" alt="${item.etiqueta}" />
        <span>${item.etiqueta}</span>
      `;
      this.galeriaFinalPictogramas.appendChild(chip);
    });

    this._actualizarMetricasFinales();
  }

  _renderizarFinalizadoParcial() {
    const conjunto = catalogoEscenarios[this.claveTematicaActual];
    const total = conjunto ? conjunto.lista_escenarios.length : 5;
    const completados = Math.max(1, this.retosCompletadosEnTematica);

    if (this.resumenParcialTematica && conjunto) {
      this.resumenParcialTematica.textContent =
        `Completaste ${completados} de ${total} historias en "${conjunto.titulo}". Puedes seguir jugando o volver más tarde.`;
    }
    if (this.parcialAutonomos) {
      this.parcialAutonomos.textContent = String(this.aciertosAutonomosSesion);
    }
    if (this.parcialPistas) {
      this.parcialPistas.textContent = String(this.pistasUsadasSesion);
    }
  }

  _actualizarMetricasFinales() {
    const resumen = this.agenteQLearning.obtenerResumenAprendizaje();
    if (this.metricaAutonomos) {
      this.metricaAutonomos.textContent = String(this.aciertosAutonomosSesion);
    }
    if (this.metricaPistas) {
      this.metricaPistas.textContent = String(this.pistasUsadasSesion);
    }
    if (this.metricaAdaptaciones) {
      this.metricaAdaptaciones.textContent = String(resumen.actualizacionesLocales);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.pictoSecuenciasApp = new PictoSecuenciasApp();
});
