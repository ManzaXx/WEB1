import { useRef, useState } from "react";
import { useAparecer, entrada } from "../hooks/useAparecer.js";

// Los tres pasos como UNA barra de progreso a lo ancho de la página.
// Flexbox: el ancho de cada tramo sigue lo que dura (grow-2, grow-3, grow-6),
// apuntar lleva segundos y cocinar es lo largo. En móvil la barra se pone
// vertical (flex-col). El tramo de cocinar lleva un vídeo de una sartén.
const PASOS = [
  {
    duracion: "10 segundos",
    texto: "Primero abres la nevera y miras qué queda.",
    color: "bg-limon",
    crece: "md:grow-2",
  },
  {
    duracion: "medio minuto",
    texto: "Luego escribes hasta cinco ingredientes.",
    color: "bg-chicle",
    crece: "md:grow-3",
  },
  {
    duracion: "unos 30 minutos",
    texto: "Al final cocinas la receta que más aprovecha.",
    color: "bg-hielo",
    crece: "md:grow-6",
    video: true,
  },
];

// Con "reducir movimiento" el vídeo no arranca solo: se queda en su póster
const reducirMovimiento =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
        className={`max-w-3xl text-titulo font-black text-balance lowercase ${entrada(visto)}`}
      >
        de la nevera al plato
      </h2>

      <ol
        className={`mt-12 flex flex-col gap-1.5 md:mt-16 md:flex-row ${entrada(visto)} motion-safe:retraso-90`}
      >
        {PASOS.map((paso) => (
          <li key={paso.duracion} className={`flex flex-col md:basis-0 ${paso.crece}`}>
            {/* Cada tramo es una grid de UNA celda: el vídeo, la duración y el
                botón de pausa ocupan la misma celda (col-start-1 row-start-1)
                y se apilan sin position: absolute. */}
            <div
              className={`${paso.color} grid grid-rows-1 overflow-hidden rounded-iman text-tinta md:h-56 ${
                paso.video ? "h-56" : "h-24"
              }`}
            >
              {paso.video && <VideoSarten />}
              <span
                className={`col-start-1 row-start-1 m-4 self-start justify-self-start rounded-iman-dentro text-frase font-black md:m-5 ${
                  paso.video ? `${paso.color} px-3 py-1` : ""
                }`}
              >
                {paso.duracion}
              </span>
            </div>
            <p className="mt-3 max-w-corta text-lg leading-snug font-medium text-pretty">
              {paso.texto}
            </p>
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
        className="col-start-1 row-start-1 m-3 grid size-11 cursor-pointer place-items-center self-end justify-self-end rounded-full bg-tinta text-hielo transition-transform duration-150 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta active:scale-95 dark:focus-visible:outline-escarcha"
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
