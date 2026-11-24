# PictoSecuencias Web — Kallpa Play AI

**PictoSecuencias** es una aplicación web responsiva de Comunicación Aumentativa y Alternativa (CAA) asistida por Inteligencia Artificial, diseñada para ayudar a personas con discapacidad intelectual leve a moderada y dificultades en la comunicación a aprender a estructurar oraciones cotidianas de forma visual, auditiva e interactiva.

## ¿Qué hace el programa?

El juego guía al participante paso a paso para construir oraciones bajo la estructura sintáctica canónica:

**Sujeto (¿Quién?) → Acción (¿Qué hace?) → Complemento (¿Qué / Dónde / Con qué?)**

### Flujo de la experiencia
1. **Pantalla de presentación inicial:** Introduce el juego y prepara la activación del audio en dispositivos móviles y de escritorio.
2. **Bienvenida animada:** Presenta la estructura visual de la oración (`Sujeto → Acción → Complemento`) acompañada de locución de voz.
3. **Tutorial interactivo animado:** Muestra en 3 pasos cómo escuchar las tarjetas, arrastrarlas en orden a las casillas numeradas y utilizar el botón de ayuda.
4. **Selección de temática:** Permite elegir entre 3 conjuntos cotidianos (5 retos cada uno, 15 oraciones en total):
   - **Animales de Granja**
   - **Rutinas Diarias**
   - **Aseo Personal**
5. **Tablero de juego adaptativo (1 jugador):**
   - Interacción táctil y con ratón (*drag & drop* o selección directa).
   - Retroalimentación auditiva inmediata al tocar cada pictograma y al completar la oración.
   - **Tutor Inteligente (Q-Learning y Baseline Heurístico):** Evalúa errores e inactividad en tiempo real para ofrecer pistas progresivas sin emitir penalizaciones:
     - *Nivel 1:* Orientación verbal (pregunta guía y audio).
     - *Nivel 2:* Apoyo visual CAA (pregunta, audio y pictograma universal de ayuda).
     - *Nivel 3:* Reducción cognitiva (apoyo visual y atenuación de una tarjeta distractora).
6. **Celebración al completar:** Refuerzo visual animado con confeti, fuegos artificiales y felicitación al terminar los retos.

## Accesibilidad y compatibilidad
- Diseño responsivo adaptable a celulares, tablets y computadoras, con soporte para **modo Pantalla Completa** y configuración PWA.
- Paleta de alto contraste (WCAG AAA), tipografía clara y un número acotado de elementos por pantalla para evitar la sobrecarga cognitiva.
