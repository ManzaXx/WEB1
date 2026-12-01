import { buscarRecetas } from "../logic/buscar.js";
import { EJEMPLOS, MAX_INGREDIENTES } from "../data/recetas.js";
import { useAparecer, entrada } from "../hooks/useAparecer.js";
import Boton from "./Boton.jsx";

// Lo único "vivo" de la página: escribes lo que te queda y debajo salen las
// tres recetas que más lo aprovechan, con el % y lo que falta, igual que en
// la app de verdad (M3). El estado lo guarda App porque el formulario final
// también lo rellena.
export default function Probador({ texto, onTexto, soloVegetarianas, onSoloVegetarianas }) {
  const [ref, visto] = useAparecer();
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
      ref={ref}
      aria-labelledby="titulo-prueba"
      className="scroll-mt-4 bg-chicle px-margen py-seccion dark:bg-chicle-noche"
    >
      <h2
        id="titulo-prueba"
        className={`text-titulo font-black text-balance lowercase dark:text-chicle ${entrada(visto)}`}
      >
        ¿qué te queda?
      </h2>

      {/* Grid de 12: en tablet mitad y mitad (6 + 6), en escritorio 7 + 5 */}
      <div className="mt-10 grid gap-12 md:grid-cols-12 md:gap-6 lg:mt-14">
        <div className={`md:col-span-6 lg:col-span-7 ${entrada(visto)} motion-safe:retraso-90`}>
          <label htmlFor="ingredientes" className="text-lg font-bold">
            Escribe lo que tienes, separado por comas
          </label>
          <input
            id="ingredientes"
            name="ingredientes"
            data-ui
            type="text"
            value={texto}
            onChange={(e) => onTexto(e.target.value)}
            autoComplete="off"
            spellCheck="false"
            aria-describedby="nota-ingredientes"
            placeholder="huevos, patatas…"
            className="mt-3 block w-full rounded-iman bg-leche px-5 py-4 text-frase font-extrabold text-tinta caret-fucsia placeholder:text-tostado focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta md:text-xl lg:text-frase dark:bg-noche dark:text-escarcha dark:placeholder:text-ceniza dark:focus-visible:outline-chicle"
          />
          <p id="nota-ingredientes" className="mt-3 text-base">
            Cuenta hasta {MAX_INGREDIENTES} ingredientes.
            {sobran > 0 && (
              <strong className="font-extrabold">
                {" "}
                Has puesto {tengo.length + sobran}: uso los {MAX_INGREDIENTES} primeros.
              </strong>
            )}
          </p>

          <label className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-3 text-lg font-semibold">
            <input
              type="checkbox"
              name="vegetarianas"
              checked={soloVegetarianas}
              onChange={(e) => onSoloVegetarianas(e.target.checked)}
              className="size-6 cursor-pointer accent-fucsia focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta dark:focus-visible:outline-chicle"
            />
            Solo vegetarianas
          </label>

          <div className="mt-8">
            <p className="text-base font-bold">O prueba con:</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {EJEMPLOS.map((ejemplo) => (
                <li key={ejemplo}>
                  <Boton
                    variante="secundario"
                    onClick={() => onTexto(ejemplo)}
                    className="px-4 font-bold text-chicle dark:bg-chicle"
                  >
                    {ejemplo}
                  </Boton>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* La respuesta, a tamaño de interfaz real */}
        <div
          data-ui
          className={`md:col-span-6 lg:col-span-5 ${entrada(visto)} motion-safe:retraso-180`}
        >
          <p role="status" className="sr-only">
            {resumen}
          </p>
          <h3 className="text-lg font-bold">
            {mejores.length > 0
              ? `Las que más aprovechan (${mejores.length} de ${resultados.length})`
              : "Todavía nada"}
          </h3>

          {mejores.length === 0 ? (
            <p className="mt-4 rounded-iman bg-leche p-6 text-lg text-tinta dark:bg-noche dark:text-escarcha">
              {tengo.length === 0
                ? "Escribe al menos un ingrediente para ver recetas."
                : "Con eso no sale ninguna de las recetas de muestra. Prueba con huevo, patata o tomate."}
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {mejores.map((receta) => (
                <li
                  key={receta.id}
                  className="grid grid-cols-[4.5rem_1fr] items-center gap-4 rounded-iman bg-leche p-3 pr-5 text-tinta sm:grid-cols-[6rem_1fr] dark:bg-noche dark:text-escarcha"
                >
                  <img
                    src={receta.foto}
                    alt=""
                    width="96"
                    height="96"
                    loading="lazy"
                    className="aspect-square w-full rounded-iman-dentro object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-lg leading-tight font-extrabold">{receta.nombre}</p>
                      <p className="shrink-0 text-lg font-black tabular-nums">
                        {receta.porcentaje}&nbsp;%
                      </p>
                    </div>
                    {/* Barra de aprovechamiento: el relleno se escala con transform
                        (no se anima el width) hasta el % que ya tienes */}
                    <div
                      role="img"
                      aria-label={`Tienes el ${receta.porcentaje} % de los ingredientes`}
                      className="mt-2 h-2.5 overflow-hidden rounded-full bg-chicle dark:bg-chicle-noche"
                    >
                      <div
                        className="h-full origin-left rounded-full bg-fucsia transition-transform duration-500 ease-cartel"
                        style={{ transform: `scaleX(${receta.porcentaje / 100})` }}
                      />
                    </div>
                    <p className="mt-2 text-base text-tostado dark:text-ceniza">
                      {receta.faltan.length === 0
                        ? `Lo tienes todo · ${receta.minutos} min`
                        : `Falta: ${receta.faltan.join(", ")} · ${receta.minutos} min`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
