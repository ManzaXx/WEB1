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

No necesita red: la fuente (Nunito) viene del paquete `@fontsource-variable/nunito`, y las fotos y el vídeo están en `public/`.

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
    ├── components/         ← Boton (reutilizable), Cabecera, BotonTema, Hero, ComoFunciona, Probador, Funciones, Preguntas, Empezar, Pie
    ├── data/               ← recetas de muestra y créditos
    ├── logic/buscar.js     ← normaliza ingredientes y ordena las recetas por % aprovechado
    ├── logic/cn.js         ← cn() = clsx + tailwind-merge, con los tokens propios registrados
    └── hooks/useAparecer.js← IntersectionObserver para la animación de entrada de cada sección
```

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
| `--animate-subir`, `--animate-aparecer`, `--animate-flotar` | `animate-*` | Las animaciones de entrada (bonus) |

El resto del espaciado usa la escala de serie (`gap-6`, `mt-12`…), que en v4 sale de `--spacing` (0.25rem). Los valores arbitrarios `[...]` quedan solo donde son datos y no diseño (las alturas distintas de cada letra del pie, el `aspect-[3/4]` de la foto). Todo lo que se repetía (radios interiores, anchos de lectura, retrasos, el tamaño de las letras) pasó a ser un token.

## Responsive mobile-first

Las clases sin prefijo son el móvil (360&nbsp;px) y los prefijos solo añaden cambios hacia arriba:

- **base (360&nbsp;px)**: todo en una columna. La barra de pasos es vertical, el probador va de arriba abajo y las letras del pie se parten en «nevera» / «vacía».
- **`sm:` (640&nbsp;px)**: aparece el botón «probar ahora» en la cabecera.
- **`md:` (768&nbsp;px)**: aparecen los enlaces de la cabecera (`hidden md:flex`), la barra de pasos se pone en horizontal, el probador y el cierre pasan a dos columnas (6 + 6 y 5 + 7) y los enlaces del pie a cuatro.
- **`lg:` (1024&nbsp;px)**: las grids de 12 columnas del hero, el probador (ahora 7 + 5), las preguntas (con el título `sticky`) y las bandas de funciones.
- **Más de 96rem (1536&nbsp;px)**: el margen `px-margen` crece solo y el contenido se queda centrado.

Por qué estos cortes: el de `md:` es donde caben dos columnas de texto legibles, y el de `lg:` es donde cabe la composición de cartel (frase, foto y dato en la misma fila). No hace falta un corte propio en 1280: a esa anchura la grid de 12 columnas de `lg:` ya respira.

Lo comprobé a 360, 768 y 1280&nbsp;px, en los dos temas: sin scroll horizontal y con los objetivos táctiles de al menos 44&nbsp;px (`min-h-11`, `size-11`).

## Flexbox y Grid

Cada uno donde toca y **sin `position: absolute` en ningún sitio** (solo queda el `sr-only` de Tailwind, que es para lectores de pantalla). Lo que se superpone se hace con **grid stacking**: varias piezas en la misma celda (`col-start-1 row-start-1`).

- **Flexbox (una dimensión)**: la barra de navegación (`justify-between`); la **barra de pasos**, donde cada tramo crece según lo que dura (`grow-2`, `grow-3`, `grow-6`) y pasa de `flex-col` a `md:flex-row`; el interruptor de cada función (la bolita es un hijo flex que se desliza con `translate`); los chips de ejemplo (`flex-wrap`); cada banda de función en móvil; las letras del pie, alineadas abajo con `items-end` y de alturas distintas.
- **Grid (dos dimensiones)**: las rejillas de 12 columnas del hero, el probador (6 + 6 → 7 + 5), las preguntas (4 + 8), el cierre y las bandas de funciones en escritorio (6 + 4 + 2); cada fila de receta (`grid-cols-[4.5rem_1fr]`: foto + texto); el selector de dieta (`grid-cols-2`); los enlaces del pie (2 → 4 columnas).
- **Grid stacking (superponer sin `absolute`)**:
  - la foto del hero y los dos platos-imán comparten una grid de 10 × 10: la foto ocupa las columnas 2-9 y cada imán dice en qué filas y columnas se pega;
  - en el tramo de «cocinar», el vídeo, la duración y el botón de pausa ocupan la misma celda y se colocan con `self-*` y `justify-self-*`;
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
- frases con interruptores;
- un acordeón de fichas;
- la ventana de la app ya abierta;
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
- **`animate-aparecer`**: las piezas de cada sección entran al hacer scroll, escalonadas (90&nbsp;ms entre piezas). El hook `useAparecer` (IntersectionObserver) decide cuándo se pone la clase.
- Todas se escriben con **`motion-safe:`**. Con «reducir movimiento» en el sistema no se oculta ni se mueve nada, y el vídeo no arranca solo. Solo se animan `transform` y `opacity`; hasta la barra de % se rellena con `scaleX` y no con `width`.

## Accesibilidad

- HTML semántico: `header`/`nav`/`main`/`section`/`footer`, un solo `h1` y un `h2` por sección. También hay un enlace «Saltar al contenido».
- Foco visible en todo (`focus-visible:outline-3`) y todo se usa con teclado:
  - las preguntas son `<details>` nativos con `name` compartido (solo una abierta a la vez);
  - los interruptores son `button role="switch"` con `aria-checked`;
  - el selector de dieta usa radios reales.
- **Una sola región viva** en toda la página: un `role="status"` oculto (`sr-only`) que dice una frase corta («4 recetas. La mejor: Pisto, 50 %»). La lista entera no se vuelve a leer en cada tecla.
- El vídeo es decorativo (`aria-hidden`), pero se mueve solo más de 5&nbsp;s, así que tiene un botón de pausa con su `aria-label` (pauta WCAG 2.2.2). Con «reducir movimiento» no arranca.
- Los botones de solo icono llevan `aria-label` y las fotos llevan `alt`. La foto del hero lleva `fetchpriority="high"` y las de las recetas `loading="lazy"`.
- Los títulos usan `text-balance` y los párrafos `text-pretty`, para que no queden palabras sueltas al final.
- `touch-action: manipulation` quita el retraso del doble toque en el móvil.
- Los campos tienen 16&nbsp;px o más (iOS no hace zoom) y Enter envía el formulario final.

## Componentes y orden de las clases

- **`<Boton>`** ([`src/components/Boton.jsx`](src/components/Boton.jsx)): el botón se escribe una vez, con las variantes `primario` y `secundario` y los tamaños `normal` y `grande`. Si recibe `href` es un `<a>` (navega); si no, un `<button>` (hace algo). Se usa en la cabecera, el hero, los ejemplos del probador, el cierre y el pie.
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

**Cómo lo verifiqué.** Con Playwright probé que:

- el probador ordena bien (con «huevos, patatas, cebolla», la tortilla sale al 100&nbsp;%);
- el estado vacío funciona y el límite de 5 ingredientes avisa;
- el formulario final lleva el texto y la opción vegetariana al probador y le pone el foco;
- los interruptores cambian `aria-checked`;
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
  - flex para filas o columnas sueltas, como la barra de pasos, que reparte el ancho con `grow`;
  - grid cuando alineo filas y columnas a la vez, como las 12 columnas o la foto + texto de cada receta.
- Por qué las animaciones van con `motion-safe:` y solo tocan `transform` y `opacity`.
- Cómo se superponen piezas sin `absolute`: varias en la misma celda de una grid (grid stacking).
- Por qué hace falta `extendTailwindMerge`: sin él, `cn("rounded-iman", "rounded-full")` dejaría las dos clases y ganaría la que Tailwind escriba más abajo en el CSS.

## Autopsia

- **Lo que mejor salió:** el probador. Es la idea de la app metida en la landing: no hace falta explicarla, se prueba.
- **Lo que costó:** que el modo oscuro no fuera «invertir colores». Hubo que decidir sección a sección qué pasa a ser fondo y qué pasa a ser color de texto.
- **Lo que costó (2):** el vídeo dentro del grid stacking. La celda crecía hasta la altura natural del clip, y se arregló con una fila `minmax(0, 1fr)` (`grid-rows-1`) y una altura fija en cada tramo.
- **Lo que haría después:** tests de componentes con Testing Library (el probador y el formulario final), como me pidió el corrector en la M4.
