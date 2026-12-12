import Link from "next/link";
import { Suspense } from "react";
import { Cuadro } from "@/components/Cuadro";
import { MuroObras } from "@/components/MuroObras";
import { ParedEsqueleto } from "@/components/Esqueletos";
import { VistaPreviaSala } from "@/components/VistaPreviaSala";
import { DESTACADAS, OBRA_PORTADA, obtenerObra, obtenerObras } from "@/lib/museo/api";
import { crearSlug } from "@/lib/slug";

// Portada. Casi todo es estático: las obras vienen de funciones con 'use cache', así que entran
// en el HTML del build. Lo único que depende de quien visita (tu sala, en la cookie) va en <Suspense>.

async function ObraDePortada() {
  const obra = await obtenerObra(OBRA_PORTADA);
  if (!obra) return null;
  return (
    <figure className="md:col-span-8 md:col-start-5">
      <Link href={`/coleccion/${crearSlug(obra.titulo, obra.id)}`} className="group block">
        <Cuadro obra={obra} imagen={obra.imagenGrande} prioridad sizes="(min-width: 48rem) 66vw, 100vw" className="motion-safe:animate-aparecer" />
      </Link>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-serif text-subtitulo">{obra.titulo}</span>
        <span className="text-nota text-tinta-suave">
          {obra.artista}, {obra.fecha}
        </span>
      </figcaption>
    </figure>
  );
}

async function Destacadas() {
  const obras = await obtenerObras(DESTACADAS);
  return <MuroObras obras={obras} />;
}

export default function Portada() {
  return (
    <>
      <section className="mx-auto max-w-app px-margen pt-8 md:pt-14" aria-labelledby="titulo-portada">
        <h1 id="titulo-portada" className="max-w-titular font-serif text-cartel text-balance motion-safe:animate-colgar">
          Cuelga tu propia exposición
        </h1>
        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4 md:pt-2">
            <p className="max-w-cartela text-subtitulo/snug text-pretty">
              Más de cuarenta mil obras de dominio público del Museo de Arte de Cleveland. Elige diez, ordénalas y recórrelas.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/coleccion"
                className="inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco transition-[background-color,scale] duration-200 hover:bg-carmin-hondo active:scale-97"
              >
                Entrar en la colección
              </Link>
              <Link href="/sala" className="inline-flex min-h-toque items-center px-2 underline underline-offset-4 hover:text-carmin">
                Ver tu exposición
              </Link>
            </div>
          </div>
          <Suspense fallback={<div className="aspect-apaisado bg-yeso-bajo md:col-span-8 md:col-start-5" />}>
            <ObraDePortada />
          </Suspense>
        </div>
      </section>

      <section className="mt-seccion bg-sala text-luz" aria-labelledby="titulo-como">
        <div className="mx-auto grid max-w-app gap-12 px-margen py-seccion md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <h2 id="titulo-como" className="font-serif text-titulo">
              Una pared, diez huecos
            </h2>
            <ol className="mt-10 space-y-8 text-subtitulo/snug">
              <li>
                <strong className="font-normal text-marco">Busca</strong>
                <span className="block text-cuerpo text-luz-suave">Por título, artista o tema: «Hokusai», «water lilies», «portrait».</span>
              </li>
              <li>
                <strong className="font-normal text-marco">Cuelga</strong>
                <span className="block text-cuerpo text-luz-suave">Cada obra lleva tu nota en la cartela. Caben diez: elegir es parte del trabajo de comisario.</span>
              </li>
              <li>
                <strong className="font-normal text-marco">Recorre y comparte</strong>
                <span className="block text-cuerpo text-luz-suave">Una visita a pantalla completa, obra a obra, y un enlace para que otros vean tu sala.</span>
              </li>
            </ol>
          </div>
          <div className="md:col-span-7">
            <Suspense fallback={<div className="aspect-apaisado bg-sala-alta" />}>
              <VistaPreviaSala />
            </Suspense>
          </div>
        </div>
      </section>
      <section className="mx-auto mt-seccion max-w-app px-margen" aria-labelledby="titulo-destacadas">
        <div className="mb-12 grid gap-6 md:grid-cols-12 md:items-end">
          <h2 id="titulo-destacadas" className="font-serif text-titulo md:col-span-7">
            Diez obras para empezar
          </h2>
          <p className="max-w-lectura text-tinta-suave md:col-span-5">
            Un primer muro con Velázquez, Zurbarán, Caravaggio, Van Gogh, Monet, Cézanne y O’Keeffe. Abre cualquiera y cuélgala en tu sala.
          </p>
        </div>
        <Suspense fallback={<ParedEsqueleto cuantos={8} />}>
          <Destacadas />
        </Suspense>
      </section>

    </>
  );
}
