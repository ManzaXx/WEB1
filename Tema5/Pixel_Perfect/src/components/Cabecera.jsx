import BotonTema from "./BotonTema.jsx";

const ENLACES = [
  { href: "#como-va", texto: "cómo va" },
  { href: "#prueba", texto: "pruébala" },
  { href: "#preguntas", texto: "preguntas" },
];

const estiloEnlace =
  "rounded-iman px-3 py-2 underline-offset-6 decoration-3 hover:underline focus-visible:outline-3 focus-visible:outline-tinta dark:focus-visible:outline-limon";

// Barra plana: marca a la izquierda, enlaces en el centro (desde md) y a la
// derecha la luz de la nevera y la única acción. Flexbox: es una fila.
export default function Cabecera() {
  return (
    <header className="bg-limon px-margen dark:bg-noche">
      <nav
        aria-label="Principal"
        className="flex items-center justify-between gap-4 py-4"
      >
        <a
          href="#"
          className="rounded-iman text-xl font-black tracking-tight lowercase focus-visible:outline-3 focus-visible:outline-tinta dark:text-limon dark:focus-visible:outline-limon"
        >
          nevera vacía
        </a>

        <ul className="hidden gap-2 text-lg font-semibold md:flex">
          {ENLACES.map((e) => (
            <li key={e.href}>
              <a href={e.href} className={estiloEnlace}>
                {e.texto}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <BotonTema />
          <a
            href="#prueba"
            className="hidden min-h-11 items-center rounded-iman bg-fucsia px-5 font-extrabold text-tinta transition-transform duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta active:translate-y-0 sm:inline-flex dark:focus-visible:outline-limon"
          >
            probar ahora
          </a>
        </div>
      </nav>
    </header>
  );
}
