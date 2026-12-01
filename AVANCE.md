# AVANCE: Tigre y Venado, ¡Las máscaras perdidas!

Parcial final de Digitalización en Contexto. Entrega: jueves 3 de diciembre de 2026.

**Estado: PASOS 1, 2 y 3 terminados** (30 de noviembre de 2026). El juego es jugable de principio a fin.

**Actualización:** se agregaron los jefes de leyenda con la honda de la abuela y los invitados especiales en la fiesta, el museo y los créditos (sección 1b).

**Versión 0.6 (1 de diciembre de 2026):** elegir dispositivo al inicio, controles táctiles que no tapan el juego, objetivos con paso concreto, la iglesia como punto de partida de la danza, disparo con P y arreglo de Mar invisible tras un jefe (sección 1d).

Falta el paso 4: pulido final, pasos de publicación y el capítulo 5 del informe. Para el capítulo 5 hace falta **la guía del parcial**, que todavía no se adjuntó.

## Cómo abrirlo
1. Descomprimí el zip.
2. Hacé doble clic en `TigreVenado/index.html`.
   - Funciona con `file://`, sin conexión: no usa `fetch`, JSON externo ni `getImageData`.

### Controles
- **Escritorio:**
  - WASD o flechas: caminar.
  - E, Espacio o Enter: hablar, revisar y avanzar.
  - M: mapa (viaje rápido).
  - P: panel de piezas.
  - Esc: opciones.
  - P: panel de piezas; **en una pelea, P dispara la honda**.
- **Al abrir el juego** se pregunta «¿En qué vas a jugar?»: *Computadora* o *Teléfono o tablet*. Se puede cambiar en Opciones → Controles.
- **Teléfono o tablet:**
  - joystick y botones A/B (A habla y dispara la honda);
  - MAPA, PIEZAS y ☰;
  - funciona en horizontal y en vertical; en diálogos y menús también basta tocar la pantalla, y la «×» cierra los menús.

---

## 1. Qué tiene el juego

### Recorrido de una partida
1. Carga con dato cultural, logo de inicio y título.
2. La abuela recibe a Mar en la plaza.
3. Hay que hablar con los danzantes, que perdieron sus piezas, y buscarlas en el pueblo abierto, 6 zonas pintadas y 3 casas.
4. Las piezas se devuelven a su dueño o a la mayordoma, que las pone en la mesa de la iglesia.
5. Con las 11 piezas, el objetivo manda a la iglesia: al hablar con la mayordoma (con la mesa completa) empieza la danza frente a la iglesia.
6. Después vienen la felicitación en 4 tonos y los créditos que se desplazan.
7. Al terminar se abre el museo: 4 salas con fotos reales y la historia documentada.

### Paso 1 (base)
Ver la tabla de decisiones (sección 4). Incluye:
- paleta de 32 colores extraída de tu arte;
- fuente bitmap propia «Nonualco 8»;
- resolución interna de 480×270 escalada sin suavizado;
- pantallas de carga de 3,5 s como mínimo, con progreso real según el peso en bytes de cada archivo;
- pueblo de tiles de 60×40 y 6 zonas pintadas con área caminable;
- viaje rápido con «?» para los lugares sin visitar;
- caja de diálogo retro con retrato, nombre y texto letra por letra;
- audio chiptune etiquetado como «recreación», con subtítulos, volumen y silencio;
- guardado en `localStorage`;
- controles táctiles y aviso para girar el teléfono.

### Paso 2

**10 NPC con sprite de 32×48 (4 direcciones × 3 cuadros) y retrato de 64×64:**
- **Danzantes:** el Tigre (Juanchi), el Venado, el Viejo, la Vieja, Talaxte y Maldiorín.
  - Cada uno tiene una versión **sin máscara** (la perdió) y otra **con máscara**.
  - El Viejo y la Vieja tienen además una versión con su fusil o su arco.
  - El sprite y el retrato cambian solos al entregar la pieza.
- **Otros:**
  - el tamborero, con y sin tambor;
  - el abuelito exdanzante;
  - la mayordoma;
  - la abuela.
- **Extras:** 6 vecinos para la ronda del final y la sombra de la historia anterior (guiño).

**Diálogos con los 4 momentos** (`js/datos_juego.js`): (a) qué perdió y una pista concreta, (b) humor si volvés sin el objeto, (c) celebración al entregarlo, (d) cómo va la fiesta.
- Están en habla salvadoreña ligera, con datos reales:
  - el tambor abre la danza;
  - «a comer tigre» y el reparto en verso;
  - las máscaras son de madera y la iglesia las guarda;
  - las réplicas son para el semillero;
  - los niños chineados por el tigre;
  - el pito que nadie recuerda;
  - los tamales y el café de los rezos.

**10 piezas con escondite lógico y pista visual** (brillo sutil, una oreja que asoma, la tapadera torcida o un silbido para el secreto):
- Cuando encontrás una suenan 8 bits, hay una animación corta con destellos y aparece un mensaje.
- Las piezas y sus escondites están en la sección 3.

**Interiores:**
- **Casa de la abuela,** con patio, tendedero y foto antigua.
- **Casa del tamborero,** con hamaca y cartel de la fiesta.
- **Casa del Viejo y la Vieja,** con cántaro grande y el perchero vacío del fusil.
- **Iglesia del Señor de la Caridad,** con retablo y la **mesa de las piezas**, que se va llenando.
- Las puertas usan un fundido rápido, sin pantalla de carga, para no cortar el ritmo.

**Panel de piezas:**
- Se abre con la tecla P o el botón PIEZAS.
- Muestra las 10 piezas en silueta, que se rellenan al encontrarlas, con ✓ cuando ya se entregaron.
- Lleva el contador «Piezas n/9 + secreto».
- Muestra la pista anotada de cada pieza y el contador de guiños.

**5 guiños** (el pedido era 3):
1. La sombra de la historia anterior aparece en el bosque.
2. Los 3 cristales de la cueva suenan («...pero ninguno suena como el pito»).
3. La foto antigua del tigre chineando a un bebé, en pixel art sepia, en la casa de la abuela.
4. La carreta de bueyes de la imagen que «decidió quedarse».
5. La pupusería cerrada «porque andamos en la fiesta».

**Pistas de la abuela:** te manda al próximo danzante que todavía no conocés.

### Paso 3

**Cinemática del final sobre tu fondo pintado de la plaza.**
- **La escena:** el pueblo forma una ronda abierta hacia el frente y la mayordoma anuncia la danza.
- **La danza, paso a paso:**
  1. El **tambor abre** («pochín, pochín»).
  2. El Viejo, la Vieja y los perritos **simulan la caza**.
  3. **El Tigre persigue al Venado** en círculo y lo alcanza.
  4. **Escopetazo del Viejo y flecha de la Vieja:** el Tigre cae.
  5. **El Venado se levanta, se hace a un lado y mira.**
  6. **El reparto en versos:** el Viejo recita y la Vieja repite.
  7. Las risas del público.
  8. **El Tigre se levanta y el Venado sigue vivo.**
  9. Baile general con confeti.
- Una nota aclara que los versos reales se improvisan.

**Felicitación en 4 tonos** (noche, morado, lila y lila claro, tomados de la paleta):
- ilustración propia de Mar, las máscaras y las piezas;
- caja con borde y texto letra por letra, con tiempo de juego, secreto y guiños;
- fanfarria propia.
- No copia gráficos, tipografías, música ni textos de Pokémon.

**Créditos que se desplazan,** con su logo PNG «CRÉDITOS».
- Se adelantan manteniendo E o tocando la pantalla.
- Incluyen al equipo de la investigación, tal como aparece en la portada del PDF.

**Museo** (se abre al terminar). 4 salas recorribles:

| Sala | Tema | Contenido |
|---|---|---|
| 1 | La danza | Tu fondo pintado del museo |
| 2 | Personajes y máscaras | 3 fotos y 2 cédulas |
| 3 | La fiesta y el pueblo | 3 fotos y 2 cédulas |
| 4 | Memoria en riesgo | 3 fotos y 2 cédulas |

- **Visor de las fichas:** se abre como una ventana HTML.
  - Las fotos reales se ven a **resolución completa** y el texto es fácil de leer en celular.
  - Cada ficha lleva sus etiquetas (**DATO DOCUMENTADO**, **TRADICIÓN ORAL** o **FICCIÓN DEL JUEGO**) y su **fuente**.
- **Nombres reales:** solo aparecen aquí, siempre con su fuente.
- **Lo que explica el museo:**
  - que en la realidad **las máscaras de los perritos siguen perdidas**;
  - que **la música del pito no se ha recuperado**;
  - qué partes del juego son ficción.
- **Fotos:** se usan las 11 fotos reales. **No se usa la de la estadística** (100.jpg), como pediste.
- **Acceso:** el museo se abre por su puerta en el pueblo y, después de terminar, también desde el título (botón «Museo»).

### 1b. Cambios pedidos: jefes de leyenda e invitados especiales

**La honda de la abuela.** Te la da en la presentación inicial (en partidas viejas se entrega sola). Se dispara con E o con el botón A y apunta sola al jefe, para que se pueda jugar en celular.

**3 jefes que sueltan la pieza como recompensa.** La pieza solo aparece después de derrotarlos y el jefe no vuelve.

| Lugar | Jefe | Cómo pelea | Recompensa |
|---|---|---|---|
| Quebrada (el río) | **La Siguanaba**, de pelo largo y cara de caballo | Flota sobre el agua y tira gotas; cuando se vuelve neblina no recibe daño | Máscara del Viejo |
| Cueva | **El Cipitío**, con sombrerote, panza y pies al revés | Aparece y desaparece, y tira piedritas y flores | Máscara del Tigre |
| Azotea (el techo) | **El Cadejo negro**, en lugar de «la Tenchis», por decisión de la autora | Le brillan los ojos, embiste y queda mareado; mareado recibe doble daño | Tambor |

- **Corazones:** Mar tiene 5. Si los pierde, vuelve a intentarlo sin perder nada.
- **Pantalla de pelea:** barra de vida del jefe, música de pelea (recreación chiptune) y efectos de sonido.
- **Avisos:** cada danzante advierte de la leyenda que hay en su zona.
- **Aclaración:** al vencer a cada jefe aparece una nota: «leyenda popular salvadoreña, ficción del juego».

**Invitados especiales** (apariciones de homenaje): Driver, Nucatron, Hermano Fausto, René Valdivieso, Yeik, Fernanfloo, Cocolito, Wichito y la Choli, Nayib Bukele, y **Techis y Komanche con alitas de ángel y aureola**.
- **En la fiesta final:** entran a la plaza, miran la danza y bailan al final.
- **En el museo:** varios aparecen mirando las obras. Al hablarles se narra lo que hacen, en tercera persona y sin ponerles frases en la boca.
- **Nayib Bukele:** solo baila y mira, sin frases, como decidió la autora.
- **En los créditos:**
  - la sección «Invitados especiales», con el aviso «apariciones de homenaje creadas para este juego, sin relación oficial con ellos»;
  - la sección «Leyendas»;
  - la **dedicatoria «En memoria de Techis y Komanche»**.
- **Ficha del museo:** «Lo que es ficción en este juego» ahora menciona las leyendas y a los invitados.
- **Correcciones pedidas por la autora:**
  - En el final, parte del público parecía parado **encima de la carpa** pintada de la plaza. Se reacomodó la escena según el piso libre del fondo: la danza ocurre sobre el mosaico, la ronda queda delante de la iglesia, y los invitados frente a la carpa y al otro lado.
  - Al terminar el juego, el museo del pueblo **ya no tiene el cartel de CERRADO**: aparece con la puerta abierta e iluminada y el letrero «ABIERTO».
- **Apariencia:** **no tengo forma de verificar cómo se ven** estas personas. Llevan rasgos generales (gorra, lentes, audífonos, barba, colores) y se identifican por su nombre. Si me pasás un rasgo de cada uno, se ajustan en `herramientas/jefes.py`.

### 1c. Expansión: más cosas para hacer

**2 piezas nuevas** (ahora son **11 + el secreto**):
- **El cuchillo de palo del Viejo**, en la **finca Escuintla**. En la danza, el Viejo anda con fusil y cuchillo.
- **La cola del Tigre**, en el baúl del **semillero**. En la entrevista se cuenta que los niños le jalaban la cola.

**2 lugares nuevos:**
- **Finca Escuintla.** Se llega por la vereda de tierra al oeste del pueblo. Tiene ceiba, cafetal y casco viejo. Ahí están el caporal (personaje inventado), la carreta vieja y la **cinemática de la leyenda** de la imagen que «decidió quedarse» (tradición oral).
- **Escuela: semillero de la danza.** Es un interior y se entra por la puerta de la escuela, al noroeste. Ahí están las réplicas de las máscaras y dos cipotes que enseñan pasos.
- **Viaje rápido:** ahora tiene 10 destinos.

**4 minijuegos.** Antes de cada uno el juego pregunta «¿Jugar? Sí / Ahora no», para no interrumpir:
- **El reparto en rima,** con el Viejo después de entregarle su máscara. Son 5 rondas en las que eliges la terminación que rima. Los versos son inventados con los personajes del juego.
- **El ritmo «pochín, pochín»,** con el tamborero después de entregarle el tambor. Son 16 golpes a tiempo.
- **Los pasos del semillero.** Hay que repetir secuencias de flechas, de 3 a 6 pasos; con el teclado o tocando los botones. Al terminar te dicen dónde está la cola del Tigre.
- **La trivia del museo.** Es el kiosco de la sala 1: 8 preguntas sobre datos de la investigación. Con 6 aciertos o más ganas la **medalla «Guardián de la tradición»**.

**Cinemáticas:**
- **Intro de la víspera.** Antes de la partida nueva: el ensayo; el Tigre en la cueva, el Viejo en la quebrada y el tambor en la azotea; las leyendas en la noche; y Mar llega con su abuela.
- **La leyenda de la carreta en la finca:** bueyes, la carreta que se arruina y «dejémosle a San Juan Nonualco».
- **Derrota contra un jefe:**
  1. el jefe se ríe y Mar queda rendida;
  2. la abuela la anima;
  3. **«¿QUIERES SEGUIR?»**: Sí reinicia la pelea; No vuelve al pueblo.
- **Cómo verlas:** E o tocar la pantalla pasa de escena; Esc las salta.

**Comodidades:**
- **Flecha de objetivo.** Una flecha dorada señala el siguiente objetivo y arriba aparece qué hacer. Se apaga en Opciones.
- **13 logros.** Se ven con la tecla L o desde Opciones, y aparece un aviso al conseguir cada uno.

**Después del final:**
- **La noche del 3 de mayo:** el pueblo de noche con faroles y **pólvora** en el cielo (dato documentado), con su cumbia.
- **El escondite con Talaxte y Maldiorín:** se esconden detrás de árboles y ladran cuando estás cerca.
- **La pupusería abierta.**
- **El museo:** ya no tiene el cartel de CERRADO.

**Música.** Hay **3 cumbias originales en sonido 8 bits** compuestas para el juego (pueblo, feria y finca), al estilo de la cumbia salvadoreña: bajo tónica-quinta, güiro y acordeón con vibrato.
- **No copian** canciones de los Hermanos Flores, de Aniceto Molina ni de nadie: esas canciones tienen derechos de autor.
- Están etiquetadas como «original» y «recreación».

### 1d. Versión 0.6 (1 de diciembre de 2026)
- **Arreglo: Mar desaparecía después de vencer a un jefe** (se vio con el Cipitío). El parpadeo de «golpe recibido» quedaba congelado al ganar. Ahora solo parpadea durante la pelea y se limpia al terminar (`js/mundo.js`, `js/combate.js`).
- **La honda se dispara con P** (en el celular, con A). Durante una pelea, P no abre el panel de piezas. Se actualizaron todos los textos que decían «E».
- **Objetivos explicados.** El cuadro de arriba a la izquierda tiene dos líneas:
  - ★ la meta: «Llevale la máscara del Tigre al Tigre (Juanchi)», «Vencé al Cipitío en la cueva», «Llevá todo a la iglesia: la mayordoma empieza la danza»;
  - » el paso concreto desde donde estás: «Salí por el sur (abajo) hacia el escenario», «Entrá a la iglesia», «Volvé al pueblo por abajo», «Está aquí: seguí la flecha y presioná E para hablar».
  - La flecha lleva una etiqueta (Salida, Iglesia, Tigre...) y, cuando la meta cambia, aparece el aviso grande **«¡NUEVO OBJETIVO!»** con sonido.
- **Para qué sirve la iglesia.** Es donde arranca la danza: con las 11 piezas, la mayordoma pone todo en la mesa y da inicio a la fiesta. Además, la mesa muestra «Mesa de la danza: N de 11» y la mayordoma lleva la cuenta en «el libro de la mayordomía» y da pistas de lo que falta.
- **¿En qué vas a jugar?** Pantalla nueva después del logo, con dos tarjetas: *Computadora* o *Teléfono o tablet*. Marca lo detectado como sugerencia y recuerda la elección; se cambia en Opciones → Controles.
- **Pantalla adaptable** (`J.ajustar`, `estilo.css`):
  - *Computadora*: escala entera, sin controles en pantalla.
  - *Tablet o teléfono vertical*: el juego arriba y los controles en la franja de abajo (en vertical se sugiere girar para verlo más grande, pero ya no es obligatorio).
  - *Teléfono horizontal alargado*: controles en las franjas de los costados.
  - *Pantalla justa 16:9*: controles encima del juego, semitransparentes, y solo mientras se camina.
- **Créditos:** nueva sección «CÓDIGO» (HTML5, JavaScript y Canvas 2D; arte con Python + Pillow; sonido con Web Audio API). Sin logos de la universidad, por decisión de la autora.
- Subtítulos de sonido y avisos se movieron un poco más abajo para no chocar con el cuadro de objetivo.

### 1f. Ajustes del 1 de diciembre (publicado en GitHub Pages)
- **Orden de la aventura:** la abuela y la flecha mandan primero con el Viejo (su máscara la tiene la Siguanaba, en la quebrada) y después con el Tigre (el Cipitío está en la cueva, que se entra pasando la quebrada). Así ya no te mandan al Cipitío y te topás antes con la Siguanaba. El Tigre también avisa que en la quebrada sale la Siguanaba.
- **«Cómo se juega»:** pantalla de controles antes de empezar una partida nueva (versión teclado o versión táctil, según lo elegido). Se vuelve a ver con la tecla H o en Opciones → Ver controles. La ayuda de abajo, en los primeros 15 s, ahora dice: E hablar · P piezas/honda · M mapa · L logros · Esc opciones · H ayuda.
- **Sonido en el celular:** el audio se activa al *soltar* el dedo (touchend/pointerup/click), que es el gesto que aceptan los navegadores de celular, y se reactiva si quedó suspendido. En iPhone se pide la sesión de «reproducción» para que el interruptor de silencio no apague la música. Probado solo con emulación: falta confirmarlo en un teléfono real.
- **Botón LOGROS** en pantalla para teléfono y tablet (también aparece en «Cómo se juega»).
- **Créditos:** se quitó la sección de invitados especiales (siguen apareciendo en la fiesta final y en el museo) y la sección MÚSICA ahora lista las 6 canciones que suenan de verdad y dónde: «Tema principal», «Cumbia del pueblo», «Cumbia de la feria», «Cumbia de la finca», «Noche en el monte» y «Enfrentamiento con una leyenda». También se quitó la dedicatoria «En memoria de Techis y Komanche», por pedido de la autora.
- **Publicación:** repositorio `202601067-cmyk/Danza-del-venado` (ramas `main` y `gh-pages`), página https://202601067-cmyk.github.io/Danza-del-venado/ (hay que tener activado Settings → Pages).

### 1e. Versión de un solo archivo (para publicar)
- `python3 herramientas/un_archivo.py <carpeta>` arma un `index.html` único (unos 2,8 MB) con estilos, código, imágenes y fotos del museo incrustados. Sirve para Netlify Drop u otro sitio donde solo se pueda subir un archivo.
- Probado abierto solo, en una carpeta vacía: partida completa, museo con fotos, créditos y los 9 tamaños de pantalla, sin errores.
- **Publicar en Netlify:** entrar a app.netlify.com/drop (con cuenta gratis), arrastrar la carpeta que contiene ese `index.html` y luego cambiar el nombre del sitio en Site configuration → Change site name.

## 2. Probado y pendiente de probar

### Probado en la v0.6 (Chromium sin interfaz, Playwright, desde el zip, capturas revisadas)
- Partida completa en escritorio con la elección de dispositivo: con las 11 piezas el final NO arranca solo, el objetivo manda a la iglesia y la mayordoma inicia la danza; luego felicitación, créditos y museo. 0 errores.
- Selección de dispositivo y acomodo en 9 pantallas (emuladas): computadora 1280×720; computadora eligiendo táctil; iPhone 13 horizontal y vertical; Pixel 7 horizontal; Galaxy S8 horizontal; iPad horizontal y vertical; teléfono de 640×360. En todas, salvo la de 640×360 (modo «encima», a propósito), ningún control se superpone al juego; ninguno queda fuera de la pantalla.
- Jefes: con un golpe recibido justo antes de ganar, Mar sigue visible al terminar (se forzó el caso en la cueva). P dispara en la pelea sin abrir el panel; fuera de la pelea, P abre el panel.
- Pruebas anteriores repetidas desde el zip, todas sin errores: expansión (finca, cuchillo, pasos, cola, ritmo 16/16, escondite), los 3 jefes (10 a 12 s con el bot, pieza recogida), las 28 salidas y la derrota con «¿Quieres seguir?» (Sí y No, también en celular).
- **No probado todavía:** un teléfono y una tablet reales (todo lo táctil fue emulado), Firefox y Safari, y escuchar el audio.

### Probado en navegador (Chromium sin interfaz, con Playwright y capturas revisadas)
- **Partida completa automatizada en escritorio:** 0 errores de consola. Incluye:
  - hablar con los 10 NPC;
  - encontrar las 10 piezas, incluido el secreto;
  - activar 3 guiños;
  - entregar piezas a sus dueños y a la mayordoma, y ver la mesa;
  - ver los NPC con máscara después de la entrega;
  - lanzar el final, ver la felicitación y los créditos;
  - volver al pueblo, entrar al museo y abrir fichas con y sin foto.
- **Pruebas del paso 1 en escritorio:**
  - carga, título, «Continuar» tras recargar;
  - azotea, quebrada, cueva y viaje rápido.
- **Emulación de iPhone 13 en horizontal:**
  - joystick y botones;
  - panel de piezas con «×»;
  - diálogo de entrega con el botón A;
  - visor del museo con desplazamiento y botón Cerrar;
  - la cinemática.
- **Corregido después de la entrega (aviso de la autora):** la salida norte del pueblo hacia el **bosque** no se podía alcanzar caminando, porque el borde del mapa frenaba a Mar unos pixeles antes. Ya está arreglado.
  - Se agregó una prueba que camina con las flechas hacia **las 25 salidas** de todos los lugares: todas funcionan.
  - También se corrigió el letrero «CERRADO» del museo, que se salía de su cuadro.
- **Corregido durante las pruebas:**
  - Las fichas sin foto mostraban una imagen rota.
  - El visor podía quedar abierto.
  - Los nombres del panel salían cortados.
  - La ronda del final tapaba la danza.
  - Si se cerraba el juego justo al juntar las 9 piezas, al continuar no salía el final (ahora sale).

### Probado después de agregar jefes e invitados (Chromium con Playwright, capturas revisadas)
- **Partida nueva real:** la abuela entrega la honda en la presentación.
- **Los 3 combates con teclas reales,** jugados por un bot que dispara y se mueve en zigzag:
  - la pieza no existe antes de ganar, aparece después y se puede recoger;
  - el jefe no vuelve al regresar a la zona.
  - **Duración con el bot:** entre 11 y 14 s por jefe, en tres corridas seguidas y sin reintentos.
  - **Antes del ajuste** eran demasiado fáciles (unos 3 s) o injustos: la Siguanaba flotaba pegada a la orilla y el Cipitío aparecía encima de Mar.
- **Las 25 salidas,** caminando con las flechas.
- **Partida completa:** 0 errores de consola. Incluye la fiesta con los invitados visibles a los lados, los créditos y los invitados en el museo.
- **Emulación de iPhone 13:** la honda funciona con el botón A, y los corazones se movieron para que no los tapen los botones de arriba.

### Probado después de la expansión (Chromium con Playwright, capturas revisadas)
- **Partida nueva:** la intro se ve y luego llega al pueblo; la flecha de objetivo y el logro «Primer paso» funcionan.
- **Finca:**
  - el caporal habla;
  - la cinemática de la leyenda se ve y da su logro;
  - el cuchillo se encuentra.
- **Semillero:** la pregunta Sí/No funciona; los pasos se completaron jugando de verdad (el bot leyó la secuencia) y la cola se encuentra.
- **Ritmo:** el bot tocó 16 de 16 y obtuvo el logro.
- **Reparto y trivia:** se juegan hasta el resultado.
- **Después del final:** la noche con pólvora y el escondite completo con su logro.
- **Panel de logros y viaje rápido con 10 destinos.**
- **Partida completa con 11 piezas:** llega al final, la felicitación, los créditos y el museo, con 0 errores.
- **Derrota:** en escritorio «Sí» reinicia la pelea; en iPhone 13 emulado, «No» lleva al pueblo y los pasos se completan tocando la pantalla.
- **Salidas:** las **28** funcionan caminando, incluidas la finca y la escuela.
- **Combates:** siguen funcionando (unos 10–11 s con el bot).

### Falta probar
- **Un celular real:**
  - Safari de iOS y Chrome de Android;
  - tamaño del texto en la mano y rendimiento.
- **Firefox y Safari de escritorio.**
- **El audio al oído:** cómo suena la mezcla, sobre todo las cumbias nuevas y la música de pelea.
- **La duración real de una partida.** Con lo agregado probablemente pase de 15 minutos; los minijuegos y lo de después del final son opcionales.
- **Una persona real peleando con los jefes,** sobre todo en celular, para confirmar que la dificultad es justa.
- **Una partida manual de principio a fin para medir el tiempo real.** Por diseño debería durar entre 10 y 15 minutos: hay 9 piezas repartidas en 9 lugares y pantallas de carga de 3,5 s, pero no lo he cronometrado.
- **Publicación en GitHub Pages o itch.io** (paso 4).

## 3. Plan del juego (implementado)

### Piezas, escondites y quién da la pista
| Pieza | Escondite | Pista visual | Pista hablada |
|---|---|---|---|
| Máscara del Tigre | Cueva, sobre una piedra entre cristales | Brillo dorado | Tigre: «donde el rugido hace eco» |
| Máscara del Venado | Bosque, colgada de una rama | Astas entre ramas + brillo | Venado: «donde las flores blancas se abren de noche» |
| Máscara del Viejo | Quebrada, piedra seca de la orilla | Brillo | Viejo: «me fui a pescar» |
| Máscara de la Vieja | Su casa, dentro del cántaro grande | Tapadera torcida + brillo | Vieja: «donde se guarda el agua fresca» |
| Máscara de Talaxte | Casa del tamborero, bajo la hamaca | Media máscara asomando | Talaxte: siesta en una hamaca tras los tamales |
| Máscara de Maldiorín | Taller, colgada en la pared | La única con orejas de perro | Maldiorín y el abuelito |
| Tambor | Azotea, al sol | Brillo | Tamborero: «lugar alto con volcanes» |
| Fusil de palo | Escenario, sosteniendo el telón | Palo parado junto al escenario | Viejo |
| Arco de la Vieja | Patio de la abuela, levantando el tendedero | Arco entre la ropa | Vieja y abuela |
| ★ Pito de carrizo (secreto) | Quebrada, entre los carrizos | Silbido con subtítulo al acercarse | Abuelito: «el carrizo crece donde hay agua» |

### NPC
| NPC | Dónde está | Qué perdió |
|---|---|---|
| Abuela | Plaza | — |
| Tigre | Escenario de la función | Máscara |
| Venado | Gradas de la iglesia | Máscara |
| Viejo | Calle del este | Máscara y fusil |
| Vieja | Su casa | Máscara y arco |
| Talaxte y Maldiorín | Pasean por la plaza | Sus máscaras |
| Tamborero | Calle del oeste | Tambor |
| Abuelito | Taller | — |
| Mayordoma | Iglesia | — |

### Archivos de datos (para editar textos sin tocar el motor)
- `js/datos_juego.js`: piezas, NPC y todos los diálogos.
- `js/museo.js`: las fichas del museo.
- `js/final.js`: los créditos (`window.CREDITOS`).
- `js/datos_textos.js`: los datos de las pantallas de carga.

## 4. Decisiones tomadas
- **Danzantes sin máscara.** Aparecen con su traje y capucha, y la máscara vuelve al entregarla. Así cuadra con «los NPC NO tienen los objetos».
- **Doble entrega.** Las piezas se entregan a su dueño (momento c) o a la mayordoma. Las dos vías llenan la mesa de la iglesia.
- **La iglesia da inicio a la danza (v0.6).** El final ya no se lanza solo: con las 11 piezas hay que ir a la iglesia y hablar con la mayordoma. Cuadra con la investigación (la iglesia administra la danza y guarda las máscaras). La mesa muestra «Mesa de la danza: N de 11» y la mayordoma lleva la cuenta y da pistas.
- **Fotos del museo en HTML.** El museo muestra las fotos en un visor HTML y no dentro del lienzo pixelado, para que se vean nítidas y el texto largo se lea bien en celular. Las salas y los marcos sí son pixel art, con miniaturas de 96×62.
- **Versos del reparto inventados.** Usan los personajes del juego, no personas reales. El museo lo aclara.
- **«Juanchi».** Como no aparece en el PDF, el museo lo presenta como «apodo que usa el juego» (FICCIÓN DEL JUEGO).
- **Créditos con los nombres del equipo.** Se tomaron tal como vienen en la portada del PDF; se editan en `window.CREDITOS`. No se nombra a la docente. Los créditos no llevan logos de la universidad (decisión de la autora, 1 de diciembre); solo el nombre de la universidad en la sección PROYECTO.
- **Controles táctiles según la pantalla (v0.6).** Si caben en franjas fuera del juego (tablet, teléfono vertical, teléfonos alargados), se ven siempre y nunca tapan personajes, diálogos ni cinemáticas. En pantallas justas (16:9 exacto) van encima, semitransparentes, y solo mientras se camina.

## 5. Pendiente (paso 4)
- **Capítulo 5 del informe.** Necesito el PDF de la **guía del parcial** para seguir su estructura.
- **Pasos de publicación** en GitHub Pages e itch.io, con prueba del zip subido.
- **Pulido:**
  - cronometrar una partida;
  - ajustar el ritmo y equilibrar el volumen;
  - revisar textos;
  - quizá agregar «Reiniciar posición» si alguien se traba.
- **Créditos de las fotos.** El pie dice «archivo del proyecto de investigación»; si conocés el autor de cada foto, se cambia en `js/museo.js`.
- **El Word de concepto.** No llegó adjunto. No es indispensable, pero sirve para revisar.
- **Probar en un teléfono y una tablet reales.** Hasta ahora todo lo táctil se probó con emulación en Chromium.

## 6. Estructura
```
TigreVenado/
  index.html, estilo.css, LEEME.txt, AVANCE.md
  js/       motor, texto, audio, entrada, ui, juego, extras (logros, flecha, minijuegos, escondite, pólvora),
            cinematicas, combate, mundo, final, museo, escenas, main + datos_extra
            + datos (fuente, manifiesto, pueblo, zonas, textos, juego)
  assets/img/     sprites, retratos, piezas, siluetas, tiles, objetos, interiores, salas, fondos, logos
  assets/museo/   11 fotos reales optimizadas (solo se usan en el museo)
  herramientas/   Python + Pillow: pal, fuente, px, personajes, elenco, jefes, retratos, mascaras, pueblo,
                  interiores, final_arte, fondos, logos, kit, manifiesto
  arte_kit/       vistas previas ×2, ×3 y ×4, mapa anotado, elenco, retratos, piezas, interiores
  docs/notas_investigacion.md
```
**Para regenerar el arte**, desde `herramientas/`:
```
python3 personajes.py ../assets/img
python3 elenco.py ../assets/img
python3 -c "import retratos; retratos.generar_paso2('../assets/img')"
python3 interiores.py ../assets/img
python3 jefes.py ../assets/img
python3 extra_arte.py ../assets/img
python3 final_arte.py
python3 manifiesto.py
```

---

## 7. Texto exacto para continuar en otro chat
Pegá esto en un chat nuevo. Adjuntá el zip más reciente, este `AVANCE.md`, el PDF de la investigación y **la guía del parcial** (y el Word de concepto si lo tenés).

> Actuá como director de arte y desarrollador sénior de videojuegos web retro (HTML5, JavaScript y Canvas 2D), experto en pixel art y diseño para celular. Es mi parcial final de Digitalización en Contexto, con entrega el jueves 3 de diciembre de 2026, y el público tiene de 17 a 22 años. Te adjunto el proyecto `TigreVenado` en zip, su `AVANCE.md`, el PDF de mi investigación y la guía del parcial. Leé el AVANCE completo y `docs/notas_investigacion.md` antes de tocar nada, y respetá sus reglas:
> - paleta de 32 colores;
> - fuente bitmap propia;
> - arte generado con Python + Pillow en `herramientas/`;
> - archivos .js clásicos sin módulos, sin `fetch` ni `getImageData`, abriendo con doble clic;
> - personas reales solo en el museo y con su fuente;
> - música etiquetada como recreación.
>
> Los pasos 1 a 3 están terminados (versión 0.6), junto con:
> - los jefes de leyenda con la honda;
> - los invitados especiales;
> - la expansión: finca, semillero, 11 piezas, minijuegos, logros, cinemáticas, noche del 3 de mayo y cumbias originales;
> - la v0.6: elegir dispositivo, controles adaptables, objetivos con paso concreto, la iglesia como inicio de la danza y la honda con P.
>
> Hacé el **PASO 4**:
> 1. pulido y pruebas (partida completa en navegador con capturas, distinguiendo escritorio de celular);
> 2. pasos de publicación en GitHub Pages e itch.io;
> 3. el **capítulo 5 del informe** según la guía del parcial.
>
> Al terminar, entregame el zip final y un AVANCE.md actualizado.
