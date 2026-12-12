import Image from "next/image";
import Link from "next/link";
import { MAX_PIEZAS } from "@/lib/sala/modelo";
import { leerSalaConObras } from "@/lib/sala/servidor";

// La pared de la portada: diez huecos, rellenos con lo que el visitante ya ha colgado.
// Server Component que lee la cookie (va dentro de un <Suspense> en la portada).

export async function VistaPreviaSala() {
  const sala = await leerSalaConObras();
  const huecos = Array.from({ length: MAX_PIEZAS }, (_, i) => sala.piezas[i] ?? null);
  const vacia = sala.total === 0;

  return (
    <div>
      <ul className="grid grid-cols-5 gap-3 sm:gap-4" aria-label={vacia ? "Los diez huecos de tu sala, vacíos" : `Tu sala: ${sala.total} de ${MAX_PIEZAS} obras`}>
        {huecos.map((pieza, i) => (
          <li key={pieza?.obraId ?? `hueco-${i}`} className="aspect-retrato bg-sala-alta">
            {pieza?.obra?.imagen ? (
              <div className="relative size-full bg-marco p-1 sm:p-1.5">
                <div className="relative size-full">
                  <Image src={pieza.obra.imagen.url} alt={pieza.obra.titulo} fill sizes="12vw" className="object-cover" />
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
        <p className="font-serif text-subtitulo text-marco">
          {vacia ? "Tu pared está vacía" : `«${sala.titulo}», ${sala.total} de ${MAX_PIEZAS}`}
        </p>
        <Link
          href={vacia ? "/coleccion" : "/sala"}
          className="inline-flex min-h-toque items-center bg-luz px-6 font-medium text-sala transition-[background-color,scale] duration-200 hover:bg-marco active:scale-97"
        >
          {vacia ? "Buscar la primera obra" : "Seguir montando"}
        </Link>
      </div>
    </div>
  );
}
