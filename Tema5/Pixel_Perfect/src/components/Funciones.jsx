import { useState } from "react";
import { useAparecer, entrada } from "../hooks/useAparecer.js";

// Retraso de entrada de cada banda (clases completas para que Tailwind las detecte)
const RETRASOS = [
  "motion-safe:retraso-90",
  "motion-safe:retraso-160",
  "motion-safe:retraso-230",
  "motion-safe:retraso-300",
  "motion-safe:retraso-370",
];

// Lo que hace la app, en frases con interruptor. Al encender una banda se
// pinta de su color y abre debajo qué significa en la práctica. Son las
// funciones reales de la app: % de la receta, sustitutos, lista de la
// compra y favoritos (M3) y el recetario con formulario validado (M4).
const FUNCIONES = [
  {
    id: "porcentaje",
    frase: "Te dice qué parte de la receta ya tienes.",
    detalle: "Con huevo y patata, la tortilla está al 67 %: solo falta la cebolla.",
    color: "bg-limon",
  },
  {
    id: "sustitutos",
    frase: "Te propone sustitutos para lo que falta.",
    detalle: "¿Sin cebolla? Te sugiere puerro o cebolleta antes de mandarte a la tienda.",
    color: "bg-chicle",
  },
  {
    id: "lista",
    frase: "Apunta lo que falta en la lista de la compra.",
    detalle: "Una lista que copias de un toque y pegas en el chat de casa.",
    color: "bg-hielo",
  },
  {
    id: "favoritas",
    frase: "Guarda tus recetas favoritas.",
    detalle: "Se quedan en tu navegador: sin cuenta y sin contraseña.",
    color: "bg-naranja",
  },
  {
    id: "recetario",
    frase: "Publica tus propias recetas.",
    detalle: "Un formulario que no te deja llamar vegana a una receta con huevo.",
    color: "bg-fucsia",
  },
];

export default function Funciones() {
  // Dos encendidas al cargar, para que se vea qué pasa al encender
  const [encendidas, setEncendidas] = useState(["porcentaje", "lista"]);
  const [ref, visto] = useAparecer();

  function alternar(id) {
    setEncendidas((actuales) =>
      actuales.includes(id) ? actuales.filter((x) => x !== id) : [...actuales, id],
    );
  }

  return (
    <section
      ref={ref}
      aria-labelledby="titulo-funciones"
      className="bg-leche pt-seccion dark:bg-noche"
    >
      <h2
        id="titulo-funciones"
        className={`px-margen text-titulo font-black lowercase ${entrada(visto)}`}
      >
        y además…
      </h2>

      <ul className="mt-12 md:mt-16">
        {FUNCIONES.map((f, i) => {
          const on = encendidas.includes(f.id);
          return (
            <li
              key={f.id}
              className={`px-margen transition-colors duration-300 ease-out ${
                on
                  ? `${f.color} text-tinta`
                  : "bg-leche text-tostado dark:bg-noche dark:text-ceniza"
              } ${entrada(visto)} ${RETRASOS[i]}`}
            >
              {/* Móvil: flex (texto a la izquierda, interruptor a la derecha).
                  Desde lg: grid de 12 con la frase (6), el detalle (4) y el
                  interruptor (2), para que la banda no quede hueca en el centro. */}
              <div className="flex min-h-33 items-center justify-between gap-6 py-6 lg:grid lg:min-h-36 lg:grid-cols-12">
                <div className="lg:col-span-10 lg:grid lg:grid-cols-10 lg:items-center lg:gap-6">
                  <p className="text-frase font-extrabold lg:col-span-6">{f.frase}</p>
                  {/* En móvil el detalle solo se abre con la banda encendida;
                      en escritorio se ve siempre (atenuado si está apagada) */}
                  <p
                    className={`mt-2 text-lg font-medium lg:col-span-4 lg:mt-0 ${
                      on ? "motion-safe:animate-aparecer" : "hidden lg:block"
                    }`}
                  >
                    {f.detalle}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={f.frase}
                  onClick={() => alternar(f.id)}
                  className={`flex h-11 w-19 shrink-0 cursor-pointer items-center rounded-full p-1 transition-[background-color,scale] duration-200 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-tinta active:scale-95 lg:col-span-2 lg:justify-self-end dark:focus-visible:outline-escarcha ${
                    on ? "bg-tinta" : "bg-tostado dark:bg-ceniza"
                  }`}
                >
                  {/* La bolita: un hijo flex que se desliza con translate */}
                  <span
                    aria-hidden="true"
                    className={`size-9 rounded-full transition-transform duration-200 ease-cartel ${
                      on ? "translate-x-8 bg-leche" : "translate-x-0 bg-leche dark:bg-noche"
                    }`}
                  />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
