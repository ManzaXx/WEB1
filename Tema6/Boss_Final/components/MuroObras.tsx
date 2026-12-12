import Link from "next/link";
import type { ObraResumen } from "@/lib/museo/esquemas";
import { crearSlug } from "@/lib/slug";
import { Cuadro } from "./Cuadro";

// Clases literales: Tailwind solo genera las que encuentra escritas enteras en el código.
export const RETRASOS = ["retraso-0", "retraso-1", "retraso-2", "retraso-3", "retraso-4", "retraso-5", "retraso-6", "retraso-7", "retraso-8", "retraso-9", "retraso-10", "retraso-11"];

// Un muro «a la manera del salón»: columnas de cuadros de proporciones distintas, cada uno con
// su cartela debajo. Columnas CSS en vez de una rejilla: cada cuadro conserva su proporción
// y no hace falta colocar nada a mano.

interface Props {
  obras: ObraResumen[];
  /** Las primeras imágenes se piden con prioridad cuando el muro está en la primera pantalla. */
  prioridad?: number;
}

export function MuroObras({ obras, prioridad = 0 }: Props) {
  return (
    <ul className="columns-2 gap-4 sm:gap-6 md:columns-3 xl:columns-4 xl:gap-8">
      {obras.map((obra, i) => (
        <li
          key={obra.id}
          className={`mb-8 break-inside-avoid motion-safe:animate-colgar xl:mb-10 ${RETRASOS[Math.min(i, RETRASOS.length - 1)]}`}
        >
          <Link
            href={`/coleccion/${crearSlug(obra.titulo, obra.id)}`}
            className="group block rounded-none focus-visible:outline-offset-4"
          >
            <Cuadro
              obra={obra}
              prioridad={i < prioridad}
              sizes="(min-width: 80rem) 22vw, (min-width: 48rem) 30vw, 46vw"
              className="transition-transform duration-300 ease-museo group-hover:-translate-y-1 group-active:translate-y-0"
            />
            <p className="mt-3 font-serif text-subtitulo/none text-balance wrap-break-word group-hover:text-carmin">{obra.titulo}</p>
            <p className="mt-1 text-nota text-tinta-suave">
              {obra.artista}
              {obra.fecha ? `, ${obra.fecha}` : ""}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
