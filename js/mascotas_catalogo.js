// Catálogo modular de las 3 mascotas SVG con fondo 100% transparente.
// Cada mascota acompaña una temática específica del juego.

import { SVG_OSO_ANTEOJOS, SVG_GALLITO_ROCAS } from "./mascotas_svgs_extra.js";

const SVG_ZORRO_ANDINO = `
<svg class="mascota-svg-el mascota-zorro state-wave" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mascota Zorro Andino interactivo">
  <ellipse class="fox-shadow" cx="250" cy="452" rx="115" ry="16" fill="#4E1E12" opacity="0.16" />

  <g class="fox-root">
    <!-- 1. Cola esponjosa -->
    <g class="fox-tail">
      <path class="fox-stroke" fill="#F68212"
        d="M 192,388 C 188,332 162,272 115,254 C 86,243 58,252 46,262 C 66,274 70,302 70,330 C 72,395 118,434 176,422 C 188,419 196,406 192,388 Z" />
      <path fill="#D65A0B"
        d="M 73,332 C 75,392 119,428 175,418 C 184,416 190,407 190,396 C 162,408 112,398 92,356 C 84,339 79,326 73,332 Z" />
      <path fill="#FFFFFF"
        d="M 115,257 C 88,247 64,254 52,262 C 69,274 73,300 73,328 C 84,338 98,334 103,319 C 113,334 132,331 138,314 C 150,322 164,312 166,296 C 154,274 136,264 115,257 Z" />
      <path fill="#E3D9CD"
        d="M 52,262 C 69,274 73,300 73,328 C 80,333 88,333 93,328 C 85,314 84,284 68,266 C 62,261 56,261 52,262 Z" />
      <path class="fox-stroke" fill="none"
        d="M 192,388 C 188,332 162,272 115,254 C 86,243 58,252 46,262 C 66,274 70,302 70,330 C 72,395 118,434 176,422 C 188,419 196,406 192,388 Z" />
    </g>

    <!-- 2. Patas traseras -->
    <g class="fox-hind-left">
      <path class="fox-stroke" fill="#F68212" d="M 198,365 C 166,365 152,392 158,424 C 164,442 195,442 212,428 Z" />
      <g transform="translate(160, 420) rotate(-22)">
        <ellipse class="fox-stroke" cx="0" cy="0" rx="26" ry="33" fill="#D65A0B" />
        <ellipse cx="0" cy="9" rx="13" ry="12" fill="#EA9C6B" />
        <ellipse cx="-13" cy="-10" rx="4.5" ry="7" transform="rotate(-18 -13 -10)" fill="#EA9C6B" />
        <ellipse cx="0" cy="-15" rx="4.5" ry="7.5" fill="#EA9C6B" />
        <ellipse cx="13" cy="-10" rx="4.5" ry="7" transform="rotate(18 13 -10)" fill="#EA9C6B" />
      </g>
    </g>

    <g class="fox-hind-right">
      <path class="fox-stroke" fill="#F68212" d="M 302,365 C 334,365 348,392 342,424 C 336,442 305,442 288,428 Z" />
      <g transform="translate(340, 420) rotate(22)">
        <ellipse class="fox-stroke" cx="0" cy="0" rx="26" ry="33" fill="#D65A0B" />
        <ellipse cx="0" cy="9" rx="13" ry="12" fill="#EA9C6B" />
        <ellipse cx="-13" cy="-10" rx="4.5" ry="7" transform="rotate(-18 -13 -10)" fill="#EA9C6B" />
        <ellipse cx="0" cy="-15" rx="4.5" ry="7.5" fill="#EA9C6B" />
        <ellipse cx="13" cy="-10" rx="4.5" ry="7" transform="rotate(18 13 -10)" fill="#EA9C6B" />
      </g>
    </g>

    <!-- Grupo superior del cuerpo -->
    <g class="fox-body-upper">
      <!-- 3. Torso -->
      <g class="fox-torso">
        <path class="fox-stroke" fill="#F68212"
          d="M 206,294 C 184,335 182,402 204,432 C 222,445 278,445 296,432 C 318,402 316,335 294,294 Z" />
        <path fill="#F6E3BA"
          d="M 225,302 C 206,336 206,396 226,422 C 238,432 262,432 274,422 C 294,396 294,336 275,302 Z" />
        <path fill="#D65A0B"
          d="M 197,414 C 214,434 286,434 303,414 L 296,432 C 278,443 222,443 204,432 Z" />
        <path class="fox-stroke" fill="none"
          d="M 206,294 C 184,335 182,402 204,432 C 222,445 278,445 296,432 C 318,402 316,335 294,294 Z" />
      </g>

      <!-- 4. Patas delanteras -->
      <g class="fox-arm-left">
        <path class="fox-stroke" fill="#F68212" d="M 200,342 L 206,424 C 202,438 210,450 225,450 C 238,450 245,440 243,424 L 237,352" />
        <path fill="#D65A0B" d="M 205,406 L 206,424 C 202,438 210,450 225,450 C 238,450 245,440 243,424 L 241,406 Q 223,412 205,406 Z" />
        <path class="fox-stroke" fill="none" d="M 200,342 L 206,424 C 202,438 210,450 225,450 C 238,450 245,440 243,424 L 237,352" />
        <path class="fox-stroke-thin" fill="none" d="M 216,447 Q 216,438 218,434" />
        <path class="fox-stroke-thin" fill="none" d="M 230,447 Q 230,438 228,434" />
      </g>

      <g class="fox-arm-right">
        <path class="fox-stroke" fill="#F68212" d="M 300,342 L 294,424 C 298,438 290,450 275,450 C 262,450 255,440 257,424 L 263,352" />
        <path fill="#D65A0B" d="M 259,406 L 257,424 C 255,440 262,450 275,450 C 290,450 298,438 294,424 L 295,406 Q 277,412 259,406 Z" />
        <path class="fox-stroke" fill="none" d="M 300,342 L 294,424 C 298,438 290,450 275,450 C 262,450 255,440 257,424 L 263,352" />
        <path class="fox-stroke-thin" fill="none" d="M 270,447 Q 270,438 272,434" />
        <path class="fox-stroke-thin" fill="none" d="M 284,447 Q 284,438 282,434" />
      </g>

      <g class="fox-arm-right-wave">
        <path class="fox-stroke" fill="#F68212" d="M 294,335 C 324,332 355,314 374,290 C 386,276 404,284 398,302 C 388,330 342,358 296,364" />
        <path fill="#D65A0B" d="M 358,308 C 365,302 370,295 374,290 C 386,276 404,284 398,302 C 394,312 385,322 374,330 Q 362,322 358,308 Z" />
        <path class="fox-stroke" fill="none" d="M 294,335 C 324,332 355,314 374,290 C 386,276 404,284 398,302 C 388,330 342,358 296,364" />
        <path class="fox-stroke-thin" fill="none" d="M 387,287 Q 382,293 380,297" />
        <path class="fox-stroke-thin" fill="none" d="M 394,296 Q 388,301 385,304" />
      </g>

      <!-- 5. Bufanda andina -->
      <g class="fox-scarf">
        <g class="fox-scarf-tail">
          <rect class="fox-stroke-thin" x="268" y="346" width="8" height="16" rx="4" fill="#D63F5B" />
          <rect class="fox-stroke-thin" x="278" y="348" width="8" height="16" rx="4" fill="#4D7CB8" />
          <rect class="fox-stroke-thin" x="288" y="348" width="8" height="16" rx="4" fill="#D63F5B" />
          <rect class="fox-stroke-thin" x="298" y="346" width="8" height="16" rx="4" fill="#F8C630" />
          <path class="fox-stroke" fill="#D63F5B" d="M 264,296 C 269,315 269,336 265,350 L 306,350 C 310,336 308,314 301,294 Z" />
          <rect x="267" y="308" width="37" height="7" fill="#4D7CB8" />
          <rect x="268" y="315" width="38" height="10" fill="#D63F5B" />
          <polygon points="271,317 278,317 274.5,323" fill="#F8C630" />
          <polygon points="283,317 290,317 286.5,323" fill="#F8C630" />
          <polygon points="295,317 302,317 298.5,323" fill="#F8C630" />
          <rect x="268" y="325" width="39" height="6" fill="#4D7CB8" />
          <rect x="268" y="331" width="39" height="5" fill="#D63F5B" />
          <rect x="267" y="336" width="40" height="6" fill="#F8C630" />
          <rect x="266" y="342" width="40" height="7" fill="#D63F5B" />
          <path class="fox-stroke" fill="none" d="M 264,296 C 269,315 269,336 265,350 L 306,350 C 310,336 308,314 301,294 Z" />
        </g>

        <path class="fox-stroke" fill="#D63F5B"
          d="M 198,284 C 228,298 272,298 302,284 C 312,288 312,302 302,306 C 272,320 228,320 198,306 C 188,302 188,288 198,284 Z" />
        <path fill="none" stroke="#A32640" stroke-width="4" stroke-linecap="round" d="M 205,297 C 232,307 268,307 296,297" />
        <path fill="none" stroke="#A32640" stroke-width="3" stroke-linecap="round" d="M 218,308 C 238,313 262,313 282,308" />
      </g>

      <!-- 6. Cabeza -->
      <g class="fox-head">
        <g class="fox-ear-left">
          <path class="fox-stroke" fill="#F68212" d="M 155,186 C 142,132 146,56 164,48 C 182,42 222,86 242,118 Z" />
          <path fill="#D65A0B" d="M 164,48 C 182,42 222,86 242,118 L 230,124 C 210,94 178,60 165,61 C 156,62 154,90 156,118 C 148,84 152,52 164,48 Z" />
          <path fill="#F6E3BA" d="M 168,166 C 158,125 160,76 170,73 C 181,70 208,100 223,125 Z" />
          <path class="fox-stroke" fill="none" d="M 155,186 C 142,132 146,56 164,48 C 182,42 222,86 242,118" />
        </g>

        <g class="fox-ear-right">
          <path class="fox-stroke" fill="#F68212" d="M 345,186 C 358,132 354,56 336,48 C 318,42 278,86 258,118 Z" />
          <path fill="#D65A0B" d="M 336,48 C 318,42 278,86 258,118 L 270,124 C 290,94 322,60 335,61 C 344,62 346,90 344,118 C 352,84 348,52 336,48 Z" />
          <path fill="#F6E3BA" d="M 332,166 C 342,125 340,76 330,73 C 319,70 292,100 277,125 Z" />
          <path class="fox-stroke" fill="none" d="M 345,186 C 358,132 354,56 336,48 C 318,42 278,86 258,118" />
        </g>

        <path class="fox-stroke" fill="#F68212"
          d="M 226,118 C 238,100 256,92 263,97 C 267,100 263,110 263,110 C 271,105 279,108 278,115 C 278,117 275,119 275,119 C 314,126 342,150 352,184 L 378,208 C 382,212 378,218 370,221 L 380,226 C 365,264 316,294 250,294 C 184,294 135,264 120,226 L 130,221 C 122,218 118,212 122,208 L 148,184 C 158,150 186,126 226,118 Z" />
        <path fill="#F6E3BA"
          d="M 122,226 L 134,218 C 164,212 186,236 218,234 C 234,233 242,222 250,222 C 258,222 266,233 282,234 C 314,236 336,212 366,218 L 378,226 C 363,263 315,292 250,292 C 185,292 137,263 122,226 Z" />
        <path fill="#DFC99B"
          d="M 134,244 C 160,275 204,292 250,292 C 296,292 340,275 366,244 C 338,270 294,282 250,282 C 206,282 162,270 134,244 Z" />
        <path class="fox-stroke" fill="none"
          d="M 226,118 C 238,100 256,92 263,97 C 267,100 263,110 263,110 C 271,105 279,108 278,115 C 278,117 275,119 275,119 C 314,126 342,150 352,184 L 378,208 C 382,212 378,218 370,221 L 380,226 C 365,264 316,294 250,294 C 184,294 135,264 120,226 L 130,221 C 122,218 118,212 122,208 L 148,184 C 158,150 186,126 226,118 Z" />

        <path class="eyebrow-left" fill="#CC5A0B" d="M 186,156 C 194,148 208,146 216,150 C 219,152 217,157 212,157 C 204,156 196,158 190,162 C 186,164 183,159 186,156 Z" />
        <path class="eyebrow-right" fill="#CC5A0B" d="M 314,156 C 306,148 292,146 284,150 C 281,152 283,157 288,157 C 296,156 304,158 310,162 C 314,164 317,159 314,156 Z" />

        <!-- Ojos normales -->
        <g class="eyes-normal expr-layer active">
          <circle cx="204" cy="202" r="32" fill="#FFFFFF" />
          <path d="M 173,208 A 32,32 0 1,1 235,208" fill="none" stroke="#4E1E12" stroke-width="5.5" stroke-linecap="round" />
          <path d="M 174,210 A 32,32 0 0,0 234,210" fill="none" stroke="#EE7410" stroke-width="4.5" stroke-linecap="round" />
          <g class="pupil-left pupil-group">
            <circle cx="208" cy="204" r="19" fill="#4E1E12" />
            <circle cx="199" cy="195" r="6.8" fill="#FFFFFF" />
          </g>

          <circle cx="296" cy="202" r="32" fill="#FFFFFF" />
          <path d="M 265,208 A 32,32 0 1,1 327,208" fill="none" stroke="#4E1E12" stroke-width="5.5" stroke-linecap="round" />
          <path d="M 266,210 A 32,32 0 0,0 326,210" fill="none" stroke="#EE7410" stroke-width="4.5" stroke-linecap="round" />
          <g class="pupil-right pupil-group">
            <circle cx="292" cy="204" r="19" fill="#4E1E12" />
            <circle cx="283" cy="195" r="6.8" fill="#FFFFFF" />
          </g>
        </g>

        <!-- Ojos felices -->
        <g class="eyes-happy expr-layer">
          <path d="M 178,208 Q 204,178 230,208" fill="none" stroke="#4E1E12" stroke-width="7.5" stroke-linecap="round" />
          <path d="M 270,208 Q 296,178 322,208" fill="none" stroke="#4E1E12" stroke-width="7.5" stroke-linecap="round" />
          <g stroke="#F07167" stroke-width="4" stroke-linecap="round" opacity="0.85">
            <line x1="158" y1="234" x2="163" y2="227" />
            <line x1="168" y1="236" x2="173" y2="229" />
            <line x1="178" y1="238" x2="183" y2="231" />
            <line x1="342" y1="234" x2="337" y2="227" />
            <line x1="332" y1="236" x2="327" y2="229" />
            <line x1="322" y1="238" x2="317" y2="231" />
          </g>
        </g>

        <!-- Ojos dormidos -->
        <g class="eyes-sleepy expr-layer">
          <path d="M 178,204 Q 204,224 230,204" fill="none" stroke="#4E1E12" stroke-width="6.5" stroke-linecap="round" />
          <path d="M 270,204 Q 296,224 322,204" fill="none" stroke="#4E1E12" stroke-width="6.5" stroke-linecap="round" />
        </g>

        <!-- Nariz -->
        <path fill="#6B2834" stroke="#4E1E12" stroke-width="3.5" stroke-linejoin="round"
          d="M 234,226 C 234,218 266,218 266,226 C 266,234 256,242 250,242 C 244,242 234,234 234,226 Z" />
        <ellipse cx="245" cy="225" rx="6" ry="2.6" fill="#8E4450" />

        <!-- Bocas -->
        <g class="mouth-smile expr-layer active">
          <path d="M 231,250 Q 250,268 269,250" fill="none" stroke="#4E1E12" stroke-width="5.5" stroke-linecap="round" />
        </g>
        <g class="mouth-happy expr-layer">
          <path d="M 227,246 Q 250,280 273,246 Z" fill="#6B2834" stroke="#4E1E12" stroke-width="5" stroke-linejoin="round" />
          <path d="M 238,259 Q 250,252 262,259 Q 250,268 238,259 Z" fill="#E86F7A" />
        </g>
        <g class="mouth-curious expr-layer">
          <ellipse cx="250" cy="257" rx="7.5" ry="9" fill="#6B2834" stroke="#4E1E12" stroke-width="4.5" />
          <ellipse cx="250" cy="260" rx="4" ry="3.5" fill="#E86F7A" />
        </g>
        <g class="mouth-talk expr-layer">
          <ellipse cx="250" cy="255" rx="13" ry="10" fill="#6B2834" stroke="#4E1E12" stroke-width="4.5" />
          <path d="M 241,258 Q 250,253 259,258 Q 250,265 241,258 Z" fill="#E86F7A" />
        </g>
      </g>
    </g>
  </g>

  <!-- Efectos suaves por estado -->
  <g class="fx-celebrate" style="display: none;">
    <path class="sparkle-1" d="M95,112 L99,121 L108,125 L99,129 L95,138 L91,129 L82,125 L91,121 Z" fill="#F8C630" stroke="#4E1E12" stroke-width="2" />
    <path class="sparkle-2" d="M410,102 L414,111 L423,115 L414,119 L410,128 L406,119 L397,115 L406,111 Z" fill="#D63F5B" stroke="#4E1E12" stroke-width="2" />
    <circle class="sparkle-3" cx="425" cy="245" r="7" fill="#4D7CB8" stroke="#4E1E12" stroke-width="2" />
    <rect class="sparkle-4" x="78" y="228" width="12" height="12" rx="3" fill="#F68212" stroke="#4E1E12" stroke-width="2" />
  </g>

  <g class="fx-thinking anim-think" style="display: none;">
    <circle cx="366" cy="142" r="6" fill="#FFFFFF" stroke="#4E1E12" stroke-width="3.5" />
    <circle cx="382" cy="124" r="9" fill="#FFFFFF" stroke="#4E1E12" stroke-width="3.5" />
    <circle cx="412" cy="92" r="28" fill="#FFFFFF" stroke="#4E1E12" stroke-width="4.5" />
    <text x="412" y="104" text-anchor="middle" font-size="34" font-weight="900" fill="#D63F5B">?</text>
  </g>

  <g class="fx-sleep" style="display: none;">
    <text class="anim-zzz-1" x="348" y="155" font-size="24" font-weight="900" fill="#4D7CB8" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">Z</text>
    <text class="anim-zzz-2" x="378" y="120" font-size="30" font-weight="900" fill="#4D7CB8" stroke="#FFFFFF" stroke-width="3.5" paint-order="stroke">z</text>
    <text class="anim-zzz-3" x="410" y="88" font-size="36" font-weight="900" fill="#4D7CB8" stroke="#FFFFFF" stroke-width="4" paint-order="stroke">Z</text>
  </g>

  <g class="fx-hearts"></g>
</svg>
`;

export const DIALOGOS_JUEGO = {
  portada: [
    "¡Hola! Soy tu amigo el Zorro Andino. ¿Jugamos?",
    "¡Qué alegría verte! Toca Iniciar para comenzar.",
  ],
  bienvenida: [
    "¡Hoy aprenderemos a formar oraciones paso a paso!",
  ],
  tutorial: [
    "Mira qué fácil es armar una oración en orden.",
  ],
  tematicas: [
    "Elige la temática que más te guste.",
  ],
  acierto_parcial: [
    "¡Muy bien! Sigamos con la siguiente casilla.",
    "¡Excelente elección! Lo haces genial.",
  ],
  animo_error: [
    "¡Casi! Tómate tu tiempo, inténtalo otra vez.",
    "¡No pasa nada! Pensemos juntos cuál va primero.",
  ],
  pista: [
    "Aquí tienes una pista para ayudarte.",
    "Pensemos juntos, ¡tú puedes lograrlo!",
  ],
  inactividad: [
    "¿Necesitas ayuda? Toca el botón naranja Ayuda.",
  ],
  victoria: [
    "¡Lo lograste! Qué bonita oración formaste.",
    "¡Muy bien hecho! Me encantó esa oración.",
  ],
  completado_final: [
    "¡Felicidades! Completaste el juego, ¡eres increíble!",
  ],
  caricia: [
    "¡Jeje! ¡Gracias por acariciarme!",
    "¡Me das mucha energía para seguir jugando!",
    "¡Lo estás haciendo súper bien!",
  ],
};

function crearDialogosMascota(nombrePresentacion) {
  return {
    portada: [
      `¡Hola! Soy tu amigo ${nombrePresentacion}. ¿Jugamos?`,
      "¡Qué alegría verte! Toca Iniciar para comenzar.",
    ],
    bienvenida: [
      "¡Hoy aprenderemos a formar oraciones paso a paso!",
    ],
    tutorial: [
      "Mira qué fácil es armar una oración en orden.",
    ],
    tematicas: [
      "Elige la temática que más te guste.",
    ],
    acierto_parcial: [
      "¡Muy bien! Sigamos con la siguiente casilla.",
      "¡Excelente elección! Lo haces genial.",
    ],
    animo_error: [
      "¡Casi! Tómate tu tiempo, inténtalo otra vez.",
      "¡No pasa nada! Pensemos juntos cuál va primero.",
    ],
    pista: [
      "Aquí tienes una pista para ayudarte.",
      "Pensemos juntos, ¡tú puedes lograrlo!",
    ],
    inactividad: [
      "¿Necesitas ayuda? Toca el botón Ayuda.",
    ],
    victoria: [
      "¡Lo lograste! Qué bonita oración formaste.",
      "¡Muy bien hecho! Me encantó esa oración.",
    ],
    completado_final: [
      "¡Felicidades! Completaste el juego, ¡eres increíble!",
    ],
    caricia: [
      "¡Jeje! ¡Gracias por acariciarme!",
      "¡Me das mucha energía para seguir jugando!",
      "¡Lo estás haciendo súper bien!",
    ],
  };
}

export const MASCOTA_POR_TEMATICA = Object.freeze({
  granja: "zorro",
  rutinas: "oso",
  aseo: "gallito",
});

export const CATALOGO_MASCOTAS = {
  zorro: {
    id: "zorro",
    nombre: "Zorro Andino",
    tematica: "granja",
    descripcion: "Acompañante de Animales de Granja",
    svgMarkup: SVG_ZORRO_ANDINO,
    claseBase: "mascota-svg-el mascota-zorro",
    eyesLayers: ["eyes-normal", "eyes-happy", "eyes-sleepy"],
    mouthLayers: ["mouth-smile", "mouth-happy", "mouth-curious", "mouth-talk"],
    estados: {
      idle: { claseEstado: "idle", eyes: "eyes-normal", mouth: "mouth-smile" },
      wave: { claseEstado: "wave", eyes: "eyes-normal", mouth: "mouth-happy" },
      happy: { claseEstado: "happy", eyes: "eyes-happy", mouth: "mouth-happy" },
      thinking: { claseEstado: "thinking", eyes: "eyes-normal", mouth: "mouth-curious" },
      surprised: { claseEstado: "thinking", eyes: "eyes-normal", mouth: "mouth-curious" },
      talking: { claseEstado: "talking", eyes: "eyes-normal", mouth: "mouth-talk" },
      sleepy: { claseEstado: "sleepy", eyes: "eyes-sleepy", mouth: "mouth-smile" },
      sleeping: { claseEstado: "sleepy", eyes: "eyes-sleepy", mouth: "mouth-smile" },
    },
    dialogos: crearDialogosMascota("el Zorro Andino"),
  },
  oso: {
    id: "oso",
    nombre: "Oso de Anteojos",
    tematica: "rutinas",
    descripcion: "Acompañante de Rutinas Diarias",
    svgMarkup: SVG_OSO_ANTEOJOS,
    claseBase: "mascota-svg-el mascota-oso",
    eyesLayers: ["eyes-normal", "eyes-happy", "eyes-surprised", "eyes-sleepy"],
    mouthLayers: ["mouth-idle", "mouth-happy", "mouth-talk", "mouth-thinking", "mouth-surprised"],
    estados: {
      idle: { claseEstado: "idle", eyes: "eyes-normal", mouth: "mouth-idle" },
      wave: { claseEstado: "happy", eyes: "eyes-happy", mouth: "mouth-happy" },
      happy: { claseEstado: "happy", eyes: "eyes-happy", mouth: "mouth-happy" },
      thinking: { claseEstado: "thinking", eyes: "eyes-normal", mouth: "mouth-thinking" },
      surprised: { claseEstado: "surprised", eyes: "eyes-surprised", mouth: "mouth-surprised" },
      talking: { claseEstado: "talking", eyes: "eyes-normal", mouth: "mouth-talk" },
      sleepy: { claseEstado: "sleeping", eyes: "eyes-sleepy", mouth: "mouth-idle" },
      sleeping: { claseEstado: "sleeping", eyes: "eyes-sleepy", mouth: "mouth-idle" },
    },
    dialogos: crearDialogosMascota("el Oso de Anteojos"),
  },
  gallito: {
    id: "gallito",
    nombre: "Gallito de las Rocas",
    tematica: "aseo",
    descripcion: "Acompañante de Aseo Personal",
    svgMarkup: SVG_GALLITO_ROCAS,
    claseBase: "mascota-svg-el mascota-gallito",
    eyesLayers: ["eyes-normal", "eyes-happy", "eyes-thinking", "eyes-surprised", "eyes-sleeping"],
    mouthLayers: ["beak-happy", "beak-talk", "beak-closed", "beak-surprised"],
    estados: {
      idle: { claseEstado: "idle", eyes: "eyes-normal", mouth: "beak-happy" },
      wave: { claseEstado: "happy", eyes: "eyes-happy", mouth: "beak-happy" },
      happy: { claseEstado: "happy", eyes: "eyes-happy", mouth: "beak-happy" },
      thinking: { claseEstado: "thinking", eyes: "eyes-thinking", mouth: "beak-closed" },
      surprised: { claseEstado: "surprised", eyes: "eyes-surprised", mouth: "beak-surprised" },
      talking: { claseEstado: "talking", eyes: "eyes-normal", mouth: "beak-talk" },
      sleepy: { claseEstado: "sleeping", eyes: "eyes-sleeping", mouth: "beak-closed" },
      sleeping: { claseEstado: "sleeping", eyes: "eyes-sleeping", mouth: "beak-closed" },
    },
    dialogos: crearDialogosMascota("el Gallito de las Rocas"),
  },
};

export const MASCOTA_POR_DEFECTO = "zorro";
