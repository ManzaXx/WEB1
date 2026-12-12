import Link from "next/link";

// Pantalla común de los not-found.tsx: un hueco vacío en la pared con su cartela.
export function NoEncontrado({ titulo, texto, enlace }: { titulo: string; texto: string; enlace: { href: string; texto: string } }) {
  return (
    <section className="mx-auto grid max-w-app items-center gap-10 px-margen py-seccion md:grid-cols-12" aria-labelledby="titulo-no-encontrado">
      <div className="aspect-retrato bg-yeso-bajo p-paspartu md:col-span-4" aria-hidden="true">
        <div className="size-full bg-yeso" />
      </div>
      <div className="md:col-span-7 md:col-start-6">
        <h1 id="titulo-no-encontrado" className="font-serif text-titulo text-balance">
          {titulo}
        </h1>
        <p className="mt-6 max-w-lectura text-subtitulo/snug">{texto}</p>
        <Link
          href={enlace.href}
          className="mt-8 inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco transition-[background-color,scale] duration-200 hover:bg-carmin-hondo active:scale-97"
        >
          {enlace.texto}
        </Link>
      </div>
    </section>
  );
}
