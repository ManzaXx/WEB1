# Nevera vacía · landing

**Misión M5 · Pixel Perfect** (U5 · Tailwind CSS), Web Development I.
Autor: Pablo Manzanedo.

La landing page de mi propio proyecto, **Nevera vacía**: la app de las misiones M2, M3 y M4 que te dice qué cocinar con lo que te queda en la nevera. Está maquetada con **Tailwind CSS v4** en configuración CSS-first (`@import "tailwindcss"` + `@theme`, sin `tailwind.config.js`). Es mobile-first, tiene modo oscuro con `dark:` y tokens propios, y trae un probador real: escribes tus ingredientes y te ordena las recetas por cuánto los aprovechan.

## Cómo probarlo

```bash
cd Tema5/Pixel_Perfect
npm install
npm run dev        # http://localhost:5173
npm run build      # build de producción en dist/
npm run preview    # sirve el build
npm run format     # ordena las clases con prettier-plugin-tailwindcss
```

La fuente (Nunito) viene del paquete `@fontsource-variable/nunito`, y las fotos y el vídeo de la página están en `public/`. El probador busca en **TheMealDB** (necesita internet); sin conexión, enseña unas recetas de muestra locales, así que la página nunca se queda vacía.

## Estructura

```
Pixel_Perfect/
├── index.html              ← lang="es", meta viewport y el script que pone .dark antes de pintar
├── vite.config.js          ← plugin oficial @tailwindcss/vite (no hay tailwind.config.js)
├── package.json            ← tailwindcss y @tailwindcss/vite en devDependencies
├── .prettierrc             ← prettier-plugin-tailwindcss con tailwindStylesheet apuntando a src/index.css
├── docs/creditos.json      ← origen, autor y licencia de cada foto y del vídeo
├── public/
│   ├── img/                ← 9 fotos de Wikimedia Commons (licencias CC)
│   └── video/              ← un clip de 6 s en bucle, con su póster
└── src/
    ├── index.css           ← @import "tailwindcss", @custom-variant dark y @theme con todos los tokens
    ├── main.jsx
    ├── App.jsx             ← estado compartido del probador (texto + solo vegetarianas)
    ├── components/         ← Boton (reutilizable), Cabecera, BotonTema, Hero, Probador, TarjetaReceta, ComoFunciona, Funciones, Preguntas, Cierre, Pie
    ├── api/mealdb.js       ← red: peticiones a TheMealDB con caché en memoria y cancelación (AbortController)
    ├── hooks/useRecetas.js ← espera a que dejes de escribir (400 ms), busca y da la fase: cargando, refrescando, listo o error
    ├── data/               ← diccionario español → inglés, recetas de muestra (sin conexión) y créditos
    ├── logic/mealdb.js     ← lógica pura: traducir, juntar resultados, % y lo que falta
    ├── logic/buscar.js     ← normaliza lo que escribes (tildes, plurales) y busca en las recetas de muestra
    └── logic/cn.js         ← cn() = clsx + tailwind-merge, con los tokens propios registrados
```

### Orden de la página

Sigue lo que se pregunta quien llega:

1. **Hero**: qué es.
2. **Probador** (`¿qué te queda?`): déjame probarlo. El botón del hero salta aquí.
3. **Pasos** (`de la nevera al plato`): cómo se usa.
4. **Funciones** (`lo que hace por ti`): qué más hace.
5. **Preguntas**: las dudas.
6. **Cierre** (`ábrela entera`): qué hago ahora.

La navegación sigue el mismo orden.

## Datos reales: TheMealDB

El probador usa la misma API que la app de las misiones M2 y M3, [TheMealDB](https://www.themealdb.com/api.php):

1. **Traducción.** Escribes en español («huevos, patatas»). [`data/diccionario.js`](src/data/diccionario.js) traduce unos 50 ingredientes, todos comprobados contra `list.php?i=list`. Cada palabra busca **todas sus variantes**, porque la API guarda «Egg» y «Eggs» como dos ingredientes distintos (111 y 101 recetas). Lo que no está en el diccionario se busca tal cual, por si lo escribes en inglés. Debajo del campo sale qué se está buscando («Busco en inglés: Egg, Eggs, Potatoes…»).
2. **Búsqueda.** Hay una petición `filter.php?i=` por variante, todas a la vez (`Promise.all`). Luego se juntan y se ordenan por cuántos de tus ingredientes usa cada receta. Con «Solo vegetarianas» se cruzan con `filter.php?c=Vegetarian` y `?c=Vegan`.
3. **Detalle.** De las 10 que más usan se pide `lookup.php`. Con eso se calcula el % de la receta que ya tienes (sal, pimienta, agua y aceite no cuentan) y lo que falta, en español cuando se conoce. Se enseñan las 3 mejores, con su foto `/medium` de la API y un enlace a la receta.
4. **Estados.** Se busca cuando dejas de escribir (400&nbsp;ms) y cada búsqueda cancela la anterior (`AbortController`):
   - mientras carga por primera vez salen tres huecos con la forma de las tarjetas;
   - cuando se refresca, la lista vieja se atenúa (`aria-busy`) en vez de desaparecer;
   - si un ingrediente no saca nada, lo dice («No encuentro recetas con «kiwi». Prueba a escribirlo en inglés.»);
   - **sin conexión**, avisa, enseña las recetas de muestra locales y ofrece «Reintentar».

Los nombres de las recetas se quedan en inglés, como los da la API, y un texto bajo los resultados lo avisa.

## Configuración CSS-first (Tailwind v4)

Todo el sistema de diseño vive en [`src/index.css`](src/index.css):

```css
@import "tailwindcss";
@import "@fontsource-variable/nunito";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Nunito Variable", ui-rounded, …;
  --color-limon: #ffd249;  --color-chicle: #ffc4ef;  /* … */
  --spacing-margen: clamp(1rem, 0.4rem + 2.4vw, 2rem);
  --radius-iman: 1.75rem;
  --animate-subir: subir 0.9s var(--ease-cartel) both;
  @keyframes subir { … }
}

@utility retraso-* {
  animation-delay: calc(--value(integer) * 1ms);
}
```

No hay `tailwind.config.js` ni `postcss.config.js`: Tailwind entra como plugin de Vite (`@tailwindcss/vite`) y cada variable de `@theme` genera su utilidad (`bg-limon`, `px-margen`, `rounded-iman`, `animate-subir`…). Además queda disponible como variable CSS nativa (`var(--color-limon)`). La utilidad propia `retraso-*` está hecha con la directiva `@utility` de v4: `motion-safe:retraso-90` da `animation-delay: 90ms` y funciona con variantes como cualquier utilidad de serie.

## Sistema de diseño (tokens propios en `@theme`)

| Token | Utilidad | Para qué |
|---|---|---|
| `--font-display` | `font-display` | Una sola familia redondeada (Nunito), como las letras imantadas de una nevera |
| `--text-cartel`, `--text-titulo`, `--text-frase` | `text-cartel`, `text-titulo`, `text-frase` | Tres tamaños fluidos con `clamp()`, cada uno con su interlineado y tracking. Con `text-lg` y `text-base` de serie son **5 tamaños en toda la página** |
| `--color-limon`, `leche`, `chicle`, `hielo`, `naranja` | `bg-limon`… | Un color plano por sección, como imanes en la puerta |
| `--color-fucsia` | `bg-fucsia` | **Solo acciones**: botones y la pregunta abierta |
| `--color-tinta`, `--color-tostado` | `text-tinta`, `text-tostado` | Texto principal y secundario en claro |
| `--color-noche`, `noche-alta`, `*-noche`, `escarcha`, `ceniza` | `dark:bg-noche`… | La paleta del modo oscuro |
| `--spacing-margen`, `--spacing-seccion` | `px-margen`, `py-seccion` | Los mismos márgenes laterales y el mismo aire vertical en todas las secciones. El margen es `max(clamp(…), (100% − 96rem) / 2)`: en pantallas enormes el contenido no pasa de 96rem y queda centrado, pero el fondo de color sigue llegando al borde |
| `--text-iman` | `text-iman` | Las letras magnéticas del pie |
| `--container-corta`, `--container-medida` | `max-w-corta`, `max-w-medida` | Anchos de lectura: 32 y 52 caracteres |
| `--radius-iman`, `--radius-iman-dentro` | `rounded-iman`, `rounded-iman-dentro` | Un radio para paneles, fotos y botones, y uno menor para lo que va dentro de un panel (campos, miniaturas), para que las esquinas sean concéntricas |
| `--ease-cartel` | `ease-cartel` | La curva de todas las entradas |
| `--animate-subir`, `--animate-aparecer`, `--animate-asomar`, `--animate-flotar` | `animate-*` | Las animaciones de entrada (bonus) |

El resto del espaciado usa la escala de serie (`gap-6`, `mt-12`…), que en v4 sale de `--spacing` (0.25rem). Los valores arbitrarios `[...]` quedan solo donde son datos y no diseño (las alturas distintas de cada letra del pie, el `aspect-[3/4]` de la foto). Todo lo que se repetía (radios interiores, anchos de lectura, retrasos, el tamaño de las letras) pasó a ser un token.

## Responsive mobile-first

Las clases sin prefijo son el móvil (360&nbsp;px) y los prefijos solo añaden cambios hacia arriba:

- **base (360&nbsp;px)**: todo en una columna. Cada receta del probador es una fila (foto pequeña + texto), los pasos y las funciones se apilan, el collage del cierre va a 2 columnas y las letras del pie se parten en «nevera» / «vacía».
- **`sm:` (640&nbsp;px)**: aparece el botón «probar ahora» en la cabecera, las recetas pasan a ser tarjetas en 2 columnas y el collage a 3.
- **`md:` (768&nbsp;px)**: aparecen los enlaces de la cabecera (`hidden md:flex`), los pasos se ponen en fila (`1fr 1fr 2fr`), las funciones pasan a 2 columnas y los enlaces del pie a 4.
- **`lg:` (1024&nbsp;px)**: las grids de 12 columnas (título + explicación en cada sección, hero, preguntas con el título `sticky`, cierre 5 + 7), las 3 recetas en fila y la grid bento de 6 columnas de las funciones.
- **Más de 96rem (1536&nbsp;px)**: el margen `px-margen` crece solo y el contenido se queda centrado.

Por qué estos cortes: el de `md:` es donde caben dos columnas de texto legibles, y el de `lg:` es donde cabe la composición de cartel (frase, foto y dato en la misma fila). No hace falta un corte propio en 1280: a esa anchura la grid de 12 columnas de `lg:` ya respira.

Lo comprobé a 360, 768 y 1280&nbsp;px, en los dos temas: sin scroll horizontal y con los objetivos táctiles de al menos 44&nbsp;px (`min-h-11`, `size-11`).

## Flexbox y Grid

Cada uno donde toca y **sin `position: absolute` en ningún sitio** (solo queda el `sr-only` de Tailwind, que es para lectores de pantalla). Lo que se superpone se hace con **grid stacking**: varias piezas en la misma celda (`col-start-1 row-start-1`).

- **Flexbox (una dimensión)**: la barra de navegación (`justify-between`); la fila de atajos del probador (`flex-wrap` + `justify-between`, con la casilla a la derecha); las fichas de ingredientes; la fila de cada favorita (foto, nombre y corazón con `flex-1` en medio); los botones del cierre; las letras del pie, alineadas abajo con `items-end` y de alturas distintas.
- **Grid (dos dimensiones)**:
  - las cabeceras de sección (título 7 + explicación 5) y las rejillas de 12 columnas del hero, las preguntas (4 + 8) y el cierre (5 + 7);
  - las recetas del probador (1 → 2 → 3 columnas);
  - los pasos, con `grid-cols-[1fr_1fr_2fr]`: el de cocinar ocupa el doble porque es lo único que lleva tiempo;
  - las funciones, una **bento asimétrica** de 6 columnas (la pieza del % ocupa 4 y las demás 2);
  - el collage de platos (2 → 3 columnas) y los enlaces del pie (2 → 4).
- **Grid stacking (superponer sin `absolute`)**:
  - la foto del hero y los dos platos-imán comparten una grid de 10 × 10: la foto ocupa las columnas 2-9 y cada imán dice en qué filas y columnas se pega;
  - en cada paso, la imagen (la nevera, las fichas o el vídeo), la duración y el botón de pausa ocupan la misma celda y se colocan con `self-*` y `justify-self-*`;
  - el «+» de las preguntas son dos barras en la misma celda; al abrir, una gira y queda un «−».

## Modo oscuro

- `@custom-variant dark (&:where(.dark, .dark *))`: el modo oscuro se activa con la clase `.dark` en `<html>`.
- El botón de la bombilla es **la luz de la nevera**: al apagarla se pasa a oscuro (`aria-pressed`). La elección se guarda en `localStorage`. Si no hay ninguna guardada, se usa la del sistema (`prefers-color-scheme`). Un script pequeño en `index.html` pone la clase **antes de pintar**, para que no destelle el tema equivocado.
- La etiqueta `<meta name="theme-color">` (el color de la barra del navegador en el móvil) cambia a la vez que el tema.
- **Con criterio, no invirtiendo colores.** En claro, cada sección es un imán de color con el texto en tinta. En oscuro, cada sección pasa a un casi negro teñido de su color (`chicle-noche`, `hielo-noche`…), y el color caramelo pasa a los títulos (`dark:text-chicle`). El fucsia sigue siendo solo para acciones, así que el botón principal se encuentra igual en los dos temas.
- **Contraste**: comprobé los pares con la fórmula WCAG de los apuntes. En claro, la tinta está entre 6,2:1 (sobre fucsia) y 16:1 (sobre hielo) y el `tostado` secundario entre 5,9:1 (limón) y 8,5:1 (leche). En oscuro, la `escarcha` (un blanco frío) está a más de 15:1 sobre `noche`, la `ceniza` a más de 8:1 y los títulos de color también aprueban: el fucsia a 5,5:1 sobre `fucsia-noche` y el chicle, el hielo y el limón por encima de 11:1. Los anillos de foco también cambian de color con el tema (`dark:focus-visible:outline-limon`…).

## Dirección visual

La idea: **la página es la puerta de la nevera**. Cada sección es un imán de un color plano y el título es un cartel enorme en minúsculas. La foto del hero es una nevera abierta de noche, con dos platos recortados en círculo y pegados como imanes. El pie es la marca escrita con letras magnéticas. El modo oscuro es «apagar la luz de la nevera».

Para no parecer una plantilla: no hay tarjetas de iconos, degradados, emojis ni bloques «hero + 3 features + testimonios». Cada sección tiene una composición distinta:

- los pasos como una barra de progreso con anchos reales;
- un probador que funciona de verdad;
- los pasos con lo que pasa en cada uno (la nevera, las fichas escritas, la sartén);
- las funciones enseñadas con un trozo de la interfaz real (una barra de %, sustitutos, una lista que se copia de verdad, un corazón que se marca);
- un acordeón de fichas;
- un collage de platos pegados como imanes;
- el logo construido con bloques.

Las fotos y el vídeo son reales, con licencia libre y con su crédito en el pie.

## Bonus: animación de entrada registrada en `@theme`

```css
@theme {
  --animate-subir: subir 0.9s var(--ease-cartel) both;
  --animate-aparecer: aparecer 0.7s var(--ease-cartel) both;
  @keyframes subir { from { transform: translateY(105%); } to { transform: translateY(0); } }
  @keyframes aparecer { from { opacity: 0; transform: translateY(1.5rem); } to { opacity: 1; transform: translateY(0); } }
}
```

- **`animate-subir`**: cada línea del `h1` sube desde detrás de su propia línea base. Cada línea es una máscara con `overflow-hidden` y la segunda lleva `[animation-delay:110ms]`.
- **`animate-aparecer`**: la frase, el botón y la foto del hero entran escalonados (`retraso-250`, `retraso-450`…).
- **`animate-asomar`**: cada receta nueva del probador entra en 250&nbsp;ms. Es corta porque responde a lo que escribes. Va con `key={receta.id}`, así que solo entra la receta que es nueva; las que ya estaban solo mueven su barra.
- A propósito, no hay una entrada igual en cada sección: hay un solo momento con intención (el cartel del hero) y lo demás está quieto y se lee al momento.
- Todas se escriben con **`motion-safe:`**. Con «reducir movimiento» en el sistema no se oculta ni se mueve nada, y el vídeo no arranca solo. Solo se animan `transform` y `opacity`; hasta la barra de % se rellena con `scaleX` y no con `width`.

## Accesibilidad

- HTML semántico: `header`/`nav`/`main`/`section`/`footer`, un solo `h1` y un `h2` por sección. También hay un enlace «Saltar al contenido».
- Foco visible en todo (`focus-visible:outline-3`) y todo se usa con teclado:
  - las preguntas son `<details>` nativos con `name` compartido (solo una abierta a la vez);
  - los atajos del probador y el corazón de favorita son botones de alternar (`aria-pressed`);
  - «Copiar lista» usa el portapapeles de verdad y confirma cambiando su texto.
- **Una sola región viva** en toda la página: un `role="status"` oculto (`sr-only`) que dice una frase corta («4 recetas. La mejor: Pisto, 50 %»). La lista entera no se vuelve a leer en cada tecla.
- El vídeo es decorativo (`aria-hidden`), pero se mueve solo más de 5&nbsp;s, así que tiene un botón de pausa con su `aria-label` (pauta WCAG 2.2.2). Con «reducir movimiento» no arranca.
- Los botones de solo icono llevan `aria-label` y las fotos llevan `alt`. La foto del hero lleva `fetchpriority="high"` y las de las recetas `loading="lazy"`.
- Los títulos usan `text-balance` y los párrafos `text-pretty`, para que no queden palabras sueltas al final.
- `touch-action: manipulation` quita el retraso del doble toque en el móvil.
- Los campos tienen 16&nbsp;px o más, así iOS no hace zoom.
- La selección de texto y la barra de desplazamiento usan la paleta (`::selection`, `scrollbar-color`), y el cursor del campo es fucsia (`caret-fucsia`).

## Componentes y orden de las clases

- **`<Boton>`** ([`src/components/Boton.jsx`](src/components/Boton.jsx)): al pulsarlo se encoge un poco (`active:scale-97`, 150&nbsp;ms) y al pasar el ratón se aclara (`hover:brightness-110`), sin saltar de sitio. El botón se escribe una vez, con las variantes `primario` y `secundario` y los tamaños `normal` y `grande`. Si recibe `href` es un `<a>` (navega); si no, un `<button>` (hace algo). Se usa en la cabecera, el hero, los ejemplos del probador, el cierre y el pie.
- **`cn()` = `clsx` + `tailwind-merge`** ([`src/logic/cn.js`](src/logic/cn.js)): deja pasar un `className` desde fuera sin conflictos. Como avisan los apuntes, `tailwind-merge` no conoce los tokens de `@theme`, así que se registran con `extendTailwindMerge` (`rounded-iman`, `text-frase`…). Por ejemplo, en los ejemplos del probador, `className="text-chicle dark:bg-chicle"` sustituye al `text-limon` y al `dark:bg-escarcha` de la variante `secundario`, en vez de sumarse.
- **Prettier con `prettier-plugin-tailwindcss`**: `npm run format` ordena las clases siempre igual. `tailwindStylesheet` apunta a `src/index.css`, para que conozca las clases propias.

## Créditos de las imágenes

Las 9 fotos y el vídeo son de Wikimedia Commons, con licencias CC BY / CC BY-SA. Su crédito completo (título, autor, licencia y enlace) está en el pie de la página y en [`docs/creditos.json`](docs/creditos.json). Ninguna se presenta como un producto propio: son platos y una nevera reales que ilustran la app.

## Uso de IA

Usé **Claude Code** (Claude Opus) como pareja de programación, igual que en las misiones anteriores.

**Qué pedí.** Le pasé los dos enunciados de la M5 (la rúbrica y la versión de «Hacia la Arena») y le pedí que mirara el PDF del tema para no usar cosas que no hemos visto. El prompt real fue:

> «vale vamos a ir con la mision 5. Te paso el enunciado de lo que tienes que hacer […] Tambien puedes mirar el pdf del tema para ver que cosas hemos visto y cosas que no para no poner cosas muy descabelladas. La haces y me actualizas el github de Web1»

La IA propuso hacer la landing de mi propio proyecto (Nevera vacía) y la idea de «la puerta de la nevera»: imanes de colores, modo oscuro como luz apagada y letras magnéticas. También propuso montarla con lo que vienen en los apuntes: Vite + React + `@tailwindcss/vite`, `@theme`, `@custom-variant dark`, `motion-safe:` y `sr-only`.

**Qué hizo la IA y qué cambiamos al revisarla.** El código lo generó la IA. Revisamos la página con capturas a 360, 768 y 1280&nbsp;px en los dos temas y con un inspector de diseño en el navegador. Con eso cambiamos:

- la frase del hero se quedaba fuera de la primera pantalla en escritorio: la subimos y bajamos un poco el tamaño del cartel;
- el cierre tenía un hueco enorme arriba a la izquierda (sobraba el `min-h`) y a 768&nbsp;px quedaba descompensado: ahora es de dos columnas desde `md:`;
- las bandas de funciones tenían el centro vacío en escritorio: ahora usan una grid de 6 + 4 + 2 con el detalle en medio;
- en móvil, las letras del pie salían diminutas, porque `flex-1` en una columna anula la altura: ahora `flex-1` es solo `md:flex-1`;
- los nombres de receta largos se cortaban con «…»: ahora hacen salto de línea;
- el texto claro del modo oscuro era un crema amarillento y lo cambiamos por un blanco frío («escarcha»);
- el interruptor apagado era casi invisible (contraste bajo) y ahora es sólido.

**Segunda pasada: mejorarla con las skills de diseño.** Después le pedí:

> «mejorala un poco con las skills que tienes instaladas de diseño pero centrate en que todo lo del enunciado esta para sacar buena nota»

Revisamos la página con las *Web Interface Guidelines* de Vercel y con el inspector de diseño, y tuvimos en cuenta lo que el corrector me señaló en la M4 (demasiadas regiones vivas, roles redundantes). Cambiamos:

- **sistema de diseño:** tokens nuevos (radio interior, anchos de lectura, letras del pie, margen con tope de 96rem) y la utilidad `@utility retraso-*` en lugar de los `[animation-delay:…]` sueltos;
- **sin hacks de posicionamiento:** ya no queda ningún `absolute`; los imanes del hero, el vídeo, el interruptor y el «+» usan grid stacking o flex;
- **componentes:** `<Boton>` con `cn()` (clsx + tailwind-merge con los tokens registrados), y Prettier con el plugin de Tailwind;
- **responsive:** el probador en dos columnas desde 768&nbsp;px, y el campo un paso más pequeño en tablet para que no se corte el texto;
- **accesibilidad:** una sola región viva con un resumen corto, pausa para el vídeo, `theme-color` que sigue al tema, `text-balance`, `loading="lazy"`, y `name` en los campos.

**Tercera pasada: ordenar las secciones.** Le dije que el hero me gustaba pero el resto no, y que usara las skills `impeccable` y `emil-design-eng`:

> «dale una vuelta a las interfaces la verdad ordenalas para que sean mas intuitivas osea la primera imagen esta guapa pero las demas paginas no me gustan nada como estan hechas»

La crítica que hicimos y lo que cambió:

| Antes | Después | Por qué |
| --- | --- | --- |
| El botón del hero saltaba al probador, pero antes salía «cómo va» | El probador va justo después del hero | La página promete «pruébala» y es lo siguiente que hay |
| Bloques de pasos que eran manchas de color vacías | Cada paso enseña lo que pasa (la nevera, las fichas, la sartén) | Un color sin contenido no explica nada |
| «y además…» con interruptores que solo pintaban la banda | Una bento asimétrica con un trozo de interfaz real por función | Nadie entendía qué encendía un interruptor que no hace nada |
| Un formulario final que repetía el probador | Un cierre con el enlace a la app, el comando para arrancarla y un collage de platos | Dos sitios para escribir ingredientes confundían |
| La misma entrada de 700&nbsp;ms en todas las secciones | Solo el hero tiene su momento; las recetas nuevas entran en 250&nbsp;ms | Un momento con intención, y la respuesta de la interfaz es corta |
| Botones que subían al pasar el ratón | `active:scale-97` al pulsar y se aclaran al pasar el ratón | Se nota que lo has pulsado y nada salta de sitio |
| Selección y barra de desplazamiento del navegador | Con los colores de la paleta | Las partes del navegador también llevan el diseño |

**Cuarta pasada: datos de TheMealDB.** Pregunté si se podían usar las fotos y los datos de la API de las otras misiones, y le dije que eligiera la mejor opción para la nota. Decidimos:

- la interfaz en español, con un diccionario que traduce para la API;
- los nombres de las recetas en inglés, como vienen;
- estados de carga, refresco, error y vacío;
- recetas de muestra locales si no hay conexión, para que quien lo corrija no vea nunca el probador vacío.

La red ([`api/mealdb.js`](src/api/mealdb.js)), la lógica pura ([`logic/mealdb.js`](src/logic/mealdb.js)) y el hook ([`hooks/useRecetas.js`](src/hooks/useRecetas.js)) van separados, como en la M3.

**Cómo lo verifiqué.** Con Playwright probé que:

- el probador trae recetas reales de TheMealDB (con «huevos, patatas, cebolla», 438 recetas) y avisa cuando un ingrediente no saca nada («kiwi»);
- **sin red** (con `fetch` roto a propósito) sale el aviso con las recetas de muestra, y «Reintentar» vuelve a la API;
- el estado vacío funciona y el límite de 5 ingredientes avisa;
- los atajos marcan el que está puesto (`aria-pressed`) y «Solo vegetarianas» filtra;
- «Copiar lista» copia y el corazón se marca y se desmarca;
- solo se abre una pregunta a la vez;
- el tema se guarda en `localStorage` y `theme-color` cambia con él;
- el botón del vídeo lo para y lo vuelve a poner;
- en la página hay **una** región viva y **ningún** elemento con `position: absolute`.

A 360, 768 y 1280&nbsp;px, en los dos temas, hay 0&nbsp;px de scroll horizontal. La consola no da errores, `npm run build` pasa y `npm run format:check` también.

**Qué entiendo.**

- Por qué en v4 no hay `tailwind.config.js`: cada variable de `@theme` crea su utilidad y además su variable CSS.
- Por qué `md:` significa «desde 768&nbsp;px hacia arriba» y no «solo en tablet».
- Por qué uso `@custom-variant dark` en vez de dejar solo `prefers-color-scheme`: así el usuario puede elegir y la elección se guarda.
- Cuándo uso flex y cuándo grid:
  - flex para filas o columnas sueltas, como los atajos del probador o la fila de una favorita;
  - grid cuando alineo filas y columnas a la vez, como las 12 columnas o la foto + texto de cada receta.
- Por qué las animaciones van con `motion-safe:` y solo tocan `transform` y `opacity`.
- Cómo se superponen piezas sin `absolute`: varias en la misma celda de una grid (grid stacking).
- Por qué hace falta `extendTailwindMerge`: sin él, `cn("rounded-iman", "rounded-full")` dejaría las dos clases y ganaría la que Tailwind escriba más abajo en el CSS.

## Autopsia

- **Lo que mejor salió:** el probador. Es la idea de la app metida en la landing: no hace falta explicarla, se prueba.
- **Lo que costó:** que el modo oscuro no fuera «invertir colores». Hubo que decidir sección a sección qué pasa a ser fondo y qué pasa a ser color de texto.
- **Lo que costó (2):** el vídeo dentro del grid stacking. La celda crecía hasta la altura natural del clip, y se arregló con una fila `minmax(0, 1fr)` (`grid-rows-1`) y una altura fija en cada tramo.
- **Lo que costó (3):** que el % tuviera sentido con datos reales. Las recetas de TheMealDB llevan sal, aceite y agua, que bajaban todos los porcentajes; ahora no cuentan, igual que en las recetas de muestra. Además «Egg» y «Eggs» son ingredientes distintos en la API, así que cada palabra busca todas sus variantes.
- **Lo que haría después:** tests de componentes con Testing Library (el probador y la lista de la compra), como me pidió el corrector en la M4.
