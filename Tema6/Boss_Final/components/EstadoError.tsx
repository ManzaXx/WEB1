"use client";

import Link from "next/link";
import { useEffect } from "react";

// Pantalla común de los error.tsx. Tiene que ser de cliente porque los límites de error de React
// lo son, y porque el botón llama a retry() (Next 16.5) para volver a renderizar el segmento.

interface Props {
  error: unknown;
  retry: () => void;
  titulo: string;
  texto: string;
}

export function EstadoError({ error, retry, titulo, texto }: Props) {
  useEffect(() => {
    // En producción Next solo deja ver el «digest»: el detalle queda en los registros del servidor.
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto grid max-w-app gap-10 px-margen py-seccion md:grid-cols-12" aria-labelledby="titulo-error">
      <h1 id="titulo-error" className="font-serif text-titulo md:col-span-6">
        {titulo}
      </h1>
      <div className="md:col-span-5 md:col-start-8">
        <p className="max-w-lectura text-subtitulo/snug">{texto}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={retry}
            className="inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco transition-[background-color,scale] duration-200 hover:bg-carmin-hondo active:scale-97"
          >
            Volver a intentarlo
          </button>
          <Link href="/" className="inline-flex min-h-toque items-center px-2 underline underline-offset-4 hover:text-carmin">
            Ir a la portada
          </Link>
        </div>
      </div>
    </section>
  );
}
