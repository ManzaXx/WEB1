// Primera pantalla: el cartel. Dos líneas enormes que suben desde detrás de
// su propia línea base (animate-subir, registrada en @theme) y, debajo, la
// foto de una nevera abierta de noche con dos platos pegados como imanes.
// La foto la corta el borde inferior de la sección (margen negativo +
// overflow-hidden), como un cartel que sigue más abajo.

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
              className={`block motion-safe:animate-subir ${i === 1 ? "motion-safe:[animation-delay:110ms]" : ""}`}
            >
              {linea}
            </span>
          </span>
        ))}
      </h1>

      {/* Móvil y tablet: una columna (frase, botón, foto). Desde lg: grid de 12
          con la frase a la izquierda, la foto en el centro y el dato a la derecha. */}
      <div className="mt-6 grid gap-10 lg:mt-4 lg:grid-cols-12 lg:gap-6">
        <div className="motion-safe:animate-aparecer motion-safe:[animation-delay:450ms] md:mx-auto md:max-w-xl md:text-center lg:col-span-3 lg:mx-0 lg:pt-6 lg:text-left">
          <p className="text-lg leading-relaxed font-medium">
            Le dices hasta cinco ingredientes que te quedan y Nevera vacía te
            ordena las recetas por cuánto los aprovechan.
          </p>
          <a
            href="#prueba"
            className="mt-6 inline-flex min-h-13 items-center rounded-iman bg-fucsia px-7 text-lg font-extrabold text-tinta transition-transform duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-tinta active:translate-y-0 dark:focus-visible:outline-limon"
          >
            pruébala aquí
          </a>
        </div>

        <figure className="relative mx-auto -mb-[22%] w-[68%] max-w-sm motion-safe:animate-aparecer motion-safe:[animation-delay:250ms] sm:w-1/2 lg:col-span-6 lg:-mb-[12%] lg:w-[58%] lg:max-w-none">
          <img
            src="img/nevera-noche.jpg"
            alt="Una nevera abierta de noche: botellas en la puerta y fruta y verdura en los estantes iluminados"
            width="1000"
            height="1327"
            className="aspect-[3/4] w-full rotate-3 rounded-iman object-cover motion-safe:animate-flotar"
          />
          {/* Dos platos recortados en círculo, como imanes pegados a la puerta */}
          <img
            src="img/tortilla.jpg"
            alt="Tortilla de patatas cortada"
            width="1000"
            height="667"
            className="absolute top-[10%] -left-[20%] size-24 -rotate-6 rounded-full object-cover sm:size-32 lg:size-40"
          />
          <img
            src="img/gazpacho.jpg"
            alt="Gazpacho en un cuenco de barro"
            width="1000"
            height="750"
            className="absolute top-[40%] -right-[18%] size-20 rotate-6 rounded-full object-cover sm:size-28 lg:size-36"
          />
        </figure>

        <p className="hidden pt-6 text-right text-lg leading-relaxed font-semibold motion-safe:animate-aparecer motion-safe:[animation-delay:550ms] lg:col-span-3 lg:block">
          Gratis, sin cuenta
          <br />
          y hecha para el móvil.
        </p>
      </div>
    </section>
  );
}
