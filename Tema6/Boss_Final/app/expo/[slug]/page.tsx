import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MuroObras } from "@/components/MuroObras";
import { obtenerObras } from "@/lib/museo/api";
import { leerSlugExpo } from "@/lib/expo";

// Exposición compartida: /expo/luz-de-tarde--135382-125249. Ruta dinámica que no necesita cookie
// ni base de datos: el enlace lleva el título y las obras. Sin obras válidas, notFound().

async function expoDeParams(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const expo = leerSlugExpo(slug);
  if (!expo) notFound();
  const obras = await obtenerObras(expo.ids);
  if (obras.length === 0) notFound();
  return { ...expo, obras };
}

export async function generateMetadata({ params }: PageProps<"/expo/[slug]">): Promise<Metadata> {
  const { titulo, obras } = await expoDeParams(params);
  return {
    title: titulo,
    description: `Una exposición de ${obras.length} obras montada en Tu sala con la colección del Museo de Arte de Cleveland.`,
    openGraph: obras[0]?.imagen ? { images: [{ url: obras[0].imagen.url }] } : undefined,
  };
}

export default async function PaginaExpo({ params }: PageProps<"/expo/[slug]">) {
  const { titulo, obras } = await expoDeParams(params);
  return (
    <>
      <section className="mx-auto grid max-w-app gap-8 px-margen pt-10 md:grid-cols-12 md:items-end" aria-labelledby="titulo-expo">
        <h1 id="titulo-expo" className="font-serif text-cartel text-balance md:col-span-8">
          {titulo}
        </h1>
        <div className="md:col-span-4">
          <p className="text-subtitulo/snug">
            {obras.length} {obras.length === 1 ? "obra" : "obras"} elegidas por alguien que ha montado su propia sala.
          </p>
          <Link
            href="/coleccion"
            className="mt-6 inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco transition-[background-color,scale] duration-200 hover:bg-carmin-hondo active:scale-97"
          >
            Monta la tuya
          </Link>
        </div>
      </section>
      <section className="mx-auto mt-16 max-w-app px-margen" aria-label="Obras de la exposición">
        <MuroObras obras={obras} prioridad={4} />
      </section>
    </>
  );
}
