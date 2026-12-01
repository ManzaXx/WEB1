import { useState } from "react";

// Lo que hace la app, enseñado con un trozo de su propia interfaz en cada
// pieza (no con iconos). Grid "bento" asimétrica:
//   móvil: 1 columna · md: 2 columnas · lg: 6 columnas, con la pieza del %
//   ocupando 4 y el resto 2. Son las funciones reales de la app: %, sustitutos,
//   lista de la compra y favoritos (M3) y el recetario validado (M4).

const pieza =
  "flex flex-col justify-between gap-8 rounded-iman p-6 text-tinta sm:p-8 dark:bg-noche-alta dark:text-escarcha";
const tituloPieza = "max-w-[18ch] text-frase font-black text-balance";

export default function Funciones() {
  return (
    <section
      aria-labelledby="titulo-funciones"
      className="bg-leche px-margen py-seccion dark:bg-noche"
    >
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h2
          id="titulo-funciones"
          className="text-titulo font-black text-balance lowercase lg:col-span-7"
        >
          lo que hace por ti
        </h2>
        <p className="max-w-corta text-lg leading-relaxed font-medium text-pretty lg:col-span-5 lg:pb-3">
          Además de ordenar las recetas, te ayuda con lo que falta y guarda lo que te gusta.
        </p>
      </div>

      <ul className="mt-12 grid gap-3 md:grid-cols-2 lg:mt-16 lg:grid-cols-6">
        {/* 1 · El porcentaje: la pieza grande */}
        <li className={`${pieza} bg-limon md:col-span-2 lg:col-span-4`}>
          <h3 className={`${tituloPieza} dark:text-limon`}>
            Te dice qué parte de la receta ya tienes
          </h3>
          <div
            data-ui
            className="rounded-iman-dentro bg-leche p-4 text-tinta sm:p-5 dark:bg-noche dark:text-escarcha"
          >
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-xl font-extrabold">Tortilla de patatas</p>
              <p className="text-frase font-black tabular-nums">67&nbsp;%</p>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-limon/50 dark:bg-limon-noche">
              <div className="h-full w-2/3 rounded-full bg-fucsia" />
            </div>
            <ul className="mt-4 flex flex-wrap gap-2 text-base font-bold">
              <Ficha tengo>huevo</Ficha>
              <Ficha tengo>patata</Ficha>
              <Ficha>cebolla</Ficha>
            </ul>
          </div>
        </li>

        {/* 2 · Sustitutos */}
        <li className={`${pieza} bg-chicle lg:col-span-2`}>
          <h3 className={`${tituloPieza} dark:text-chicle`}>Te propone sustitutos</h3>
          <div data-ui className="flex flex-wrap items-center gap-2 text-lg font-bold">
            <span className="rounded-full bg-leche px-4 py-2 text-tinta line-through decoration-2 dark:bg-noche dark:text-escarcha">
              cebolla
            </span>
            <Flecha />
            <span className="rounded-full bg-tinta px-4 py-2 text-chicle">puerro</span>
            <span className="rounded-full bg-tinta px-4 py-2 text-chicle">cebolleta</span>
          </div>
        </li>

        {/* 3 · Lista de la compra (el botón copia de verdad) */}
        <li className={`${pieza} bg-hielo lg:col-span-2`}>
          <h3 className={`${tituloPieza} dark:text-hielo`}>Te apunta lo que falta</h3>
          <ListaCompra />
        </li>

        {/* 4 · Favoritas (el corazón funciona) */}
        <li className={`${pieza} bg-naranja lg:col-span-2`}>
          <h3 className={`${tituloPieza} dark:text-naranja`}>Guarda tus favoritas</h3>
          <Favorita />
        </li>

        {/* 5 · Recetario: una regla del formulario de la M4 */}
        <li className={`${pieza} bg-tinta text-escarcha md:col-span-2 lg:col-span-2`}>
          <h3 className={`${tituloPieza} text-limon`}>Publica tus recetas</h3>
          <div
            data-ui
            className="rounded-iman-dentro bg-noche-alta p-4 text-escarcha dark:bg-noche"
          >
            <p className="text-base font-bold">Ingredientes: huevo, patata…</p>
            <p className="mt-3 flex items-center gap-3 text-base font-bold">
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-sm bg-fucsia text-tinta"
              >
                <svg viewBox="0 0 16 16" className="size-3.5">
                  <path
                    d="M3 8.5l3 3 7-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              Vegana (marcada)
            </p>
            <p className="mt-2 text-base font-semibold text-chicle">
              Lleva huevo: no puede ser vegana.
            </p>
          </div>
        </li>
      </ul>
    </section>
  );
}

function Ficha({ tengo = false, children }) {
  return (
    <li
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
        tengo
          ? "bg-tinta text-limon dark:bg-escarcha dark:text-tinta"
          : "bg-limon/40 text-tinta ring-2 ring-tinta/60 ring-inset dark:bg-transparent dark:text-escarcha dark:ring-ceniza"
      }`}
    >
      <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
        {tengo ? (
          <path
            d="M3 8.5l3 3 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        )}
      </svg>
      <span className="sr-only">{tengo ? "Tienes:" : "Falta:"}</span>
      {children}
    </li>
  );
}

function Flecha() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" role="img" aria-label="se puede cambiar por">
      <path
        d="M4 12h15M13 6l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// La lista de la compra con lo que falta. "Copiar" usa el portapapeles de
// verdad y lo confirma cambiando el texto del botón durante 2 s.
const FALTA = ["cebolla", "jamón", "pimiento"];

function ListaCompra() {
  const [copiada, setCopiada] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(FALTA.map((x) => `- ${x}`).join("\n"));
      setCopiada(true);
      setTimeout(() => setCopiada(false), 2000);
    } catch {
      // Sin permiso de portapapeles no pasa nada: la lista sigue a la vista
    }
  }

  return (
    <div
      data-ui
      className="rounded-iman-dentro bg-leche p-4 text-tinta dark:bg-noche dark:text-escarcha"
    >
      <ul className="flex flex-col gap-2 text-lg font-semibold">
        {FALTA.map((x) => (
          <li key={x} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-4 rounded-sm ring-2 ring-tinta ring-inset dark:ring-escarcha"
            />
            {x}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={copiar}
        className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-tinta px-4 text-base font-bold text-hielo transition-transform duration-150 ease-out focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-97 dark:bg-hielo dark:text-tinta dark:focus-visible:outline-hielo"
      >
        {copiada ? "¡Copiada!" : "Copiar lista"}
      </button>
    </div>
  );
}

// Corazón de favorita: botón de alternar (aria-pressed). Al marcarlo, el
// corazón se rellena y crece un poco (transición, no keyframes, para que se
// pueda interrumpir si pulsas rápido).
function Favorita() {
  const [fav, setFav] = useState(true);
  return (
    <div
      data-ui
      className="flex items-center gap-4 rounded-iman-dentro bg-leche p-3 pr-4 text-tinta dark:bg-noche dark:text-escarcha"
    >
      <img
        src="img/pisto.jpg"
        alt=""
        width="1000"
        height="750"
        loading="lazy"
        className="size-16 rounded-xl object-cover"
      />
      <p className="flex-1 text-lg font-extrabold">Pisto</p>
      <button
        type="button"
        onClick={() => setFav(!fav)}
        aria-pressed={fav}
        aria-label="Pisto en favoritas"
        className="grid size-11 cursor-pointer place-items-center rounded-full text-fucsia transition-transform duration-150 ease-out focus-visible:outline-3 focus-visible:outline-tinta active:scale-90 dark:focus-visible:outline-escarcha"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`size-7 transition-transform duration-200 ease-cartel ${fav ? "scale-110" : "scale-100"}`}
        >
          <path
            d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7C19.5 15.9 12 20.5 12 20.5Z"
            fill={fav ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}
