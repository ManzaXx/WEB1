import { useAparecer, entrada } from "../hooks/useAparecer.js";

// Los tres pasos como UNA barra de progreso a lo ancho de la página.
// El ancho de cada tramo sigue lo que dura (flex-grow), con un mínimo para
// que los pasos cortos se lean: apuntar lleva segundos, cocinar es lo largo.
// En móvil la barra se pone vertical (flex-col). El tramo de cocinar lleva
// debajo un vídeo en bucle, sin sonido, de unos huevos en la sartén.
const PASOS = [
  {
    duracion: "10 segundos",
    texto: "Primero abres la nevera y miras qué queda.",
    color: "bg-limon",
    crece: "md:grow-[2]",
  },
  {
    duracion: "medio minuto",
    texto: "Luego escribes hasta cinco ingredientes.",
    color: "bg-chicle",
    crece: "md:grow-[3]",
  },
  {
    duracion: "unos 30 minutos",
    texto: "Al final cocinas la receta que más aprovecha.",
    color: "bg-hielo",
    crece: "md:grow-[6]",
    video: true,
  },
];

// Con "reducir movimiento" el vídeo no arranca solo: se queda en su póster
const reducirMovimiento =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ComoFunciona() {
  const [ref, visto] = useAparecer();

  return (
    <section
      id="como-va"
      ref={ref}
      aria-labelledby="titulo-como-va"
      className="bg-leche px-margen py-seccion dark:bg-noche-alta"
    >
      <h2
        id="titulo-como-va"
        className={`max-w-[12ch] text-titulo font-black lowercase ${entrada(visto)}`}
      >
        de la nevera al plato
      </h2>

      <ol
        className={`mt-12 flex flex-col gap-1.5 md:mt-16 md:flex-row ${entrada(visto)} motion-safe:[animation-delay:90ms]`}
      >
        {PASOS.map((paso) => (
          <li key={paso.duracion} className={`flex flex-col md:basis-0 ${paso.crece}`}>
            <div
              className={`${paso.color} relative flex items-start overflow-hidden rounded-iman p-4 text-tinta md:min-h-[26vh] md:p-5 ${
                paso.video ? "min-h-56" : "min-h-24"
              }`}
            >
              {paso.video && (
                <video
                  src="video/huevo-sarten.webm"
                  poster="video/huevo-sarten-poster.jpg"
                  autoPlay={!reducirMovimiento}
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  className="absolute inset-0 size-full object-cover"
                />
              )}
              {/* La duración va sobre una pastilla de color sólido para que
                  se lea igual encima del vídeo */}
              <span
                className={`${paso.color} relative rounded-[calc(var(--radius-iman)-0.75rem)] text-frase font-black ${
                  paso.video ? "px-3 py-1" : ""
                }`}
              >
                {paso.duracion}
              </span>
            </div>
            <p className="mt-3 max-w-[24ch] text-lg leading-snug font-medium">{paso.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
