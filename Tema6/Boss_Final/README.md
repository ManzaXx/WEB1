# Tu sala · Cuelga tu propia exposición

**Misión M6 · Boss Final: Next.js** — «Servidor y cliente, unidos por fin».

Una app de **Next.js 16 (App Router)** para recorrer las más de cuarenta mil obras de dominio público del **Museo de Arte de Cleveland**, colgar diez en tu propia sala, ordenarlas, escribirles una nota en la cartela, recorrerlas en una visita guiada y compartirlas con un enlace. La pared de cada obra se pinta del tono predominante del cuadro.

- **Producción (Vercel):** **https://tu-sala.vercel.app**
- **Stack:** Next.js 16.5 · React 19 · TypeScript · Tailwind CSS v4 · Zod 4 · sharp · Vitest 5 + Testing Library.

## Despliegue

En Vercel, como proyecto `tu-sala` **conectado a este repositorio de GitHub**: cada push a `main` despliega en producción y cada rama tiene su vista previa. Ajustes del proyecto:

- **Carpeta raíz:** `Tema6/Boss_Final` (el repositorio tiene una carpeta por tema).
- **Node.js 24.x**, el mismo que en local.
- **Comando para omitir el build:** `git diff HEAD^ HEAD --quiet -- .`. Si un push no toca esta carpeta (por ejemplo, un cambio en otro tema), Vercel no vuelve a construir la app.

No hace falta ninguna variable de entorno: `metadataBase` toma el dominio de `VERCEL_PROJECT_PRODUCTION_URL`, que pone Vercel.

## Cómo probarlo

```bash
cd Tema6/Boss_Final
npm install
npm run dev        # http://localhost:3000
npm test           # 141 tests con Vitest
npm run build      # build de producción (aquí se valida Cache Components)
```

No necesita claves ni variables de entorno: el API del museo es abierto y la sala se guarda en una cookie. Necesita Node 24 (lo pide Vitest 5).

## Qué se puede hacer

| Ruta | Qué es | Tipo |
| --- | --- | --- |
| `/` | Portada: el Turner del incendio del Parlamento, la pared de diez huecos con lo que ya has colgado y diez obras para empezar | Server Components + `<Suspense>` para tu sala |
| `/coleccion?q=&tipo=&pagina=` | Buscador con filtro por tipo (pintura, dibujo, grabado…) y paginación, todo en la URL | Server Component; el buscador es de cliente |
| `/coleccion/[slug]` | Ficha de una obra (`the-red-kerchief-135382`) con la pared de su color, cartela, descripción y «Más de este artista» | Ruta dinámica |
| `/artistas/[slug]` | Ficha de artista (`claude-monet-1844`) con su biografía y sus obras | Ruta dinámica |
| `/sala` | **Montaje** de tu exposición: título, orden, notas, descolgar (con deshacer), vaciar y enlace para compartir | Layout anidado + editor de cliente |
| `/sala/visita` | **Visita guiada** obra a obra, con flechas del teclado y la pared cambiando de color | Layout anidado + recorrido de cliente |
| `/expo/[slug]` | Exposición compartida (`luz-de-tarde--135382-125249`) que cualquiera puede ver sin cookie | Ruta dinámica |
| `/api/sala`, `/api/sala/[obraId]` | **Nuestro API** (Route Handlers) que usa la propia app | GET · POST · PATCH · DELETE |

## Estructura

```
Tema6/Boss_Final/
├── app/
│   ├── layout.tsx                 ← layout raíz: fuentes, cabecera, pie
│   ├── page.tsx                   ← portada
│   ├── error.tsx · global-error.tsx · not-found.tsx
│   ├── globals.css                ← sistema de diseño (@theme de Tailwind v4)
│   ├── coleccion/
│   │   ├── layout.tsx             ← layout anidado con el buscador persistente
│   │   ├── page.tsx · loading.tsx · error.tsx
│   │   └── [slug]/                ← page.tsx · loading.tsx · not-found.tsx
│   ├── artistas/[slug]/           ← page.tsx · loading.tsx · not-found.tsx
│   ├── sala/
│   │   ├── layout.tsx             ← layout anidado: pestañas Montaje / Visita guiada
│   │   ├── page.tsx · error.tsx
│   │   └── visita/page.tsx
│   ├── expo/[slug]/               ← page.tsx · loading.tsx · not-found.tsx
│   └── api/sala/
│       ├── route.ts               ← GET, POST, PATCH, DELETE de la sala
│       └── [obraId]/route.ts      ← GET, PATCH, DELETE de una pieza
├── components/                    ← 13 componentes (6 de cliente: los 5 interactivos y la pantalla de error)
├── lib/
│   ├── museo/                     ← peticion.ts (red pura) · esquemas.ts (Zod) · api.ts ('use cache') · color.ts
│   ├── sala/                      ← modelo.ts (lógica pura) · esquemas.ts · http.ts · servidor.ts · cliente.ts
│   └── slug.ts · expo.ts · texto.ts · cn.ts
└── tests/                         ← 9 ficheros, 141 tests
```

## App Router: rutas y layouts

- **Layouts anidados.** Tres niveles en dos ramas: raíz → `coleccion/layout.tsx` (el buscador se queda montado al ir de la búsqueda a una obra y volver, sin perder lo escrito) y raíz → `sala/layout.tsx` (las pestañas Montaje / Visita guiada).
- **Rutas dinámicas con `await params`.** `coleccion/[slug]`, `artistas/[slug]` y `expo/[slug]`. En Next 16 `params` es una promesa; se espera dentro de una función de la página (`obraDeParams`) que reutilizan la página y `generateMetadata`.
- **Slugs legibles con id al final** ([`lib/slug.ts`](lib/slug.ts)): `the-red-kerchief-135382`. Solo se usa el id para buscar; si el texto no coincide con el título actual se hace `permanentRedirect` a la URL canónica, así un enlace viejo o mal escrito sigue funcionando.
- **`generateStaticParams`** prerenderiza en el build las 11 obras enlazadas desde la portada; el resto se renderiza al visitarlas y queda cacheado.
- **`generateMetadata`** en cada ruta dinámica: título, descripción e imagen Open Graph de la obra.
- **`loading.tsx`, `error.tsx` y `not-found.tsx`** por sección, con su propio texto (no es lo mismo «esta obra no existe» que «este artista no existe»).

## Server vs Client: dónde está la frontera

Todo es Server Component por defecto. Solo llevan `'use client'` estos cinco componentes, y cada uno lo justifica en un comentario al principio:

| Componente | Por qué necesita el cliente |
| --- | --- |
| [`NavEnlace`](components/NavEnlace.tsx) | `usePathname()` para marcar la sección actual con `aria-current` al navegar sin recargar |
| [`Buscador`](components/Buscador.tsx) | Vive en un layout (que no recibe `searchParams`) y necesita `useSearchParams()` para mostrar lo buscado y conservar el filtro. Usa `<Form>` de Next, que también funciona sin JavaScript |
| [`BotonColgar`](components/BotonColgar.tsx) | Estado del botón y llamada a nuestro API (POST/DELETE) + `router.refresh()` |
| [`EditorSala`](components/EditorSala.tsx) | Reordenar, anotar, descolgar con deshacer y copiar el enlace: estado local optimista y llamadas a `/api/sala` |
| [`Visita`](components/Visita.tsx) | Obra actual, flechas del teclado y miniaturas para saltar |

Además están los límites de error (`error.tsx`, `EstadoError`), que en React siempre son de cliente.

**Cómo se cruzan los datos.** El servidor lee la cookie y pide al museo; el cliente recibe el estado ya pintado (sin parpadeo ni `useEffect` de carga). Por ejemplo, `EstadoColgar` (servidor) le pasa a `BotonColgar` (cliente) si la obra ya está colgada. Cuando el cliente cambia algo, llama al API y hace `router.refresh()`: los Server Components que leen la cookie (el contador de la cabecera) se vuelven a renderizar en el servidor.

**Protecciones.** `lib/museo/api.ts`, `lib/sala/http.ts` y `lib/sala/servidor.ts` importan `server-only`: si un componente de cliente los importara, el build fallaría. La cookie es `httpOnly`, así que el JavaScript del navegador no puede leerla ni escribirla: el único camino es nuestro API.

## Route Handlers: el API propio

[`app/api/sala/route.ts`](app/api/sala/route.ts) y [`app/api/sala/[obraId]/route.ts`](app/api/sala/[obraId]/route.ts). Los usan `BotonColgar` y `EditorSala` a través de [`lib/sala/cliente.ts`](lib/sala/cliente.ts).

| Método y ruta | Éxito | Errores |
| --- | --- | --- |
| `GET /api/sala` | `200` la sala con los datos de cada obra | `502` si el museo no responde |
| `POST /api/sala` `{ obraId, nota? }` | `201` + cabecera `Location: /api/sala/{obraId}` | `415` sin JSON · `400` JSON roto · `422` validación (con el campo exacto), obra inexistente o sin imagen de dominio público · `409` obra repetida o sala llena · `413` no cabe en la cookie · `502` museo caído |
| `PATCH /api/sala` `{ titulo }` | `200` | `415` · `400` · `422` (esquema estricto: rechaza campos de más) |
| `DELETE /api/sala` | `204` sin cuerpo | — |
| `GET /api/sala/{obraId}` | `200` la pieza, su posición y su obra | `400` id no válido · `404` no está colgada · `502` |
| `PATCH /api/sala/{obraId}` `{ nota?, posicion? }` | `200` | `400` · `404` · `415` · `422` (al menos uno de los dos) |
| `DELETE /api/sala/{obraId}` | `204` | `400` · `404` |
| Cualquier otro método | — | `405` con cabecera `Allow` (lo hace Next) |

Todos los errores tienen la misma forma, con un `codigo` estable para el cliente y un `mensaje` en español: `{ "error": { "codigo": "sala-llena", "mensaje": "Tu sala ya tiene 10 obras…", "campos"?: {…} } }`.

**Decisiones:**

- **El cliente solo manda el id.** Título, autor e imagen se comprueban en el museo antes de colgar (`obtenerObra`); no se fían de lo que llega.
- **Persistencia en una cookie** `httpOnly; SameSite=Lax; Secure` (en producción). En Vercel cada petición puede ir a una función distinta, así que guardar en memoria no sirve. La cookie da a cada visitante su propia sala sin base de datos. Con `SameSite=Lax`, un formulario de otra web no puede colgar cuadros en tu sala. Como tiene un tope de ~4&nbsp;KB, solo guarda lo que no se puede volver a pedir al museo (`[obraId, nota, colgadaEn]` en base64url), y el modelo comprueba que una sala llena con notas al máximo y con tildes sigue cabiendo (hay un test).
- **La lógica no sabe de HTTP.** [`lib/sala/modelo.ts`](lib/sala/modelo.ts) devuelve resultados (`{ ok: false, fallo: "sala-llena" }`) y el handler los traduce a códigos ([`lib/sala/http.ts`](lib/sala/http.ts)). Así se testea sin servidor.
- **Respuestas `Cache-Control: private, no-store`**: son datos de cada persona y ningún CDN debe guardarlos.
- **502 cuando falla el museo**: el fallo no es de quien llama ni de nuestro servidor, sino del de más allá.

```bash
curl -i -X POST http://localhost:3000/api/sala -H "Content-Type: application/json" -d '{"obraId":135382}'
# HTTP/1.1 201 Created · Location: /api/sala/135382 · Set-Cookie: tu-sala=…; HttpOnly; SameSite=lax
```

## Data fetching en el servidor

- **Red pura y testeable** ([`lib/museo/peticion.ts`](lib/museo/peticion.ts)). Distingue los tres casos que la interfaz trata distinto: un **404** del museo devuelve `null` y la página llama a `notFound()`; la **red caída, un 5xx o un timeout** (8&nbsp;s con `AbortSignal.timeout`) lanzan `ErrorMuseo` y lo recoge el `error.tsx` más cercano; un **JSON con otra forma** también lanza `ErrorMuseo`.
- **Zod en la frontera** ([`lib/museo/esquemas.ts`](lib/museo/esquemas.ts)), como en la M4. Valida y transforma la respuesta a un modelo en español. Las medidas de las imágenes llegan como texto y se convierten a número. Una obra rota en una lista se descarta sola en vez de tirar la búsqueda entera. Solo se aceptan imágenes del CDN del museo.
- **Cache Components (Next 16).** El proyecto nuevo trae `cacheComponents: true`: nada se cachea salvo lo que se marca. Las funciones de [`lib/museo/api.ts`](lib/museo/api.ts) llevan `'use cache'` + `cacheLife` (obras y artistas `days`, búsquedas `hours`, color de la pared `weeks`) y `cacheTag`. Así las obras entran en el HTML estático y el museo no recibe una petición por visita.
- **`<Suspense>` donde hay datos de petición.** Lo que lee `cookies()` o `searchParams` (el contador, tu sala, el estado del botón, los resultados de búsqueda) va en su propio `<Suspense>`, para que el resto de la página siga siendo estático (prerender parcial, ◐ en el build). `next build` comprueba que no quede ningún acceso fuera de un `<Suspense>`.
- **`notFound()` y el código de estado.** Las rutas dinámicas llaman a `notFound()` cuando el slug no trae id, cuando el museo responde 404 o cuando un enlace de exposición no tiene obras válidas, y se ve el `not-found.tsx` de esa carpeta. Con Cache Components, Next envía primero el esqueleto estático, así que en una URL que no se prerenderizó la respuesta ya ha empezado con `200` cuando se descubre que la obra no existe; Next añade `<meta name="robots" content="noindex">` (está en `node_modules/next/dist/docs/…/not-found.md`). Las URLs que no existen en absoluto sí dan `404`, y en nuestro API todos los códigos son exactos.
- **El color de la pared se calcula en el servidor.** `colorDeObra()` descarga la imagen pequeña, la reduce con `sharp` a 48×48 y [`tonoPredominante()`](lib/museo/color.ts) promedia el tono ponderando cada píxel por su croma, con media circular (la media de 350° y 10° es 0°, no 180°). El resultado se cachea semanas y llega al HTML como dos variables CSS. Si algo falla, la pared se queda neutra: es un adorno, no rompe la página.

## Lo que la hace redonda

- **La pared que cambia de color** con cada cuadro, en la ficha y al avanzar en la visita guiada.
- **Una sala con límite**: diez huecos. Elegir es parte del trabajo de comisario, y la portada lo enseña con la pared de diez huecos rellena con lo que ya has colgado.
- **La visita guiada** a pantalla completa, con tus notas como cartelas, flechas del teclado e Inicio/Fin.
- **Exposiciones compartibles sin base de datos**: el enlace lleva el título y el orden. Tus notas no viajan.
- **Deshacer al descolgar** (tres llamadas al API en orden: colgar, anotar y mover a su sitio) en lugar de pedir confirmación cada vez. Vaciar la sala, que borra todo, sí pide confirmación.
- **Actualizaciones optimistas**: el editor cambia al momento y, si el servidor dice que no, lo deshace y explica por qué.

## Sistema de diseño

En [`app/globals.css`](app/globals.css), configurado en CSS como en la M5 (`@import "tailwindcss"` + `@theme`, sin `tailwind.config.js`):

- **Color:** pared de yeso, tinta casi negra, carmín de señalética de museo solo para las acciones, y la sala a oscuras para «tu exposición». El contraste está anotado en cada token (tinta 16,1:1, secundario 8,2:1, carmín 6,4:1).
- **Tipografía:** Instrument Serif para los carteles e Instrument Sans para leer (con `next/font`, servidas desde el propio dominio). Escala fluida con `clamp()` y pocos tamaños muy separados.
- **Espacio y medidas:** un margen exterior, un ritmo entre secciones, el paspartú, el objetivo táctil de 44&nbsp;px (`size-toque`), anchos de lectura y proporciones de los huecos.
- **Movimiento:** una curva (`ease-museo`) y dos entradas registradas (`animate-colgar`, `animate-aparecer`) con la utilidad propia `retraso-*` para colgar las obras de un muro una detrás de otra. Solo se animan `transform` y `opacity`, siempre con `motion-safe:`, y con `prefers-reduced-motion` se apagan.

## Accesibilidad

Enlace para saltar al contenido, un `h1` por página, foco visible del color de la acción en todo, `aria-current` en la navegación, botones de icono con `aria-label` («Adelantar «The Red Kerchief»»), una sola región `role="status"` por zona que se vacía al volver a actuar, Enter en los formularios y Ctrl/⌘+Enter para guardar notas, campos de 16&nbsp;px o más (iOS no hace zoom), `lang="en"` en los textos del museo, `alt` en todas las imágenes y objetivos táctiles de 44&nbsp;px.

## Tests (Vitest + Testing Library): 141

`npm test`. Comprueban comportamiento, no implementación. Están separados en:

| Fichero | Qué comprueba |
| --- | --- |
| `slug.test.ts` | Tildes, eñes, títulos larguísimos cortados por palabra, ids inválidos (cero, con letras, demasiado largos, en medio) |
| `texto.test.ts` | Del HTML del museo a párrafos sin etiquetas ni scripts, entidades, recortes con `…` real |
| `museo-peticion.test.ts` | 404 → `null`, 5xx / red / JSON roto → `ErrorMuseo`, datos incompletos, imágenes de otros dominios, creador con rol de artista, paginación desde la URL, búsqueda con HTML, color (HSL, media circular, imagen gris, sin píxeles) |
| `sala-modelo.test.ts` | Colgar, repetida, sala llena, mover a los extremos y fuera de rango, notas al máximo, cookie manipulada o vacía, una sala llena con tildes cabe en 4&nbsp;KB, inmutabilidad |
| `api-sala.test.ts` | **Los Route Handlers de verdad** con `NextRequest`: cada código de la tabla de arriba, la cookie `HttpOnly`/`SameSite`, que un error no toca la cookie, y la segunda vez que se descuelga da 404 |
| `boton-colgar.test.tsx` | El botón colgado y descolgado, el mensaje del servidor, «ya estaba colgada en otra pestaña», sin conexión |
| `editor-sala.test.tsx` | Reordenar optimista y deshacer si el servidor dice que no, Ctrl+Enter, descolgar + deshacer (comprueba las 3 llamadas en orden), confirmación al vaciar, enlace para compartir |
| `visita.test.tsx` | Botones, flechas, Inicio/Fin, que las flechas no actúan mientras se escribe en un campo, color de la pared |
| `cliente-expo.test.ts` | Errores del API convertidos a `ErrorSala`, 204 sin cuerpo, enlaces compartidos rotos, repetidos y más de 10 |

**Comprobé que las aserciones sirven:** quité a propósito la línea que deshace el cambio en `EditorSala` y el test «si el servidor rechaza el cambio, deshace el orden» falló. Lo volví a dejar como estaba.

## Lo aprendido de las correcciones de la M4 y la M5

- **Tests de componentes** (los pidió la corrección de la M4): ahora hay Testing Library sobre los tres componentes interactivos.
- **Pocas regiones vivas**: una por zona, y el mensaje se vacía al volver a actuar.
- **Sin roles ARIA redundantes** sobre elementos nativos.
- **Explicar las decisiones**: la cookie frente a la base de datos, el optimista con deshacer frente a invalidar, el 200 del `notFound()` en streaming, el 502.
- **Layouts robustos** (M5): ni márgenes negativos ni alturas en `svh`. Los huecos usan `aspect-ratio` con la proporción real de cada obra, y el escenario de la visita usa una proporción fija con `object-contain`.
- **Nada fuera del sistema**: los valores salen de tokens (`max-w-titular`, `size-toque`, `text-titulo-largo`). Lo único en línea son datos: la proporción de cada imagen y el color de cada pared.
- **Toggles con estado bien anunciado**: el botón de colgar usa `aria-pressed` y su texto cambia con el estado.

## Uso de IA

Hice la misión **con un agente de código: Claude Code (Claude Opus)**. Yo marqué el rumbo, revisé y decidí; el agente escribió el código. Aquí está la supervisión: qué le pedí, dónde se equivocó y cómo lo detectamos.

### Instrucciones que le di

1. El arranque, con los dos enunciados pegados:
   > «Vale vamos a ir haciendola juntos. Decidir tematica y esas cosas como desplegar en vercel y tal. Quiero hacerlo de otra cosa que no sea la cocina. Una vez lo tengamos todo lo subes al repo de github siguiendo la estructura que hay.»
2. Me propuso tres temas (museo, Fórmula 1, libros) y le pedí bocetos de los dos primeros para elegir: «Hazme asi un par de imagenes de como seria la 1 y la 2». Elegí el museo.
3. Le pasé la corrección de la M5 para que la tuviera en cuenta (95/100: layouts frágiles, alturas en `svh`, valores sueltos, `aria-label` que no cambia).
4. «vamos con la del museo haz la mejor app de la historia para acabar con una puntuacion de 100 dale caña»

Además, mi configuración de Claude Code le obliga a pasar siempre por unas skills: dirección de diseño, las *Web Interface Guidelines* de Vercel y una prueba con datos extremos (`break-ui`), y a verificar en un navegador real a 375 y 1280&nbsp;px.

### Dónde se equivocó y cómo lo detectamos

| Error del agente | Cómo se detectó | Arreglo |
| --- | --- | --- |
| **Eligió el API del Art Institute of Chicago** y montó la capa de datos entera para él | En el navegador **todas las imágenes salían rotas**. Al abrir una a mano: «Sorry, you have been blocked» (Cloudflare, 403). Buscando, hay incidencias abiertas desde finales de 2025: el servidor de imágenes bloquea a los clientes que no son su web, aunque el API de datos funciona | Cambio al API abierto del **Museo de Arte de Cleveland** (CC0, sus imágenes cargan). Se rehicieron los esquemas y los tests; el concepto se quedó igual |
| Programaba Next.js «como siempre», sin saber que **Next 16.5 trae Cache Components activado** de serie | El propio proyecto trae un `AGENTS.md` que avisa de que «esta no es la Next.js que conoces» y apunta a la documentación de `node_modules/next/dist/docs/` | Leyó esa documentación antes de escribir: `'use cache'` + `cacheLife`, `<Suspense>` para cookies y parámetros, `error.tsx` con `retry` (ya no `reset`), `RouteContext` |
| `usePathname()` en la cabecera y los `params` de `/expo/[slug]` **fuera de un `<Suspense>`** | Lo paró **`next build`** («blocking-prerender-client-hook» y «uncached data accessed outside of Suspense») | `<Suspense>` dentro de `NavEnlace` (el enlace se sirve sin marcar y la marca llega al hidratar) y un `loading.tsx` en `expo/[slug]` |
| Validó los `image_id` del primer museo con `z.uuid()` | **Un test**: Zod 4 sigue el RFC y esos ids (`…-2c43-…`) no lo cumplen, así que habría rechazado todas las obras reales | Una expresión regular propia (luego desapareció con el cambio de museo) |
| Construía clases de Tailwind con plantilla (`retraso-${i}`) | Revisando el código: Tailwind solo genera las clases que encuentra escritas enteras | Un array con las 12 clases literales |
| **La pared casi no tomaba color**: usaba el «color dominante» de `sharp` | Visualmente en la visita, y midiéndolo: el Van Gogh daba saturación 5 (gris) | Una función propia y testeada que pondera cada píxel por su croma, con media circular del tono |
| **Las flechas de la visita rompían** con `objetivo?.closest is not a function` | La **consola** en Playwright, al mandar la tecla a `window` | Comprobar `instanceof Element` antes de `closest` (y un test que lo cubre) |
| **Buscar `<script>…` mostraba «El museo no contesta»** | La prueba con datos extremos (`break-ui`): el cortafuegos del museo da **403** a cualquier texto con forma de HTML | `limpiarBusqueda()` quita las etiquetas antes de buscar. Su primera versión se comía el texto entre un `<` y un `>` (`a < b > c` → `a c`) y **lo pilló su test**: solo cuenta como etiqueta un `<` seguido de una letra o de `/` |
| `?pagina=400` mostraba «página 400 de 2» con la pared vacía | `break-ui` | Redirección a la última página que existe |
| El título de la exposición era un `<input>` y a 320&nbsp;px solo se leía «Exposició»; la cabecera partía «Tu sala» en dos líneas | Capturas a 320&nbsp;px con una sala llena de títulos reales larguísimos | Un `textarea` de una fila que crece (`field-sizing: content`) con Enter para guardar; la cabecera pasa a dos filas sin partir palabras |
| En la portada quedaba una franja clara vacía entre dos bloques oscuros | Captura de la página entera a 1280&nbsp;px | Otro orden: «cómo funciona» después de la portada y el muro de obras cerrando la página |
| La paleta del boceto (crema con terracota) y la palabra en cursiva del titular | Las reglas de diseño de mi configuración prohíben justo eso | Pared de yeso neutra, carmín de museo y titulares de un solo estilo |
| Tras cambiar de museo, la **descripción de la web** (metadatos del layout raíz) seguía diciendo «Art Institute of Chicago» | Releyendo el layout al preparar el despliegue, y luego con un `grep` de todo el proyecto buscando restos del primer museo | Texto corregido; el `grep` ya no encuentra nada |
| Tras borrar ficheros, el servidor de desarrollo decía «obtenerObras is not a function» | En los **registros del servidor**: quedaba un `import` a un fichero ya borrado | Quitar el import y reiniciar el servidor |
| Errores pequeños de arranque: `create-next-app` no acepta mayúsculas en el nombre, Vitest 5 choca con `@types/node@20`, y un test tenía una marca de tiempo calculada mal a mano | Los mensajes de npm y el propio test | Nombre `tu-sala` con la carpeta renombrada, `@types/node@24` (como dice la guía de Next) y calcular la marca de tiempo en el test |

### Qué comprobé yo

- `npm test` (141 en verde), `tsc --noEmit`, `eslint` sin avisos y `next build` sin errores en cada fase.
- El despliegue en Vercel desde fuera, sin sesión: todas las rutas responden, `/no-existe` da 404, el API da 201 con `Location` y 405 a `PUT`, las imágenes cargan y `sharp` calcula la pared en las funciones de Vercel.
- Los códigos de estado del API con `curl` sobre el build de producción (`201` con `Location`, `204`, `405` con `Allow`, `422`…).
- La app en un navegador real (navegador de Claude y Playwright) a 320, 375 y 1280&nbsp;px: sin scroll horizontal, titulares en dos líneas, sin imágenes rotas y la cookie invisible para `document.cookie`.
- La prueba de mutación del editor (quitar una línea y ver que el test falla).

## Autopsia

- **Lo que salió bien.** Separar la red pura (testeable con un `fetch` falso) de las funciones con `'use cache'` y de los handlers. El cambio de museo a mitad de misión solo tocó la capa de datos y sus tests; ni las rutas ni los componentes se enteraron.
- **Lo que me costó entender.** Que con Cache Components el `notFound()` de una página en streaming no puede cambiar el `200` ya enviado. Lo entendí leyendo la documentación de Next y lo explico arriba en lugar de esconderlo.
- **Lo que haría distinto.** Comprobar desde el primer minuto que **las imágenes** del API cargan en un navegador, no solo que el JSON responde: me habría ahorrado montar la capa de datos dos veces.
- **Lo que queda abierto.** Los textos del museo están en inglés (se marcan con `lang="en"`). La sala vive en una cookie: si se borran las cookies, se pierde (para compartirla está el enlace).

## Créditos

Obras, imágenes y datos: [Open Access del Museo de Arte de Cleveland](https://openaccess-api.clevelandart.org/), licencia CC0. Solo se muestran obras de dominio público (`cc0=1`).
