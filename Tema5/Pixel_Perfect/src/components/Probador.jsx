import { useState } from "react";
import { buscarRecetas } from "../logic/buscar.js";
import { EJEMPLOS, MAX_INGREDIENTES } from "../data/recetas.js";
import Boton from "./Boton.jsx";

// Lo "vivo" de la página, justo después del hero (el botón del hero salta
// aquí). Arriba escribes lo que te queda; debajo salen las recetas que más
// lo aprovechan, igual que en la app de verdad (M3).
export default function Probador() {
  const [texto, setTexto] = useState(EJEMPLOS[0]);
  const [soloVegetarianas, setSoloVegetarianas] = useState(false);

  const { tengo, sobran, resultados } = buscarRecetas(texto, { soloVegetarianas });
  const mejores = resultados.slice(0, 3);

  // Lo que oye un lector de pantalla al escribir: UNA frase corta en una sola
  // región viva, no la lista entera en cada tecla.
  const resumen =
    mejores.length === 0
      ? "Ninguna receta con esos ingredientes."
      : `${resultados.length} ${resultados.length === 1 ? "receta" : "recetas"}. La mejor: ${mejores[0].nombre}, ${mejores[0].porcentaje} %.`;

  return (
    <section
      id="prueba"
      aria-labelledby="titulo-prueba"
      className="scroll-mt-4 bg-chicle px-margen py-seccion dark:bg-chicle-noche"
    >
      {/* Cabecera de la sección: título a la izquierda y la explicación a su
          lado en escritorio (grid de 12) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h2
          id="titulo-prueba"
          className="text-titulo font-black text-balance lowercase lg:col-span-7 dark:text-chicle"
        >
          ¿qué te queda?
        </h2>
        <p className="max-w-corta text-lg leading-relaxed font-medium text-pretty lg:col-span-5 lg:pb-3">
          Escribe lo que tienes en la nevera y mira al momento qué puedes cocinar con ello.
        </p>
      </div>

      {/* El buscador: un panel con el campo grande y, debajo, los atajos.
          Flexbox con wrap: en móvil se apilan, en escritorio van en una fila
          con la casilla a la derecha. */}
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
          Cuenta hasta {MAX_INGREDIENTES} ingredientes.
          {sobran > 0 && (
            <strong className="font-extrabold text-tinta dark:text-escarcha">
              {" "}
              Has puesto {tengo.length + sobran}: uso los {MAX_INGREDIENTES} primeros.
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
        <h3 className="text-lg font-bold">
          {mejores.length > 0
            ? `Las ${mejores.length} que más aprovechan, de ${resultados.length} posibles`
            : "Todavía nada"}
        </h3>

        {mejores.length === 0 ? (
          <p className="mt-4 rounded-iman bg-leche p-6 text-lg text-tinta dark:bg-noche dark:text-escarcha">
            {tengo.length === 0
              ? "Escribe al menos un ingrediente para ver recetas."
              : "Con eso no sale ninguna de las recetas de muestra. Prueba con huevo, patata o tomate."}
          </p>
        ) : (
          // Grid: 1 columna en móvil, 2 en tablet, 3 en escritorio. En móvil cada
          // receta es una fila (foto pequeña + texto, grid de 2 columnas) para no
          // tener tres fotos enormes seguidas; desde sm pasa a tarjeta. La key es el
          // id: una receta que entra nueva hace su pequeña entrada (asomar) y
          // las que ya estaban solo actualizan su barra.
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mejores.map((receta) => (
              <li
                key={receta.id}
                className="grid grid-cols-[6rem_1fr] overflow-hidden rounded-iman bg-leche text-tinta motion-safe:animate-asomar sm:flex sm:flex-col dark:bg-noche dark:text-escarcha"
              >
                <img
                  src={receta.foto}
                  alt={receta.nombre}
                  width="1000"
                  height="750"
                  loading="lazy"
                  className="size-full object-cover sm:aspect-[16/10] sm:h-auto"
                />
                <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-xl leading-tight font-extrabold">{receta.nombre}</p>
                    <p className="shrink-0 text-frase font-black tabular-nums">
                      {receta.porcentaje}&nbsp;%
                    </p>
                  </div>
                  {/* Barra de aprovechamiento: el relleno se escala con transform
                      (no se anima el width) hasta el % que ya tienes */}
                  <div
                    role="img"
                    aria-label={`Tienes el ${receta.porcentaje} % de los ingredientes`}
                    className="mt-3 h-3 overflow-hidden rounded-full bg-chicle dark:bg-chicle-noche"
                  >
                    <div
                      className="h-full origin-left rounded-full bg-fucsia transition-transform duration-300 ease-cartel"
                      style={{ transform: `scaleX(${receta.porcentaje / 100})` }}
                    />
                  </div>
                  <p className="mt-3 text-base text-tostado dark:text-ceniza">
                    {receta.faltan.length === 0 ? (
                      <strong className="font-extrabold text-tinta dark:text-escarcha">
                        Lo tienes todo
                      </strong>
                    ) : (
                      <>
                        Falta:{" "}
                        <strong className="font-extrabold text-tinta dark:text-escarcha">
                          {receta.faltan.join(", ")}
                        </strong>
                      </>
                    )}
                    {` · ${receta.minutos} min`}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
