import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorSala } from "@/components/EditorSala";
import { leerSalaConObras } from "@/lib/sala/servidor";

export const metadata: Metadata = {
  title: "Tu exposición",
  description: "Ordena las obras de tu sala, escribe sus cartelas y comparte la exposición.",
};

// La sala se lee de la cookie en el servidor y se enriquece con los datos del museo (cacheados).
// El editor recibe ese estado ya pintado; a partir de ahí, cada cambio va por /api/sala.
async function Contenido() {
  const sala = await leerSalaConObras();
  return <EditorSala inicial={sala} />;
}

export default function PaginaSala() {
  return (
    <section aria-labelledby="titulo-sala">
      <h1 id="titulo-sala" className="sr-only">
        Montaje de tu exposición
      </h1>
      <Suspense fallback={<div className="h-96 bg-yeso-alto motion-safe:animate-pulse" role="status" aria-label="Abriendo tu sala…" />}>
        <Contenido />
      </Suspense>
    </section>
  );
}
