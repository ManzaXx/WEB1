# WEB1 · Web Development I

Repositorio de las entregas de la asignatura **Web Development I** (3.º curso).
Autor: Pablo Manzanedo.

Los proyectos de los Temas 1 y 2 están hechos con **HTML, CSS y JavaScript puro**, sin frameworks; los de los Temas 3, 4 y 5 usan **React 19** (el del Tema 4, además, React Hook Form, Zod y TanStack Query; el del Tema 5, **Tailwind CSS v4**), y el del Tema 6 es una app de **Next.js 16** con App Router, Server Components y un API propio. Los del Tema 1 se prueban abriendo su `index.html` en el navegador (o con Live Server); los de los Temas 2, 3, 4 y 5 usan Vite como servidor de desarrollo (ver su README); el del Tema 4 necesita además su API local (`npm run api`); el del Tema 6 se arranca con `npm run dev` de Next.js y está desplegado en Vercel: **https://tu-sala.vercel.app**.

Cada tema tiene además una carpeta **`misionesClase/`** con los ejercicios propuestos de sus apuntes ya resueltos, y su README marca cuáles están hechos.

## Índice

| Tema | Proyecto | Carpeta | Descripción | Documentación |
|---|---|---|---|---|
| Tema 1 | **Cyber Memory** — Misión M1 · El Despertar del DOM | [`Tema1/El_Despertar_del_DOM/`](Tema1/El_Despertar_del_DOM/) | Juego de memoria (8 parejas) con estética de terminal: contador de intentos, cronómetro, reinicio y modo oscuro con la tecla `M`. | [README de la misión](Tema1/El_Despertar_del_DOM/README.md) |
| Tema 1 | **El oráculo de los números** | [`Tema1/Oraculo/`](Tema1/Oraculo/) | Ejercicio de adivinar un número secreto entre 1 y 100 con pistas «mayor/menor», validación de la entrada y contador de intentos. | — |
| Tema 2 | **Nevera vacía** — Misión M2 · Async Odyssey | [`Tema2/Async_Odyssey/`](Tema2/Async_Odyssey/) | Buscador de recetas por ingrediente con TheMealDB: `fetch` + `async/await`, módulos ES, `map/filter/reduce`, estados de carga/error/vacío y caché en `localStorage`. App Vite en JS puro. | [README de la misión](Tema2/Async_Odyssey/README.md) |
| Tema 3 | **Nevera vacía · React** — Misión M3 · Reactor Core | [`Tema3/Reactor_Core/`](Tema3/Reactor_Core/) | La nevera de la M2 en React 19 + Vite: llenas la nevera con hasta 5 ingredientes y salen primero las recetas que aprovechan más, con % de la receta, sustitutos, lista de la compra y favoritos. Custom hooks `useFetch` y `useLocalStorage` y tests con Vitest. | [README de la misión](Tema3/Reactor_Core/README.md) |
| Tema 4 | **Recetario de la Nevera** — Misión M4 · Full Contact Forms | [`Tema4/Full_Contact_Forms/`](Tema4/Full_Contact_Forms/) | Publica recetas con un formulario no controlado (React Hook Form) validado por un esquema Zod con refinamientos (vegana, fácil ≤ 45 min, sin repetidos) y listado de la comunidad con TanStack Query (filtros, invalidación, borrado). La respuesta del API también se valida con Zod y atrapa una receta corrupta (bonus). | [README de la misión](Tema4/Full_Contact_Forms/README.md) |
| Tema 5 | **Nevera vacía · landing** — Misión M5 · Pixel Perfect | [`Tema5/Pixel_Perfect/`](Tema5/Pixel_Perfect/) | Landing page de la app maquetada con Tailwind CSS v4 en configuración CSS-first (`@import` + `@theme`, sin `tailwind.config.js`): mobile-first, Flexbox y Grid, modo oscuro con `dark:` («apagar la luz de la nevera»), un probador que busca recetas reales en TheMealDB (con respaldo local sin conexión) y animaciones de entrada registradas en `@theme` (bonus). | [README de la misión](Tema5/Pixel_Perfect/README.md) |
| Tema 6 | **Tu sala** — Misión M6 · Boss Final: Next.js | [`Tema6/Boss_Final/`](Tema6/Boss_Final/) | App de Next.js 16 (App Router, TypeScript, Tailwind v4) para recorrer las obras de dominio público del Museo de Arte de Cleveland y colgar diez en tu propia sala: layouts anidados, rutas dinámicas `[slug]`, Server Components con `'use cache'`, un API propio (`/api/sala`, GET/POST/PATCH/DELETE con cookie `httpOnly`), `notFound()` y `error.tsx`, y la pared de cada obra pintada del tono del cuadro. 141 tests con Vitest y Testing Library. | [README de la misión](Tema6/Boss_Final/README.md) |
| Temas 1-4 | **Misiones de clase** | [`Tema1/misionesClase/`](Tema1/misionesClase/), [`Tema2/misionesClase/`](Tema2/misionesClase/), [`Tema3/misionesClase/`](Tema3/misionesClase/), [`Tema4/misionesClase/`](Tema4/misionesClase/) | Los ejercicios propuestos de los apuntes de cada tema, resueltos: Temas 1 y 2 en HTML + JS (uno por carpeta; el 12 y el 13 del Tema 2 con Vite y TypeScript) y Temas 3 y 4 en un proyecto Vite + React con un componente por ejercicio. | README de cada carpeta |

## Estructura del repositorio

```
WEB1/
├── README.md                      ← este índice
├── Tema1/
│   ├── El_Despertar_del_DOM/      ← Misión M1 (entrega principal del Tema 1)
│   │   ├── README.md              ← uso de IA, decisiones y autopsia
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── app.js
│   ├── Oraculo/                   ← ejercicio de práctica
│   │   ├── Index.html             ← incluye los estilos en <style>
│   │   └── app.js
│   └── misionesClase/             ← ejercicios de clase del Tema 1
├── Tema2/
│   ├── Async_Odyssey/             ← Misión M2 (app Vite en JS puro)
│   │   ├── README.md
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── docs/                  ← spec y plan de implementación
│   │   └── src/                   ← api.js, logic.js, render.js, main.js, style.css
│   └── misionesClase/             ← ejercicios de clase del Tema 2
├── Tema3/
│   ├── Reactor_Core/              ← Misión M3 (React 19 + Vite)
│   │   ├── README.md
│   │   ├── index.html
│   │   ├── package.json
│   │   └── src/                   ← App.jsx, components/, hooks/, api/, logic/, styles/
│   └── misionesClase/             ← ejercicios de clase del Tema 3
├── Tema4/
│   ├── Full_Contact_Forms/        ← Misión M4 (React + RHF + Zod + TanStack Query)
│   │   ├── README.md
│   │   ├── .env.example           ← VITE_API_URL (el .env real no se sube)
│   │   ├── api/semilla.json       ← datos de json-server, con una receta corrupta a propósito
│   │   ├── package.json
│   │   └── src/                   ← schemas/, services/, queries/, components/, logic/, styles/
│   └── misionesClase/             ← ejercicios de clase del Tema 4
├── Tema5/
│   └── Pixel_Perfect/             ← Misión M5 (React + Tailwind CSS v4)
│       ├── README.md
│       ├── package.json           ← tailwindcss y @tailwindcss/vite
│       ├── public/                ← fotos y vídeo con licencia libre (créditos en docs/)
│       └── src/                   ← index.css (@theme), components/, data/, logic/, hooks/
└── Tema6/
    └── Boss_Final/                ← Misión M6 (Next.js 16 + App Router + TypeScript)
        ├── README.md              ← rutas, frontera servidor/cliente, API, uso de IA y autopsia
        ├── package.json           ← next, react, zod, sharp, vitest
        ├── app/                   ← layouts anidados, coleccion/[slug], artistas/[slug], sala/, expo/[slug], api/sala/
        ├── components/            ← Server Components y 6 Client Components
        ├── lib/                   ← museo/ (red, Zod, 'use cache', color), sala/ (modelo, API, cookie), slug, expo
        └── tests/                 ← 141 tests (lógica, Route Handlers y componentes)
```

## Detalle por proyecto

### Tema 1 · Cyber Memory (M1 · El Despertar del DOM)

- **Archivos:** [`index.html`](Tema1/El_Despertar_del_DOM/index.html), [`styles.css`](Tema1/El_Despertar_del_DOM/styles.css), [`app.js`](Tema1/El_Despertar_del_DOM/app.js).
- **Contenidos del DOM trabajados:** selección con `querySelector`, creación de nodos con `createElement`, `classList` y `dataset`, modificación con `textContent` (nunca `innerHTML`), eventos con `addEventListener` y delegación en el tablero.
- **Uso de IA y autopsia:** están documentados en su [README](Tema1/El_Despertar_del_DOM/README.md), en los apartados «Uso de IA» y «Autopsia».
- **Historial:** el desarrollo por fases se puede seguir en los commits (HTML → CSS → JS → mejoras → revisión final).

### Tema 1 · El oráculo de los números

- **Archivos:** [`Index.html`](Tema1/Oraculo/Index.html) (estructura y estilos) y [`app.js`](Tema1/Oraculo/app.js) (lógica).
- **Qué hace:** genera un número secreto con `Math.random()`, valida que la entrada no esté vacía y esté entre 1 y 100, da pistas con `textContent`, cuenta los intentos y desactiva el botón al acertar.

### Tema 2 · Nevera vacía (M2 · Async Odyssey)

- **Archivos:** [`index.html`](Tema2/Async_Odyssey/index.html), [`package.json`](Tema2/Async_Odyssey/package.json) y, en `src/`, [`api.js`](Tema2/Async_Odyssey/src/api.js), [`logic.js`](Tema2/Async_Odyssey/src/logic.js), [`render.js`](Tema2/Async_Odyssey/src/render.js), [`main.js`](Tema2/Async_Odyssey/src/main.js) y [`style.css`](Tema2/Async_Odyssey/src/style.css).
- **Qué hace:** busca recetas por ingrediente en [TheMealDB](https://www.themealdb.com/api.php), las agrupa por letra inicial y, al pulsar una, muestra sus ingredientes y su preparación.
- **Contenidos trabajados:** `fetch` con `async/await`, `try/catch` y `response.ok`; `map`/`filter`/`reduce` para transformar los datos antes de pintarlos; módulos ES separados en API, lógica y render; estados de carga, error y vacío; caché en `localStorage` (bonus).
- **Cómo probarlo:** necesita Vite: `cd Tema2/Async_Odyssey`, `npm install` y `npm run dev`.
- **Uso de IA y autopsia:** están documentados en su [README](Tema2/Async_Odyssey/README.md), en los apartados «Uso de IA» y «Autopsia». El diseño y el plan de implementación están en [`docs/`](Tema2/Async_Odyssey/docs/).
- **Historial:** el desarrollo por fases se puede seguir en los commits (Vite → API → lógica → render y estados → estilos → caché → README).

### Tema 3 · Nevera vacía · React (M3 · Reactor Core)

- **Archivos:** [`src/App.jsx`](Tema3/Reactor_Core/src/App.jsx) (estado compartido), 14 componentes en [`src/components/`](Tema3/Reactor_Core/src/components/), los custom hooks [`useFetch`](Tema3/Reactor_Core/src/hooks/useFetch.js) y [`useLocalStorage`](Tema3/Reactor_Core/src/hooks/useLocalStorage.js), la red en [`src/api/`](Tema3/Reactor_Core/src/api/) y la lógica pura en [`src/logic/recetas.js`](Tema3/Reactor_Core/src/logic/recetas.js).
- **Qué hace:** con los ingredientes que tienes (hasta 5) pide a TheMealDB las recetas de cada uno en paralelo, las combina y las agrupa por cuántos de tus ingredientes usan. En el detalle enseña el % de la receta que puedes hacer, marca lo que ya tienes o puedes sustituir y copia la lista de la compra con lo que falta. Favoritos y nevera se guardan en `localStorage`.
- **Contenidos trabajados:** componentes pequeños con props y callbacks; estado mínimo levantado a `App` y todo lo demás derivado en el render; `useEffect` solo para sincronizar con la API, `localStorage`, el evento `storage` y `dialog.showModal()`, con `AbortController` y `removeEventListener` en la limpieza; listas con `key` estables; custom hooks (bonus); 16 tests de la lógica pura con Vitest (`npm test`).
- **Mejoras respecto a la M2:** cancelación de peticiones, errores de red / HTTP / datos distinguidos, caché con caducidad en su propio módulo y foco devuelto al cerrar el detalle.
- **Cómo probarlo:** `cd Tema3/Reactor_Core`, `npm install` y `npm run dev`.
- **Uso de IA y autopsia:** en su [README](Tema3/Reactor_Core/README.md).
- **Historial:** el desarrollo por fases se puede seguir en los commits (proyecto → red → lógica → hooks → componentes → detalle → estilos → README).

### Tema 4 · Recetario de la Nevera (M4 · Full Contact Forms)

- **Archivos:** el esquema Zod en [`src/schemas/receta.js`](Tema4/Full_Contact_Forms/src/schemas/receta.js), la capa de servicios en [`src/services/`](Tema4/Full_Contact_Forms/src/services/), los hooks de TanStack Query en [`src/queries/recetas.js`](Tema4/Full_Contact_Forms/src/queries/recetas.js), el formulario en [`src/components/FormularioReceta.jsx`](Tema4/Full_Contact_Forms/src/components/FormularioReceta.jsx) y el listado en [`src/components/Listado.jsx`](Tema4/Full_Contact_Forms/src/components/Listado.jsx).
- **Qué hace:** publicas una receta (nombre, autor, categoría, dificultad, raciones, minutos, vegana, ingredientes dinámicos y pasos) y aparece en el listado de la comunidad, que se filtra por categoría y deja borrar. Vista previa en vivo con los campos que ya están listos y sugerencias de ingredientes de la comunidad.
- **Contenidos trabajados:** formulario no controlado con `register`, `useFieldArray` y `useWatch` (sin `Controller`); un único esquema Zod con mensajes propios, `superRefine`/`refine` con `path` y `when`, conectado con `zodResolver`; `useQuery` con una fábrica de claves jerárquicas, `useMutation` con `invalidateQueries`, `AbortSignal` y reintentos con criterio; estados de carga, refresco, error, vacío y éxito; `safeParse` de la respuesta del API (bonus); `.env` con `.env.example`; 17 tests con Vitest.
- **Cómo probarlo:** `cd Tema4/Full_Contact_Forms`, `npm install`, copiar `.env.example` como `.env`, `npm run api` en una terminal y `npm run dev` en otra.
- **Uso de IA y autopsia:** en su [README](Tema4/Full_Contact_Forms/README.md), que también explica qué se aplicó de la corrección de la M3.
- **Historial:** el desarrollo por fases se puede seguir en los commits (proyecto → esquema Zod → servicios y queries → formulario → listado → estilos → ajustes → README).

### Tema 5 · Nevera vacía · landing (M5 · Pixel Perfect)

- **Archivos:** los tokens del sistema de diseño en [`src/index.css`](Tema5/Pixel_Perfect/src/index.css) (`@import "tailwindcss"`, `@custom-variant dark` y `@theme`), las secciones en [`src/components/`](Tema5/Pixel_Perfect/src/components/) y la búsqueda del probador en [`src/logic/buscar.js`](Tema5/Pixel_Perfect/src/logic/buscar.js).
- **Qué hace:** presenta la app de las misiones anteriores como si fuera la puerta de la nevera: cada sección es un imán de un color plano, con un cartel enorme y una foto real de una nevera de noche. Tiene un probador donde escribes en español lo que te queda; se traduce, se busca en TheMealDB (la API de la M2 y la M3) y te ordena las recetas por % aprovechado, y el modo oscuro es «apagar la luz de la nevera».
- **Contenidos trabajados:**
  - configuración CSS-first de Tailwind v4 con tokens propios de color, tipografía, espaciado, radio, curva y animación;
  - mobile-first con `sm:`/`md:`/`lg:`, comprobado a 360, 768 y 1280&nbsp;px;
  - Flexbox para filas y columnas sueltas (la barra de pasos reparte el ancho con `grow`) y Grid de 12 columnas para las composiciones;
  - `dark:` con una paleta oscura propia y el contraste comprobado en los dos temas;
  - un componente `<Boton>` con `clsx` + `tailwind-merge`, grid stacking en lugar de `position: absolute`, y Prettier con el plugin de Tailwind;
  - `motion-safe:`, `sr-only` y foco visible;
  - bonus: `@keyframes` registrados como `animate-subir` y `animate-aparecer` en `@theme`.
- **Cómo probarlo:** `cd Tema5/Pixel_Perfect`, `npm install` y `npm run dev`.
- **Uso de IA y autopsia:** en su [README](Tema5/Pixel_Perfect/README.md).
- **Historial:** el desarrollo por fases se puede seguir en los commits (proyecto y tokens → datos y lógica → cabecera y hero → secciones → pie y créditos → README).

### Tema 6 · Tu sala (M6 · Boss Final: Next.js)

- **Archivos:** las rutas en [`app/`](Tema6/Boss_Final/app/) (layouts anidados en [`coleccion/`](Tema6/Boss_Final/app/coleccion/layout.tsx) y [`sala/`](Tema6/Boss_Final/app/sala/layout.tsx)), el API propio en [`app/api/sala/`](Tema6/Boss_Final/app/api/sala/route.ts), los datos del museo en [`lib/museo/`](Tema6/Boss_Final/lib/museo/) y la lógica de la sala en [`lib/sala/modelo.ts`](Tema6/Boss_Final/lib/sala/modelo.ts).
- **Qué hace:** buscas en la colección de dominio público del Museo de Arte de Cleveland, abres una obra (su pared toma el tono predominante del cuadro) y la cuelgas en tu sala, donde caben diez. Ahí las ordenas, les escribes una nota para la cartela, las recorres en una visita guiada y compartes la exposición con un enlace.
- **Contenidos trabajados:**
  - App Router con layouts anidados y rutas dinámicas `[slug]` con `await params`, `generateStaticParams`, `generateMetadata` y redirección al slug canónico;
  - Server Components por defecto y solo 5 Client Components interactivos, cada uno con su justificación;
  - Route Handlers con GET/POST/PATCH/DELETE y códigos 200/201/204/400/404/409/413/415/422/502, validados con Zod, sobre una cookie `httpOnly`;
  - fetch en el servidor con `'use cache'` + `cacheLife` (Cache Components de Next 16), `<Suspense>`, `notFound()`, `loading.tsx` y `error.tsx` por sección;
  - bonus: tests con Vitest y Testing Library (lógica con casos límite, los Route Handlers con `NextRequest` y los componentes interactivos) y despliegue en Vercel.
- **Cómo probarlo:** `cd Tema6/Boss_Final`, `npm install` y `npm run dev`; `npm test` para los tests.
- **Uso de IA y autopsia:** en su [README](Tema6/Boss_Final/README.md), con la supervisión del agente (qué le pedí, dónde se equivocó y cómo lo detecté).
- **Historial:** el desarrollo por fases se puede seguir en los commits (proyecto → datos → API → cambio de museo y diseño → rutas → color → tests → revisión → README).

### Misiones de clase

Cada tema tiene una carpeta `misionesClase/` con un README que lista los ejercicios propuestos del tema y las misiones de clase (code review, boss fights, retos del cuaderno). Cada ejercicio se subirá en su propia subcarpeta y se marcará en la lista.

## Guía rápida para la corrección

1. La entrega evaluable del Tema 1 es **[`Tema1/El_Despertar_del_DOM/`](Tema1/El_Despertar_del_DOM/)**; su README contiene la explicación completa, el uso de IA y la autopsia.
2. [`Tema1/Oraculo/`](Tema1/Oraculo/) es un ejercicio de práctica previo.
3. La entrega evaluable del Tema 2 es **[`Tema2/Async_Odyssey/`](Tema2/Async_Odyssey/)**; su README contiene la explicación, el uso de IA y la autopsia.
4. La entrega evaluable del Tema 3 es **[`Tema3/Reactor_Core/`](Tema3/Reactor_Core/)**; su README contiene los componentes, el estado, los efectos, el uso de IA y la autopsia.
5. La entrega evaluable del Tema 4 es **[`Tema4/Full_Contact_Forms/`](Tema4/Full_Contact_Forms/)**; su README contiene el formulario, el esquema Zod, las queries, el bonus, el uso de IA y la autopsia.
6. La entrega evaluable del Tema 5 es **[`Tema5/Pixel_Perfect/`](Tema5/Pixel_Perfect/)**; su README contiene los tokens de `@theme`, el responsive, Flexbox y Grid, el modo oscuro, el bonus, el uso de IA y la autopsia.
7. La entrega evaluable del Tema 6 es **[`Tema6/Boss_Final/`](Tema6/Boss_Final/)**; su README contiene las rutas, la frontera servidor/cliente, el API propio, el data fetching, los tests, el uso de IA y la autopsia.
8. Las carpetas `TemaN/misionesClase/` son ejercicios de clase, no entregas de misión.
9. Las nuevas entregas se irán añadiendo en carpetas `TemaN/` y en la tabla del índice.
