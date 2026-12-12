import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { BotonColgar } from "@/components/BotonColgar";
import { Cuadro } from "@/components/Cuadro";
import { MuroObras } from "@/components/MuroObras";
import { buscarObras, colorDeObra, DESTACADAS, OBRA_PORTADA, obtenerObra, obtenerObras } from "@/lib/museo/api";
import type { ObraDetalle } from "@/lib/museo/esquemas";
import { buscarPieza, MAX_PIEZAS } from "@/lib/sala/modelo";
import { leerSalaServidor } from "@/lib/sala/servidor";
import { crearSlug, idDesdeSlug } from "@/lib/slug";
import { recortar } from "@/lib/texto";

// Ficha de una obra: /coleccion/[slug], con slugs como «the-red-kerchief-135382».
// Todo se pide en el servidor. El id sale del final del slug; si no hay id o el museo no conoce
// la obra, notFound() muestra el not-found.tsx de esta carpeta. Si el museo falla, el error lo
// recoge error.tsx. Si el texto del slug no es el actual, se redirige a la URL canónica.

/** Se prerenderizan en el build las obras enlazadas desde la portada; el resto, al visitarlas. */
export async function generateStaticParams() {
  const obras = await obtenerObras([OBRA_PORTADA, ...DESTACADAS]);
  return obras.map((o) => ({ slug: crearSlug(o.titulo, o.id) }));
}

async function obraDeParams(params: Promise<{ slug: string }>): Promise<ObraDetalle> {
  const { slug } = await params;
  const id = idDesdeSlug(slug);
  if (id === null) notFound();
  const obra = await obtenerObra(id);
  if (!obra) notFound();
  const canonico = crearSlug(obra.titulo, obra.id);
  if (slug !== canonico) permanentRedirect(`/coleccion/${canonico}`);
  return obra;
}

export async function generateMetadata({ params }: PageProps<"/coleccion/[slug]">): Promise<Metadata> {
  const obra = await obraDeParams(params);
  return {
    title: obra.titulo,
    description: recortar(obra.descripcion[0] ?? `${obra.titulo}, de ${obra.artista}. Museo de Arte de Cleveland.`, 160),
    openGraph: obra.imagen ? { images: [{ url: obra.imagen.url, width: obra.imagen.ancho, height: obra.imagen.alto }] } : undefined,
  };
}

/** El botón necesita saber si la obra ya cuelga en tu sala: eso está en la cookie (petición). */
async function EstadoColgar({ obra }: { obra: ObraDetalle }) {
  const sala = await leerSalaServidor();
  return (
    <BotonColgar
      obraId={obra.id}
      titulo={obra.titulo}
      colgadaInicial={Boolean(buscarPieza(sala, obra.id))}
      llenaInicial={sala.piezas.length >= MAX_PIEZAS}
    />
  );
}

async function MasDelArtista({ obra }: { obra: ObraDetalle }) {
  if (obra.artista === "Autor desconocido") return null;
  const { obras } = await buscarObras({ artista: obra.artista, porPagina: 9 });
  const otras = obras.filter((o) => o.id !== obra.id).slice(0, 8);
  if (otras.length === 0) return null;
  return (
    <section className="mx-auto mt-seccion max-w-app px-margen" aria-labelledby="titulo-mas">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2 id="titulo-mas" className="font-serif text-titulo">
          Más de {obra.artista}
        </h2>
        {obra.artistaId ? (
          <Link href={`/artistas/${crearSlug(obra.artista, obra.artistaId)}`} className="inline-flex min-h-toque items-center underline underline-offset-4 hover:text-carmin">
            Todo sobre {obra.artista}
          </Link>
        ) : null}
      </div>
      <MuroObras obras={otras} />
    </section>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string | null }) {
  if (!valor) return null;
  return (
    <div className="grid gap-1 sm:grid-cols-3 sm:gap-4">
      <dt className="text-tinta-suave">{etiqueta}</dt>
      <dd className="sm:col-span-2">{valor}</dd>
    </div>
  );
}

export default async function PaginaObra({ params }: PageProps<"/coleccion/[slug]">) {
  const obra = await obraDeParams(params);
  const pared = obra.imagen ? await colorDeObra(obra.imagen.url) : null;

  return (
    <>
      <article
        className="muro-obra py-12 md:py-20"
        // La pared toma el tono del cuadro: dos variables CSS con datos de la obra, el resto en .muro-obra.
        style={pared ? ({ "--muro-h": pared.h, "--muro-s": pared.s } as React.CSSProperties) : undefined}
        aria-labelledby="titulo-obra"
      >
        <div className="mx-auto grid max-w-app gap-10 px-margen lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <Cuadro obra={obra} imagen={obra.imagenGrande} prioridad sizes="(min-width: 64rem) 60vw, 100vw" className="motion-safe:animate-aparecer" />
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <h1 id="titulo-obra" className={`font-serif text-balance wrap-break-word ${obra.titulo.length > 32 ? "text-titulo-largo" : "text-titulo"}`}>
              {obra.titulo}
            </h1>
            <p className="mt-4 text-subtitulo/snug">
              {obra.artistaId && obra.artista !== "Autor desconocido" ? (
                <Link href={`/artistas/${crearSlug(obra.artista, obra.artistaId)}`} className="underline decoration-1 underline-offset-4 hover:text-carmin">
                  {obra.artista}
                </Link>
              ) : (
                obra.artista
              )}
              {obra.fecha ? <span className="text-tinta-suave">, {obra.fecha}</span> : null}
            </p>

            <div className="mt-8">
              <Suspense fallback={<div className="h-22 bg-yeso-alto" aria-hidden="true" />}>
                <EstadoColgar obra={obra} />
              </Suspense>
            </div>

            {/* La cartela: lo que pone en la pared junto al cuadro. */}
            <dl className="mt-8 space-y-3 bg-marco p-6 text-nota">
              <Dato etiqueta="Técnica" valor={obra.tecnica} />
              <Dato etiqueta="Medidas" valor={obra.medidas} />
              <Dato etiqueta="Procedencia" valor={obra.cultura} />
              <Dato etiqueta="Departamento" valor={obra.departamento} />
              <Dato etiqueta="Adquisición" valor={obra.credito} />
            </dl>
          </div>
        </div>
      </article>

      {obra.descripcion.length > 0 || obra.curiosidad ? (
        <section className="mx-auto mt-seccion grid max-w-app gap-10 px-margen lg:grid-cols-12" aria-labelledby="titulo-sobre">
          <h2 id="titulo-sobre" className="font-serif text-titulo lg:col-span-4">
            Sobre la obra
          </h2>
          <div className="space-y-5 lg:col-span-6 lg:col-start-6">
            {obra.descripcion.map((parrafo, i) => (
              <p key={i} lang="en" className="max-w-lectura text-pretty">
                {parrafo}
              </p>
            ))}
            {obra.curiosidad ? (
              <p lang="en" className="max-w-lectura bg-yeso-alto p-6 text-pretty">
                <strong className="block font-serif text-subtitulo font-normal" lang="es">
                  ¿Sabías que…?
                </strong>
                {obra.curiosidad}
              </p>
            ) : null}
            {obra.enlaceMuseo ? (
              <a href={obra.enlaceMuseo} className="inline-flex min-h-toque items-center underline underline-offset-4 hover:text-carmin">
                Ver la ficha en el museo (en inglés)
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      <Suspense fallback={null}>
        <MasDelArtista obra={obra} />
      </Suspense>
    </>
  );
}
