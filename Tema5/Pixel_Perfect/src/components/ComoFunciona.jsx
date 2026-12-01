import { useRef, useState } from "react";

// Los tres pasos. Cada bloque ENSEÑA lo que pasa en ese paso (la nevera, los
// ingredientes escritos, la sartén) y su tamaño cuenta cuánto dura: en la
// grid de escritorio el de cocinar ocupa el doble (1fr 1fr 2fr), porque es
// lo único que lleva tiempo de verdad.
const reducirMovimiento =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PASOS = [
  {
    duracion: "10 segundos",
    texto: "Abres la nevera y miras qué queda.",
    color: "bg-limon",
    visual: (
      <img
        src="img/nevera-noche.jpg"
        alt=""
        width="1000"
        height="1327"
        loading="lazy"
        className="size-full object-cover object-[50%_70%]"
      />
    ),
  },
  {
    duracion: "medio minuto",
    texto: "Escribes hasta cinco ingredientes.",
    color: "bg-chicle",
    visual: (
      // Los ingredientes como las fichas que salen en la app al escribirlos
      <ul className="flex flex-wrap content-end gap-2 p-4 md:p-5" aria-hidden="true">
        {["huevo", "patata", "cebolla"].map((ing) => (
          <li
            key={ing}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-leche px-4 text-lg font-bold text-tinta"
          >
            {ing}
            <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </li>
        ))}
      </ul>
    ),
  },
  {
    duracion: "unos 30 minutos",
    texto: "Cocinas la receta que más aprovecha.",
    color: "bg-hielo",
    video: true,
  },
];

export default function ComoFunciona() {
  return (
    <section
      id="como-va"
      aria-labelledby="titulo-como-va"
      className="bg-leche px-margen py-seccion dark:bg-noche-alta"
    >
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h2
          id="titulo-como-va"
          className="text-titulo font-black text-balance lowercase lg:col-span-7"
        >
          de la nevera al plato
        </h2>
        <p className="max-w-corta text-lg leading-relaxed font-medium text-pretty lg:col-span-5 lg:pb-3">
          Tres pasos. Los dos primeros duran menos que lo que tarda en hervir el agua.
        </p>
      </div>

      {/* Móvil: una columna. Desde md: grid de 1fr 1fr 2fr (cocinar es lo largo). */}
      <ol className="mt-12 grid gap-3 md:mt-16 md:grid-cols-[1fr_1fr_2fr]">
        {PASOS.map((paso) => (
          <li key={paso.duracion} className="flex flex-col">
            {/* Cada bloque es una grid de UNA celda: la imagen o la interfaz y
                la duración se apilan en la misma celda (col-start-1
                row-start-1), sin position: absolute */}
            <div
              className={`${paso.color} grid h-56 grid-rows-1 overflow-hidden rounded-iman text-tinta md:h-72`}
            >
              <div className="col-start-1 row-start-1 grid min-h-0">
                {paso.video ? <VideoSarten /> : paso.visual}
              </div>
              <span
                className={`${paso.color} col-start-1 row-start-1 m-3 self-start justify-self-start rounded-iman-dentro px-3 py-1 text-frase font-black`}
              >
                {paso.duracion}
              </span>
            </div>
            <p className="mt-3 text-lg leading-snug font-semibold text-pretty">{paso.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// Vídeo decorativo en bucle. Como se mueve solo más de 5 s, lleva un botón
// para pararlo (pauta WCAG 2.2.2), en la esquina, con su aria-label.
function VideoSarten() {
  const video = useRef(null);
  const [enMarcha, setEnMarcha] = useState(!reducirMovimiento);

  function alternar() {
    if (enMarcha) video.current.pause();
    else video.current.play();
    setEnMarcha(!enMarcha);
  }

  return (
    <>
      <video
        ref={video}
        src="video/huevo-sarten.webm"
        poster="video/huevo-sarten-poster.jpg"
        autoPlay={!reducirMovimiento}
        muted
        loop
        playsInline
        aria-hidden="true"
        className="col-start-1 row-start-1 size-full min-h-0 object-cover"
      />
      <button
        type="button"
        onClick={alternar}
        aria-label={enMarcha ? "Pausar el vídeo" : "Reproducir el vídeo"}
        className="col-start-1 row-start-1 m-3 grid size-11 cursor-pointer place-items-center self-end justify-self-end rounded-full bg-tinta text-hielo transition-transform duration-150 ease-out hover:bg-tinta/85 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-95 dark:focus-visible:outline-escarcha"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="currentColor">
          {enMarcha ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M8 5.5v13l11-6.5z" />
          )}
        </svg>
      </button>
    </>
  );
}
