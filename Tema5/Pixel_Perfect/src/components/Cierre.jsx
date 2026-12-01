import Boton from "./Boton.jsx";
import { RECETAS } from "../data/recetas.js";

// Cierre: qué hacer ahora. Dos caminos claros (ver la app entera en GitHub o
// volver a probarla arriba) y, al lado, los platos que salen en el probador
// pegados como imanes. Grid de 12 en escritorio: texto 5 + collage 7.
const REPO = "https://github.com/ManzaXx/WEB1/tree/main/Tema3/Reactor_Core";

// Giro de cada imán (clases completas para que Tailwind las detecte)
const GIROS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "-rotate-2", "rotate-1"];

export default function Cierre() {
  const platos = RECETAS.slice(0, 6);

  return (
    <section
      aria-labelledby="titulo-cierre"
      className="overflow-hidden bg-fucsia px-margen py-seccion text-tinta dark:bg-fucsia-noche dark:text-escarcha"
    >
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="lg:col-span-5">
          <h2
            id="titulo-cierre"
            className="text-titulo font-black text-balance lowercase dark:text-fucsia"
          >
            ábrela entera
          </h2>
          <p className="mt-6 max-w-corta text-lg leading-relaxed font-medium text-pretty">
            La app completa tiene el detalle de cada receta, los sustitutos, la lista de la compra y
            tus favoritas. Está en GitHub y se arranca en tu ordenador con dos comandos:
          </p>
          <pre className="mt-5 w-fit max-w-full overflow-x-auto rounded-iman-dentro bg-tinta px-5 py-4 text-base text-limon dark:bg-noche">
            <code>npm install{"\n"}npm run dev</code>
          </pre>
          <div className="mt-8 flex flex-wrap gap-3">
            <Boton href={REPO} variante="secundario" tamano="grande">
              ver la app en GitHub
            </Boton>
            <Boton href="#prueba" tamano="grande" className="bg-leche dark:bg-fucsia">
              probarla otra vez
            </Boton>
          </div>
        </div>

        {/* Collage: los platos como imanes torcidos (2 columnas en móvil, 3 desde sm) */}
        <ul
          className="grid grid-cols-2 gap-4 px-2 sm:grid-cols-3 lg:col-span-7"
          aria-label="Algunas recetas"
        >
          {platos.map((r, i) => (
            <li key={r.id} className={`${GIROS[i]} ${i % 2 ? "translate-y-4" : ""}`}>
              <figure>
                <img
                  src={r.foto}
                  alt={r.nombre}
                  width="1000"
                  height="750"
                  loading="lazy"
                  className="aspect-square w-full rounded-iman object-cover"
                />
                <figcaption className="mt-2 text-base font-bold">{r.nombre}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
