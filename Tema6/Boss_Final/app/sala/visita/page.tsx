import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Visita, type ParadaVisita } from "@/components/Visita";
import { colorDeObra } from "@/lib/museo/api";
import { leerSalaConObras } from "@/lib/sala/servidor";

export const metadata: Metadata = {
  title: "Visita guiada",
  description: "Recorre tu exposición obra a obra, con tus notas en la cartela.",
};

// El servidor prepara la visita: lee la sala (cookie), trae cada obra del museo y calcula el
// color de cada pared (todo cacheado). Al cliente solo le llega la lista de paradas.
async function Recorrido() {
  const sala = await leerSalaConObras();
  const conObra = sala.piezas.filter((p) => p.obra?.imagen);

  if (conObra.length === 0) {
    return (
      <div className="grid gap-8 bg-yeso-alto p-8 md:grid-cols-2 md:p-12">
        <h1 className="font-serif text-titulo">Todavía no hay nada que visitar</h1>
        <div>
          <p className="max-w-lectura">La visita recorre las obras que cuelgues en tu sala, en el orden que elijas.</p>
          <Link href="/coleccion" className="mt-6 inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco hover:bg-carmin-hondo">
            Colgar la primera obra
          </Link>
        </div>
      </div>
    );
  }

  const paradas: ParadaVisita[] = await Promise.all(
    conObra.map(async (p) => {
      const obra = p.obra!;
      return {
        obraId: p.obraId,
        nota: p.nota,
        titulo: obra.titulo,
        artista: obra.artista,
        fecha: obra.fecha,
        imagen: obra.imagenGrande,
        miniatura: obra.imagen,
        pared: obra.imagen ? await colorDeObra(obra.imagen.url) : null,
      };
    }),
  );

  return <Visita titulo={sala.titulo} paradas={paradas} />;
}

export default function PaginaVisita() {
  return (
    <Suspense fallback={<div className="aspect-apaisado bg-yeso-alto motion-safe:animate-pulse" role="status" aria-label="Encendiendo las luces de la sala…" />}>
      <Recorrido />
    </Suspense>
  );
}
