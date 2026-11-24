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

    // Estado de arrastre (Pointer Events: táctil + ratón)
    this.arrastre = null;

    // Motores visuales
    this.celebracion = new MotorCelebracion(document.getElementById("canvas-celebracion"));
    this.tutorial = new ControladorTutorialAnimado(this.audioMotor);
    this.mascota = new ControladorMascota();

    this._enlazarElementos();
    this.mascota.registrarImagenes(Array.from(document.querySelectorAll(".mascota-sprite")));
    this._enlazarEventosGlobales();
    this._iniciarBucleInactividad();
    this._inicializar();
  }

  async _inicializar() {
    await this.agenteQLearning.cargarModelo();
    this.cambiarEstado(ESTADOS.PORTADA);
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
    };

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

    // Portada, Bienvenida y Tutorial
    this.btnIniciarPortada = document.getElementById("btn-iniciar-portada");
    this.btnAudioBienvenida = document.getElementById("btn-audio-bienvenida");
    this.btnIrTutorial = document.getElementById("btn-ir-tutorial");
    this.btnTutorialRepetir = document.getElementById("btn-tutorial-repetir");
    this.btnTutorialJugar = document.getElementById("btn-tutorial-jugar");

    // Temáticas
    this.gridTematicas = document.getElementById("grid-tematicas");

    // Tablero de juego
    this.tituloTurno = document.getElementById("titulo-turno");
    this.btnModoAgente = document.getElementById("btn-modo-agente");
    this.btnAltavoz = document.getElementById("btn-altavoz");
    this.zonaCasillas = document.getElementById("zona-casillas");
    this.zonaOpciones = document.getElementById("zona-opciones");
    this.btnAyuda = document.getElementById("btn-ayuda");

    // Victoria de oración
    this.textoOracionCompletada = document.getElementById("texto-oracion-completada");
    this.hileraVictoria = document.getElementById("hilera-victoria");
    this.btnRepetirOracion = document.getElementById("btn-repetir-oracion");
    this.btnSiguienteReto = document.getElementById("btn-siguiente-reto");
    this.btnFinalizarJuego = document.getElementById("btn-finalizar-juego");

    // Celebración final
    this.resumenFinalTematica = document.getElementById("resumen-final-tematica");
    this.galeriaFinalPictogramas = document.getElementById("galeria-final-pictogramas");
    this.btnAudioFinal = document.getElementById("btn-audio-final");
    this.btnOtraTematica = document.getElementById("btn-otra-tematica");
    this.btnVolverInicioFinal = document.getElementById("btn-volver-inicio-final");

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

    // Portada inicial -> inicia animación de pictogramas + voz de presentación
    this.btnIniciarPortada.addEventListener("click", () => {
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
    this.btnModoAgente.addEventListener("click", () => this.alternarModoAgente());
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
      this.cambiarEstado(ESTADOS.COMPLETADO_FINAL);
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

    // Modal de pista
    this.btnRepetirPista.addEventListener("click", () => {
      if (this.datosPistaActual) {
        this.audioMotor.reproducir("pistas", this.datosPistaActual.audio_pregunta);
      }
    });

    this.btnCerrarPista.addEventListener("click", () => this.cerrarPista());

    // Atajos de teclado (fiel a main.py: M cambia agente, ESC cierra pista o vuelve a temáticas)
    document.addEventListener("keydown", (evento) => {
      if (evento.key === "Escape") {
        this._cancelarArrastre();
        if (this.mostrarPistaAdaptativa) {
          this.cerrarPista();
        } else if (this.estadoActual === ESTADOS.JUEGO || this.estadoActual === ESTADOS.VICTORIA) {
          this.cambiarEstado(ESTADOS.SELECCION_TEMATICA);
        }
      } else if (evento.key === "m" || evento.key === "M") {
        if (this.estadoActual === ESTADOS.JUEGO) {
          this.alternarModoAgente();
        }
      }
    });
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

    window.scrollTo({ top: 0, behavior: "instant" });

    if (nuevoEstado === ESTADOS.PORTADA) {
      this.audioMotor.detener();
      this.mascota.establecerEstado("saludo", { reiniciar: true });
    } else if (nuevoEstado === ESTADOS.BIENVENIDA) {
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.bienvenida);
      this.mascota.establecerEstado("saludo", { reiniciar: true });
    } else if (nuevoEstado === ESTADOS.TUTORIAL) {
      this.audioMotor.detener();
      this.mascota.establecerEstado("idle");
      this.tutorial.iniciar();
    } else if (nuevoEstado === ESTADOS.SELECCION_TEMATICA) {
      this.audioMotor.detener();
      this.mascota.establecerEstado("idle");
      this.claveTematicaSeleccionada = null;
      this._renderizarTematicas();
    } else if (nuevoEstado === ESTADOS.JUEGO) {
      this.reiniciarTableroTurno();
      this.mascota.establecerEstado("idle");
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.turno);
    } else if (nuevoEstado === ESTADOS.VICTORIA) {
      this.retosCompletadosEnTematica = Math.max(
        this.retosCompletadosEnTematica,
        this.indiceEscenarioActual + 1
      );
      this._renderizarVictoria();
      this.mascota.establecerEstado("celebrar", { reiniciar: true });
      const escenario = this.obtenerEscenarioActivo();
      this.audioMotor.reproducir("oraciones", escenario.audio_oracion);
      this.celebracion.lanzarConfetiBreve();
    } else if (nuevoEstado === ESTADOS.COMPLETADO_FINAL) {
      this._renderizarCelebracionFinal();
      this.mascota.establecerEstado("celebrar", { reiniciar: true });
      this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.felicitacion_final);
      this.celebracion.iniciarFestejoFinal();
    }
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
    this.tarjetaDistractoraBloqueada = null;
    this.btnAyuda.classList.remove("pulsando");

    this._renderizarTablero();
  }

  alternarModoAgente() {
    this.modoAgente = this.modoAgente === "qlearning" ? "baseline" : "qlearning";
    this._actualizarBadgeAgente();
  }

  _actualizarBadgeAgente() {
    const esQ = this.modoAgente === "qlearning";
    this.btnModoAgente.textContent = esQ
      ? "Tutor IA: Q-Learning Adaptativo"
      : "Tutor IA: Baseline Heurístico";
    this.btnModoAgente.classList.toggle("badge-qlearning", esQ);
    this.btnModoAgente.classList.toggle("badge-baseline", !esQ);
  }

  repetirAudioTurno() {
    this.tiempoUltimaInteraccion = performance.now();
    this.audioMotor.reproducir("ui", catalogoAudiosInterfaz.turno);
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
    this.mascota.establecerEstado("apoyo", { reiniciar: true });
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
      if (this.estadoActual === ESTADOS.JUEGO) {
        this.mascota.establecerEstado("idle");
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

    this.tiempoUltimaInteraccion = performance.now();
    const casillaDestino = indiceCasilla === null ? this.indiceCasillaActiva : indiceCasilla;

    // Intento en casilla distinta a la activa
    if (casillaDestino !== this.indiceCasillaActiva) {
      this.intentosFallidosCasilla += 1;
      this._sacudirCasilla(casillaDestino);
      this.mascota.establecerEstado("apoyo", { temporalMs: 1800, estadoRetorno: "idle", reiniciar: true });
      const accion = this.consultarAccionTutor(false);
      this.aplicarIntervencionPedagogica(accion);
      return false;
    }

    const escenario = this.obtenerEscenarioActivo();
    const objetivoEsperado = escenario.objetivo[this.indiceCasillaActiva];

    if (opcionElegida.id === objetivoEsperado.id) {
      this.casillasColocadas[this.indiceCasillaActiva] = opcionElegida;
      opcionElegida.usada = true;
      this.indiceCasillaActiva += 1;
      this.intentosFallidosCasilla = 0;
      this.nivelPistaActual = 0;
      this.tarjetaDistractoraBloqueada = null;

      this._renderizarTablero();
      this.mascota.establecerEstado("celebrar", { temporalMs: 1300, estadoRetorno: "idle", reiniciar: true });

      if (this.indiceCasillaActiva >= 3) {
        window.setTimeout(() => {
          if (this.estadoActual === ESTADOS.JUEGO) {
            this.cambiarEstado(ESTADOS.VICTORIA);
          }
        }, 280);
      }
      return true;
    } else {
      this.intentosFallidosCasilla += 1;
      this._sacudirCasilla(casillaDestino);
      this.mascota.establecerEstado("apoyo", { temporalMs: 1800, estadoRetorno: "idle", reiniciar: true });
      const accion = this.consultarAccionTutor(false);
      this.aplicarIntervencionPedagogica(accion);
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

      if (segundos >= SEGUNDOS_UMBRAL_INACTIVIDAD) {
        const accion = this.consultarAccionTutor(false);
        this.aplicarIntervencionPedagogica(accion);
      }
    }, 250);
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
    this._actualizarBadgeAgente();

    // 1. Casillas receptoras superiores
    this.zonaCasillas.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const etiqueta = escenario.etiquetas_casillas[i];
      const esActiva = i === this.indiceCasillaActiva;
      const colocada = this.casillasColocadas[i];

      const casillaEl = document.createElement("div");
      casillaEl.dataset.casilla = String(i);
      casillaEl.className = "casilla-receptora";

      if (colocada) {
        casillaEl.classList.add("colocada");
        casillaEl.innerHTML = `
          <div class="tarjeta-pictograma en-casilla">
            <img src="${rutaPictograma(colocada.archivo)}" alt="${colocada.etiqueta}" />
            <span class="etiqueta-pictograma">${colocada.etiqueta}</span>
          </div>
        `;
      } else {
        if (esActiva) casillaEl.classList.add("activa");
        casillaEl.innerHTML = `
          <span class="casilla-numero">${i + 1}</span>
          <span class="casilla-etiqueta">${etiqueta}</span>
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
        tarjetaEl.innerHTML = `
          <img src="${rutaPictograma(opcion.archivo)}" alt="${opcion.etiqueta}" />
          <span class="etiqueta-pictograma">${opcion.etiqueta}</span>
          <span class="badge-atenuada">ATENUADA (IA)</span>
        `;
      } else {
        tarjetaEl.setAttribute("role", "button");
        tarjetaEl.tabIndex = 0;
        tarjetaEl.setAttribute("aria-label", `Tarjeta ${opcion.etiqueta}. Arrastra a la casilla o toca para escuchar.`);
        tarjetaEl.innerHTML = `
          <img src="${rutaPictograma(opcion.archivo)}" alt="${opcion.etiqueta}" />
          <span class="etiqueta-pictograma">${opcion.etiqueta}</span>
        `;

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
    const esUltimoReto = this.indiceEscenarioActual >= conjunto.lista_escenarios.length - 1;

    this.textoOracionCompletada.textContent = `"${escenario.texto_oracion}"`;
    this.hileraVictoria.innerHTML = "";

    escenario.objetivo.forEach((tarjeta) => {
      const card = document.createElement("div");
      card.className = "tarjeta-pictograma";
      card.innerHTML = `
        <img src="${rutaPictograma(tarjeta.archivo)}" alt="${tarjeta.etiqueta}" />
        <span class="etiqueta-pictograma">${tarjeta.etiqueta}</span>
      `;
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
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.pictoSecuenciasApp = new PictoSecuenciasApp();
});
