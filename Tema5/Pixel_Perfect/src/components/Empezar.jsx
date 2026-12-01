import { useState } from "react";
import { useAparecer, entrada } from "../hooks/useAparecer.js";

// Cierre de la página: la primera pantalla de la app ya abierta. Lo que
// escribas aquí se lleva al probador (#prueba) al enviar el formulario.
// Es la ventana de la app abierta encima de la página: la única pieza con
// sombra, porque es la única que "flota". taste-skill-ignore
const sombraVentana = "shadow-2xl shadow-tinta/25 dark:shadow-black/60"; // taste-skill-ignore

export default function Empezar({ onAbrir }) {
  const [texto, setTexto] = useState("tomates, pimiento, pepino");
  const [dieta, setDieta] = useState("todo");
  const [ref, visto] = useAparecer();

  function enviar(evento) {
    evento.preventDefault(); // Enter en el campo también envía
    onAbrir(texto, dieta === "vegetariana");
  }

  return (
    <section
      ref={ref}
      aria-labelledby="titulo-empezar"
      className="bg-fucsia px-margen pt-seccion pb-20 text-tinta md:pb-24 dark:bg-fucsia-noche dark:text-escarcha"
    >
      {/* Grid de 12: el cierre abajo a la izquierda, la ventana de la app a la derecha */}
      <div className="grid gap-12 md:grid-cols-12 md:items-end md:gap-6">
        <div className={`md:col-span-5 md:pb-2 ${entrada(visto)}`}>
          <h2
            id="titulo-empezar"
            className="text-titulo font-black lowercase dark:text-fucsia"
          >
            ábrela ya.
          </h2>
          <p className="mt-6 max-w-[34ch] text-lg leading-relaxed font-medium">
            Escribe lo que tienes, pulsa el botón y te llevamos al probador con
            tus ingredientes puestos.
          </p>
        </div>

        <form
          data-ui
          onSubmit={enviar}
          aria-labelledby="titulo-ventana"
          className={`w-full max-w-md justify-self-end rounded-iman bg-leche p-6 text-tinta sm:p-8 md:col-span-7 lg:col-span-5 lg:col-start-8 dark:bg-noche dark:text-escarcha ${sombraVentana} ${entrada(visto)} motion-safe:[animation-delay:120ms]`}
        >
          <h3 id="titulo-ventana" className="text-frase font-black lowercase">
            tu nevera
          </h3>

          <label htmlFor="nevera-texto" className="mt-6 block text-base font-bold">
            ¿Qué tienes?
          </label>
          <input
            id="nevera-texto"
            type="text"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoComplete="off"
            className="mt-2 block min-h-13 w-full rounded-[calc(var(--radius-iman)-0.75rem)] bg-limon/40 px-4 text-lg font-semibold text-tinta focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta dark:bg-noche-alta dark:text-escarcha dark:focus-visible:outline-fucsia"
          />

          {/* Elección de dos opciones: radios nativos con aspecto de interruptor */}
          <fieldset className="mt-6">
            <legend className="text-base font-bold">Comes de…</legend>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-[calc(var(--radius-iman)-0.75rem)] bg-limon/40 p-1 dark:bg-noche-alta">
              {[
                { valor: "todo", texto: "todo" },
                { valor: "vegetariana", texto: "vegetariano" },
              ].map((op) => (
                <label
                  key={op.valor}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-[calc(var(--radius-iman)-1rem)] text-base font-bold transition-colors duration-150 has-checked:bg-tinta has-checked:text-limon has-focus-visible:outline-3 has-focus-visible:outline-tinta dark:has-checked:bg-escarcha dark:has-checked:text-tinta dark:has-focus-visible:outline-fucsia"
                >
                  <input
                    type="radio"
                    name="dieta"
                    value={op.valor}
                    checked={dieta === op.valor}
                    onChange={() => setDieta(op.valor)}
                    className="sr-only"
                  />
                  {op.texto}
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            className="mt-8 min-h-13 w-full cursor-pointer rounded-iman bg-fucsia text-lg font-extrabold text-tinta transition-transform duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta active:translate-y-0 dark:focus-visible:outline-fucsia"
          >
            abrir mi nevera
          </button>
        </form>
      </div>
    </section>
  );
}
