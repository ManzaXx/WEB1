import { useState } from "react";

// "La luz de la nevera": alterna la clase .dark en <html> y guarda la elección.
// Es un botón de alternar (aria-pressed): pulsado = luz apagada = modo oscuro.
export default function BotonTema() {
  const [oscuro, setOscuro] = useState(() => document.documentElement.classList.contains("dark"));

  function alternar() {
    const siguiente = !oscuro;
    document.documentElement.classList.toggle("dark", siguiente);
    // La barra del navegador del móvil sigue al fondo de la cabecera
    document.querySelector('meta[name="theme-color"]').content = siguiente ? "#12110d" : "#ffd249";
    localStorage.setItem("tema", siguiente ? "oscuro" : "claro");
    setOscuro(siguiente);
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={oscuro}
      aria-label="Apagar la luz de la nevera (modo oscuro)"
      title={oscuro ? "Encender la luz" : "Apagar la luz"}
      className="grid size-11 cursor-pointer place-items-center rounded-full bg-tinta text-limon transition-transform duration-150 ease-out hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta active:scale-95 dark:bg-limon dark:text-tinta dark:focus-visible:outline-limon"
    >
      {/* Bombilla: rellena con la luz encendida, solo el contorno apagada */}
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path
          d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"
          fill={oscuro ? "none" : "currentColor"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
