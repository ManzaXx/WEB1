import { useState } from "react";
import Cabecera from "./components/Cabecera.jsx";
import Hero from "./components/Hero.jsx";
import ComoFunciona from "./components/ComoFunciona.jsx";
import Probador from "./components/Probador.jsx";
import Funciones from "./components/Funciones.jsx";
import Preguntas from "./components/Preguntas.jsx";
import Empezar from "./components/Empezar.jsx";
import Pie from "./components/Pie.jsx";
import { EJEMPLOS } from "./data/recetas.js";

// El estado del probador vive aquí porque lo comparten dos secciones:
// el probador (#prueba) y el formulario final, que lo rellena y salta a él.
export default function App() {
  const [texto, setTexto] = useState(EJEMPLOS[0]);
  const [soloVegetarianas, setSoloVegetarianas] = useState(false);

  function abrirNevera(nuevoTexto, vegetariana) {
    setTexto(nuevoTexto);
    setSoloVegetarianas(vegetariana);
    document.getElementById("prueba")?.scrollIntoView();
    document.getElementById("ingredientes")?.focus({ preventScroll: true });
  }

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-iman focus:bg-tinta focus:px-5 focus:py-3 focus:text-limon"
      >
        Saltar al contenido
      </a>
      <Cabecera />
      <main id="contenido">
        <Hero />
        <ComoFunciona />
        <Probador
          texto={texto}
          onTexto={setTexto}
          soloVegetarianas={soloVegetarianas}
          onSoloVegetarianas={setSoloVegetarianas}
        />
        <Funciones />
        <Preguntas />
        <Empezar onAbrir={abrirNevera} />
      </main>
      <Pie />
    </>
  );
}
