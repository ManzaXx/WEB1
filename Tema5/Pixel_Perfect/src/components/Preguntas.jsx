import { useAparecer, entrada } from "../hooks/useAparecer.js";

// Preguntas frecuentes con <details>: es HTML nativo, funciona con teclado
// sin una línea de JavaScript, y el atributo name compartido hace que solo
// haya una abierta a la vez. La abierta se pinta de fucsia con open:.
const PREGUNTAS = [
  {
    p: "¿Cuesta algo?",
    r: "No. Es gratis y sin anuncios: es un proyecto de la asignatura Web Development I de U-tad.",
  },
  {
    p: "¿Necesito crear una cuenta?",
    r: "No. Tus favoritas se guardan en el propio navegador (localStorage), así que no hay registro ni contraseña.",
  },
  {
    p: "¿Por qué solo cinco ingredientes?",
    r: "Porque con cinco ya sabes qué hacer de cena y se escriben en medio minuto. Con más, casi todas las recetas salen a medias y el orden deja de ayudar.",
  },
  {
    p: "¿De dónde salen las recetas?",
    r: "De TheMealDB, una base de datos abierta de recetas de todo el mundo, y de las que publica la gente en el recetario de la app.",
  },
  {
    p: "¿Y si me falta un ingrediente?",
    r: "Te dice cuál, te propone un sustituto si lo hay y lo apunta en la lista de la compra.",
  },
  {
    p: "¿Funciona en el móvil?",
    r: "Sí, está pensada primero para el móvil: es lo que tienes en la mano cuando abres la nevera.",
  },
];

export default function Preguntas() {
  const [ref, visto] = useAparecer();

  return (
    <section
      id="preguntas"
      ref={ref}
      aria-labelledby="titulo-preguntas"
      className="bg-hielo px-margen py-seccion dark:bg-hielo-noche"
    >
      {/* Grid de 12: el título en 4 columnas (fijo al hacer scroll en escritorio)
          y las preguntas en las otras 8 */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <h2
          id="titulo-preguntas"
          className={`self-start text-titulo font-black text-balance lowercase lg:sticky lg:top-24 lg:col-span-4 dark:text-hielo ${entrada(visto)}`}
        >
          preguntas
        </h2>

        <div
          className={`flex flex-col gap-2 lg:col-span-8 ${entrada(visto)} motion-safe:retraso-90`}
        >
          {PREGUNTAS.map(({ p, r }) => (
            <details
              key={p}
              name="preguntas"
              className="group rounded-iman bg-leche/70 text-tinta transition-colors duration-200 open:bg-fucsia dark:bg-noche dark:text-escarcha dark:open:bg-fucsia dark:open:text-tinta"
            >
              <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-4 rounded-iman px-6 py-4 text-xl font-bold transition-transform duration-150 hover:translate-x-1 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta dark:focus-visible:outline-hielo [&::-webkit-details-marker]:hidden">
                {p}
                {/* El + son dos barras apiladas en la misma celda de una grid; al
                    abrir, la vertical gira 90° y queda un − */}
                <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center">
                  <span className="col-start-1 row-start-1 h-0.75 w-4 rounded-full bg-current" />
                  <span className="col-start-1 row-start-1 h-0.75 w-4 rotate-90 rounded-full bg-current transition-transform duration-200 ease-cartel group-open:rotate-0" />
                </span>
              </summary>
              <p className="max-w-medida px-6 pb-6 text-lg leading-relaxed text-pretty">{r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
