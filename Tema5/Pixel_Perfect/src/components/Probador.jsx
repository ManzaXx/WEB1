import { useState } from "react";
import { buscarRecetas, leerIngredientes } from "../logic/buscar.js";
import { traducir } from "../logic/mealdb.js";
import { useRecetas } from "../hooks/useRecetas.js";
import { EJEMPLOS, MAX_INGREDIENTES } from "../data/recetas.js";
import Boton from "./Boton.jsx";
import TarjetaReceta from "./TarjetaReceta.jsx";

// Lo "vivo" de la página, justo después del hero. Escribes en español lo que
// te queda, se traduce y se busca en TheMealDB (la API de la app de verdad,
// M2 y M3). Si no hay conexión, enseña las recetas de muestra para que el
// probador nunca se quede vacío.
export default function Probador() {
  const [texto, setTexto] = useState(EJEMPLOS[0]);
  const [soloVegetarianas, setSoloVegetarianas] = useState(false);

  const todos = leerIngredientes(texto);
  const ingredientes = todos.slice(0, MAX_INGREDIENTES);
  const sobran = todos.length - ingredientes.length;
  const enIngles = [...new Set(ingredientes.flatMap((i) => traducir(i).en))];

  const { fase, datos, reintentar } = useRecetas(ingredientes, soloVegetarianas);

  // Sin conexión: las recetas de muestra (locales, en español)
  const local = fase === "error" ? buscarRecetas(texto, { soloVegetarianas }) : null;
  const tarjetas = local
    ? local.resultados.slice(0, 3).map((r) => ({ ...r, detalle: `${r.minutos} min`, enlace: null }))
    : (datos?.tarjetas ?? []);
  const total = local ? local.resultados.length : (datos?.total ?? 0);

  // Lo que oye un lector de pantalla: UNA frase corta en una sola región viva
  const resumen =
    fase === "cargando" || fase === "refrescando"
      ? "Buscando recetas…"
      : tarjetas.length === 0
        ? "Ninguna receta con esos ingredientes."
        : `${total} ${total === 1 ? "receta" : "recetas"}. La mejor: ${tarjetas[0].nombre}, ${tarjetas[0].porcentaje} %.`;

  return (
    <section
      id="prueba"
      aria-labelledby="titulo-prueba"
      className="scroll-mt-4 bg-chicle px-margen py-seccion dark:bg-chicle-noche"
    >
      {/* Cabecera de la sección: título y explicación (grid de 12 en escritorio) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h2
          id="titulo-prueba"
          className="text-titulo font-black text-balance lowercase lg:col-span-7 dark:text-chicle"
        >
          ¿qué te queda?
        </h2>
        <p className="max-w-corta text-lg leading-relaxed font-medium text-pretty lg:col-span-5 lg:pb-3">
          Escribe lo que tienes en la nevera y busca entre cientos de recetas reales de TheMealDB.
        </p>
      </div>

      {/* El buscador: panel con el campo grande y, debajo, los atajos (flex-wrap) */}
      <div
        data-ui
        className="mt-10 rounded-iman bg-leche p-4 text-tinta sm:p-6 lg:mt-14 dark:bg-noche dark:text-escarcha"
      >
        <label htmlFor="ingredientes" className="text-base font-bold">
          Tus ingredientes, separados por comas
        </label>
        <input
          id="ingredientes"
          name="ingredientes"
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          autoComplete="off"
          spellCheck="false"
          aria-describedby="nota-ingredientes"
          placeholder="huevos, patatas…"
          className="mt-2 block w-full rounded-iman-dentro bg-chicle/50 px-4 py-3 text-frase font-extrabold text-tinta caret-fucsia placeholder:text-tostado focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta dark:bg-noche-alta dark:text-escarcha dark:placeholder:text-ceniza dark:focus-visible:outline-chicle"
        />
        <p id="nota-ingredientes" className="mt-2 text-base text-tostado dark:text-ceniza">
          {enIngles.length > 0 ? (
            <>
              Busco en inglés:{" "}
              <span className="font-bold text-tinta dark:text-escarcha">{enIngles.join(", ")}</span>
              .{" "}
            </>
          ) : null}
          Hasta {MAX_INGREDIENTES} ingredientes.
          {sobran > 0 && (
            <strong className="font-extrabold text-tinta dark:text-escarcha">
              {" "}
              Has puesto {todos.length}: uso los {MAX_INGREDIENTES} primeros.
            </strong>
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-base font-bold">Prueba con</span>
            {EJEMPLOS.map((ejemplo) => (
              <Boton
                key={ejemplo}
                variante="secundario"
                onClick={() => setTexto(ejemplo)}
                aria-pressed={texto === ejemplo}
                className="px-4 font-bold text-chicle aria-pressed:bg-fucsia aria-pressed:text-tinta dark:bg-chicle dark:aria-pressed:bg-fucsia"
              >
                {ejemplo}
              </Boton>
            ))}
          </div>

          <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-base font-bold">
            <input
              type="checkbox"
              name="vegetarianas"
              checked={soloVegetarianas}
              onChange={(e) => setSoloVegetarianas(e.target.checked)}
              className="size-6 cursor-pointer accent-fucsia focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta dark:focus-visible:outline-chicle"
            />
            Solo vegetarianas
          </label>
        </div>
      </div>

      {/* Resultados */}
      <div data-ui className="mt-10">
        <p role="status" className="sr-only">
          {resumen}
        </p>

        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 className="text-lg font-bold">
            {fase === "vacio"
              ? "Todavía nada"
              : tarjetas.length > 0
                ? `Las ${tarjetas.length} que más aprovechan, de ${total} con tus ingredientes`
                : fase === "cargando"
                  ? "Buscando recetas…"
                  : "Ninguna receta"}
          </h3>
          {!local && fase !== "vacio" && (
            <p className="text-base text-tostado dark:text-ceniza">
              {fase === "refrescando"
                ? "Buscando…"
                : "Recetas de TheMealDB: sus nombres vienen en inglés."}
            </p>
          )}
        </div>

        {/* Sin conexión: aviso claro, qué se enseña en su lugar y cómo reintentar */}
        {local && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-iman bg-tinta px-5 py-4 text-escarcha dark:bg-noche-alta">
            <p className="text-base font-semibold">
              No he podido conectar con TheMealDB. Te enseño las recetas de muestra.
            </p>
            <Boton variante="secundario" onClick={reintentar} className="bg-chicle text-tinta">
              Reintentar
            </Boton>
          </div>
        )}

        {datos?.sinResultados?.length > 0 && !local && (
          <p className="mt-3 text-base font-semibold">
            No encuentro recetas con «{datos.sinResultados.join("», «")}». Prueba a escribirlo en
            inglés.
          </p>
        )}

        {fase === "vacio" ? (
          <p className="mt-4 rounded-iman bg-leche p-6 text-lg text-tinta dark:bg-noche dark:text-escarcha">
            Escribe al menos un ingrediente para ver recetas.
          </p>
        ) : fase === "cargando" ? (
          // Esqueleto: tres huecos con la forma de las tarjetas mientras llega la respuesta
          <ul aria-hidden="true" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <li
                key={n}
                className="h-28 rounded-iman bg-leche/60 motion-safe:animate-pulse sm:h-80 dark:bg-noche/60"
              />
            ))}
          </ul>
        ) : tarjetas.length === 0 ? (
          <p className="mt-4 rounded-iman bg-leche p-6 text-lg text-tinta dark:bg-noche dark:text-escarcha">
            Con eso no sale ninguna receta. Prueba con huevo, patata o tomate.
          </p>
        ) : (
          // Grid: 1 columna en móvil (cada receta es una fila), 2 en tablet y 3
          // en escritorio. Mientras llegan los nuevos datos, la lista vieja se
          // atenúa (aria-busy) en vez de desaparecer.
          <ol
            aria-busy={fase === "refrescando"}
            className={`mt-4 grid gap-3 transition-opacity duration-200 sm:grid-cols-2 lg:grid-cols-3 ${
              fase === "refrescando" ? "opacity-60" : "opacity-100"
            }`}
          >
            {tarjetas.map((receta) => (
              <TarjetaReceta key={receta.id} receta={receta} />
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
