import creditos from "../data/creditos.js";
import Boton from "./Boton.jsx";

// El pie cierra con la marca construida como letras magnéticas de nevera:
// cada letra en su bloque de color, de alturas distintas, apoyadas en la
// misma línea (flex + items-end). Debajo, los enlaces en una grid.
const PALABRAS = ["nevera", "vacía"];
const COLORES = [
  "bg-limon text-tinta",
  "bg-chicle text-tinta",
  "bg-hielo text-tinta",
  "bg-leche text-tinta",
  "bg-fucsia text-tinta",
  "bg-tinta text-limon dark:bg-noche-alta",
];
const ALTURAS = ["h-[92%]", "h-[70%]", "h-full", "h-[78%]", "h-[64%]", "h-[86%]"];

const REPO = "https://github.com/ManzaXx/WEB1/tree/main";
const COLUMNAS = [
  {
    titulo: "La app",
    enlaces: [
      { texto: "Nevera vacía (JS)", href: `${REPO}/Tema2/Async_Odyssey` },
      { texto: "Nevera vacía (React)", href: `${REPO}/Tema3/Reactor_Core` },
      { texto: "Recetario", href: `${REPO}/Tema4/Full_Contact_Forms` },
    ],
  },
  {
    titulo: "Esta página",
    enlaces: [
      { texto: "Pruébala", href: "#prueba" },
      { texto: "Cómo va", href: "#como-va" },
      { texto: "Preguntas", href: "#preguntas" },
    ],
  },
  {
    titulo: "Código",
    enlaces: [
      { texto: "Repositorio WEB1", href: "https://github.com/ManzaXx/WEB1" },
      { texto: "Esta landing", href: `${REPO}/Tema5/Pixel_Perfect` },
    ],
  },
];

const estiloEnlace =
  "rounded-sm underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tinta dark:focus-visible:outline-escarcha";

export default function Pie() {
  let n = 0; // contador para ir alternando colores y alturas entre las letras

  return (
    <footer className="bg-naranja px-margen pt-10 pb-10 text-tinta md:pt-14 dark:bg-naranja-noche dark:text-escarcha">
      {/* Cada palabra es un bloque, así un lector de pantalla lee "nevera vacía" */}
      <p className="flex flex-col gap-1 md:flex-row md:gap-3">
        {PALABRAS.map((palabra) => (
          <span key={palabra} className="flex h-[18svh] items-end gap-1 md:h-[30svh] md:flex-1">
            {[...palabra].map((letra) => {
              const i = n++;
              return (
                <span
                  key={i}
                  className={`${COLORES[i % COLORES.length]} ${ALTURAS[i % ALTURAS.length]} flex flex-1 items-center justify-center rounded-iman text-iman font-black lowercase`}
                >
                  {letra}
                </span>
              );
            })}
          </span>
        ))}
      </p>

      {/* Grid de enlaces: 2 columnas en móvil y 4 desde md */}
      <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {COLUMNAS.map((col) => (
          <nav key={col.titulo} aria-label={col.titulo}>
            <h2 className="text-lg font-black">{col.titulo}</h2>
            <ul className="mt-3 flex flex-col gap-2 text-base">
              {col.enlaces.map((e) => (
                <li key={e.href}>
                  <a href={e.href} className={estiloEnlace}>
                    {e.texto}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-lg font-black">Quién</h2>
          <p className="mt-3 text-base leading-relaxed">
            Pablo Manzanedo
            <br />
            Web Development I · U-tad
          </p>
        </div>
      </div>

      <p className="mt-14 max-w-5xl text-base leading-relaxed text-pretty">
        Las recetas y las fotos del probador vienen de{" "}
        <a href="https://www.themealdb.com/" className={estiloEnlace}>
          TheMealDB
        </a>
        , la misma API de la app. Sin conexión, el probador usa recetas de muestra.
      </p>

      <p className="mt-4 max-w-5xl text-base leading-relaxed text-pretty">
        Resto de fotos y vídeo:{" "}
        {creditos.map((c, i) => (
          <span key={c.url}>
            <a href={c.url} className={estiloEnlace}>
              {c.titulo}
            </a>{" "}
            de {c.autor}, {c.licencia}
            {i < creditos.length - 1 ? "; " : ", vía Wikimedia Commons."}
          </span>
        ))}
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-base">© 2026 Pablo Manzanedo</p>
        <Boton href="#" variante="secundario" className="text-naranja">
          volver arriba
        </Boton>
      </div>
    </footer>
  );
}
