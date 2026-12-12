import Link from "next/link";
import { Suspense } from "react";
import { leerSalaServidor } from "@/lib/sala/servidor";
import { NavEnlace } from "./NavEnlace";

// Cabecera: marca, dos secciones y el contador de tu sala. Es un Server Component; solo el
// contador lee la cookie, y va en su propio <Suspense> para no volver dinámica toda la cabecera.

async function ContadorSala() {
  const { piezas } = await leerSalaServidor();
  if (piezas.length === 0) return null;
  return (
    <span className="grid size-7 place-items-center rounded-full bg-carmin text-nota font-medium tabular-nums text-marco">
      {piezas.length}
      <span className="sr-only">{piezas.length === 1 ? "obra colgada" : "obras colgadas"}</span>
    </span>
  );
}

export function Cabecera() {
  return (
    <header className="mx-auto flex w-full max-w-app items-center justify-between gap-6 px-margen py-3">
      <Link href="/" className="inline-flex min-h-toque items-center font-serif text-subtitulo">
        Tu sala
      </Link>
      <nav aria-label="Principal">
        <ul className="flex items-center gap-5 sm:gap-8">
          <li>
            <NavEnlace href="/coleccion">Colección</NavEnlace>
          </li>
          <li>
            <NavEnlace href="/sala">
              Tu exposición
              <Suspense fallback={null}>
                <ContadorSala />
              </Suspense>
            </NavEnlace>
          </li>
        </ul>
      </nav>
    </header>
  );
}
