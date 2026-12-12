import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { ParedEsqueleto } from "@/components/Esqueletos";
import { MuroObras } from "@/components/MuroObras";
import { buscarObras, obtenerArtista, type Artista } from "@/lib/museo/api";
import { crearSlug, idDesdeSlug } from "@/lib/slug";
import { recortar } from "@/lib/texto";

const numero = new Intl.NumberFormat("es-ES");

// Ficha de artista: /artistas/[slug], p. ej. «claude-monet-1844». Misma receta que las obras:
// id al final del slug, notFound() si no existe, redirección a la URL canónica y datos en el servidor.

async function artistaDeParams(params: Promise<{ slug: string }>): Promise<Artista> {
  const { slug } = await params;
  const id = idDesdeSlug(slug);
  if (id === null) notFound();
  const artista = await obtenerArtista(id);
  if (!artista) notFound();
  const canonico = crearSlug(artista.nombre, artista.id);
  if (slug !== canonico) permanentRedirect(`/artistas/${canonico}`);
  return artista;
}

export async function generateMetadata({ params }: PageProps<"/artistas/[slug]">): Promise<Metadata> {
  const artista = await artistaDeParams(params);
  return {
    title: artista.nombre,
    description: recortar(artista.biografia[0] ?? `Obras de ${artista.nombre} en el Museo de Arte de Cleveland.`, 160),
  };
}

async function ObrasDelArtista({ nombre }: { nombre: string }) {
  const { obras, total } = await buscarObras({ artista: nombre, porPagina: 24 });
  if (obras.length === 0) {
    return <p className="bg-yeso-alto p-8 text-subtitulo/snug">El museo no tiene obras de dominio público con imagen de este artista.</p>;
  }
  return (
    <>
      <p className="mb-8 text-tinta-suave">
        {total > obras.length ? `Las ${obras.length} primeras de ${numero.format(total)} obras` : `${numero.format(total)} ${total === 1 ? "obra" : "obras"}`} de dominio público
      </p>
      <MuroObras obras={obras} prioridad={4} />
    </>
  );
}

export default async function PaginaArtista({ params }: PageProps<"/artistas/[slug]">) {
  const artista = await artistaDeParams(params);
  const vida = [artista.nacimiento, artista.muerte].filter(Boolean).join("–");

  return (
    <>
      <section className="mx-auto grid max-w-app gap-10 px-margen pt-10 lg:grid-cols-12" aria-labelledby="titulo-artista">
        <div className="lg:col-span-6">
          <h1 id="titulo-artista" className="font-serif text-cartel text-balance">
            {artista.nombre}
          </h1>
          {artista.descripcion || vida ? <p className="mt-6 text-subtitulo/snug text-tinta-suave">{artista.descripcion ?? vida}</p> : null}
        </div>
        {artista.biografia.length > 0 ? (
          <div className="space-y-4 lg:col-span-5 lg:col-start-8 lg:pt-4">
            {artista.biografia.slice(0, 3).map((parrafo, i) => (
              <p key={i} lang="en" className="max-w-lectura text-pretty">
                {i === 2 ? recortar(parrafo, 420) : parrafo}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      <section className="mx-auto mt-seccion max-w-app px-margen" aria-labelledby="titulo-obras-artista">
        <h2 id="titulo-obras-artista" className="mb-4 font-serif text-titulo">
          En la colección
        </h2>
        <Suspense fallback={<ParedEsqueleto cuantos={8} />}>
          <ObrasDelArtista nombre={artista.nombre} />
        </Suspense>
      </section>
    </>
  );
}
