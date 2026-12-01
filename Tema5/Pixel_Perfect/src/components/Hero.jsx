import Boton from "./Boton.jsx";

// Primera pantalla: el cartel. Dos líneas enormes que suben desde detrás de
// su propia línea base (animate-subir, registrada en @theme) y, debajo, la
// foto de una nevera abierta de noche con dos platos pegados como imanes.

const LINEAS = ["cocina con", "lo que hay."];

export default function Hero() {
  return (
    <section
      aria-labelledby="titulo-hero"
      className="overflow-hidden bg-limon px-margen pt-6 md:pt-8 dark:bg-noche"
    >
      <h1
        id="titulo-hero"
        className="text-cartel font-black lowercase md:text-center dark:text-limon"
      >
        {LINEAS.map((linea, i) => (
          // Cada línea es una máscara (overflow-hidden) y dentro sube el texto
          <span key={linea} className="block overflow-hidden pb-[0.08em]">
            <span
              className={`block motion-safe:animate-subir ${i === 1 ? "motion-safe:retraso-110" : ""}`}
            >
              {linea}
            </span>
          </span>
        ))}
      </h1>

      {/* Móvil y tablet: una columna (frase, botón, foto). Desde lg: grid de 12
          con la frase a la izquierda, la foto en el centro y el dato a la derecha. */}
      <div className="mt-6 grid gap-10 lg:mt-4 lg:grid-cols-12 lg:gap-6">
        <div className="motion-safe:animate-aparecer motion-safe:retraso-450 md:mx-auto md:max-w-xl md:text-center lg:col-span-3 lg:mx-0 lg:pt-6 lg:text-left">
          <p className="text-lg leading-relaxed font-medium text-pretty">
            Le dices hasta cinco ingredientes que te quedan y Nevera vacía te ordena las recetas por
            cuánto los aprovechan.
          </p>
          <Boton href="#prueba" tamano="grande" className="mt-6">
            pruébala aquí
          </Boton>
        </div>

        {/* La foto y los dos imanes se apilan en la MISMA grid de 10 × 10
            celdas: cada pieza dice qué filas y columnas ocupa y se solapan
            sin position: absolute. La grid sobresale por abajo (margen
            negativo) y el overflow-hidden de la sección la corta. */}
        <figure className="mx-auto -mb-16 grid w-[86%] max-w-md grid-cols-10 grid-rows-10 motion-safe:animate-aparecer motion-safe:retraso-250 sm:w-2/3 md:-mb-28 lg:col-span-6 lg:w-[78%] lg:max-w-none">
          <img
            src="img/nevera-noche.jpg"
            alt="Una nevera abierta de noche: botellas en la puerta y fruta y verdura en los estantes iluminados"
            width="1000"
            height="1327"
            fetchPriority="high"
            className="col-span-8 col-start-2 row-span-10 row-start-1 aspect-[3/4] w-full rotate-3 rounded-iman object-cover motion-safe:animate-flotar"
          />
          {/* Dos platos recortados en círculo, como imanes pegados a la puerta */}
          <img
            src="img/tortilla.jpg"
            alt="Tortilla de patatas cortada"
            width="1000"
            height="667"
            className="col-span-3 col-start-1 row-span-3 row-start-2 aspect-square w-full -rotate-6 self-start rounded-full object-cover"
          />
          <img
            src="img/gazpacho.jpg"
            alt="Gazpacho en un cuenco de barro"
            width="1000"
            height="750"
            className="col-span-3 col-start-8 row-span-3 row-start-5 aspect-square w-full rotate-6 self-start rounded-full object-cover"
          />
        </figure>

        <p className="hidden pt-6 text-right text-lg leading-relaxed font-semibold motion-safe:animate-aparecer motion-safe:retraso-550 lg:col-span-3 lg:block">
          Gratis, sin cuenta
          <br />y hecha para el móvil.
        </p>
      </div>
    </section>
  );
}
