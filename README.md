# PictoSecuencias Web — Kallpa Play AI

Versión web responsiva (y compatible con modo **Pantalla Completa / PWA**) de **PictoSecuencias**, trasladada íntegramente desde el proyecto original en Pygame manteniendo su paleta accesible WCAG AAA, sus 3 temáticas (15 retos), todos sus pictogramas, todos sus audios MP3 y sus modelos de Inteligencia Artificial (**Q-Learning Adaptativo** con `modelo_q_entrenado.json` y **Baseline Heurístico**).

## Novedades de esta versión web
1. **Animación de bienvenida inicial:** Presenta *"¡Bienvenido a PictoSecuencias! Hoy aprenderemos a formar oraciones"* con animación de la estructura `SUJETO → ACCIÓN → COMPLEMENTO` y detalles clave.
2. **Animación tutorial del juego:** Demostración visual animada en 3 pasos (*1. Escucha*, *2. Arrastra en orden*, *3. Usa la Ayuda*) antes de entrar al juego.
3. **Modo 1 solo jugador:** Flujo simplificado directo a la selección de temática y retos individuales.
4. **Animación de celebración final:** Confeti, fuegos artificiales y trofeo animado con el mensaje *"¡Felicidades, completaste el juego! ¡Eres realmente increíble!"* al completar la temática o finalizar la partida.
5. **Responsivo para móvil, tablet y PC + Pantalla completa:** Soporte nativo táctil (*drag & drop* con Pointer Events), botón de pantalla completa y `manifest.webmanifest`.

## Cómo ejecutarlo localmente

Desde esta carpeta (`pictosecuencias_web`), levanta un servidor estático simple con Python (no requiere instalar nada adicional):

```bash
cd pictosecuencias_web
python3 -m http.server 8000
```

Luego abre en tu navegador:
- En tu PC: `http://localhost:8000`
- En tu celular (conectado al mismo Wi-Fi): `http://<IP_DE_TU_PC>:8000`

*(Importante: abrirlo mediante servidor HTTP y no con doble clic `file://`, para que el navegador permita cargar los módulos ES y el archivo `data/modelo_q_entrenado.json`.)*

## Atajos útiles
- Botón **Pantalla completa** en la barra superior (funciona en PC y navegadores móviles compatibles).
- Botón **Tutor IA** (o tecla `M` en PC) para alternar entre **Q-Learning Adaptativo** y **Baseline Heurístico**.
- Tecla `ESC` para cerrar la pista modal o volver a la selección de temáticas.
