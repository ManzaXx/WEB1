import Cabecera from "./components/Cabecera.jsx";
import Hero from "./components/Hero.jsx";
import Probador from "./components/Probador.jsx";
import ComoFunciona from "./components/ComoFunciona.jsx";
import Funciones from "./components/Funciones.jsx";
import Preguntas from "./components/Preguntas.jsx";
import Cierre from "./components/Cierre.jsx";
import Pie from "./components/Pie.jsx";

// El orden sigue lo que se pregunta quien llega:
// qué es (hero) → déjame probarlo (probador) → cómo se usa (pasos) →
// qué más hace (funciones) → dudas (preguntas) → qué hago ahora (cierre).
export default function App() {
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
        <Probador />
        <ComoFunciona />
        <Funciones />
        <Preguntas />
        <Cierre />
      </main>
      <Pie />
    </>
  );
}
