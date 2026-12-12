import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ParedEsqueleto } from "@/components/Esqueletos";
import { MuroObras } from "@/components/MuroObras";
import { buscarObras } from "@/lib/museo/api";
import { esTipo, limpiarBusqueda, PAGINA_MAXIMA, paginaValida, RESULTADOS_POR_PAGINA, TIPOS, type Tipo } from "@/lib/museo/peticion";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "La colección",
  description: "Busca entre más de cuarenta mil obras de dominio público del Museo de Arte de Cleveland.",
};

const numero = new Intl.NumberFormat("es-ES");

/** URL de la colección conservando los filtros que no cambian. */
function urlColeccion({ q, tipo, pagina }: { q?: string; tipo?: Tipo; pagina?: number }) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (tipo) p.set("tipo", tipo);
  if (pagina && pagina > 1) p.set("pagina", String(pagina));
  const cadena = p.toString();
  return cadena ? `/coleccion?${cadena}` : "/coleccion";
}

const SUGERENCIAS = ["Monet", "Hokusai", "portrait", "landscape", "Rembrandt", "flowers"];

// Los resultados dependen de la URL (searchParams, una API de petición), así que van en su
// propio componente dentro de <Suspense>: el título y el hueco se sirven al instante.
async function Resultados({ searchParams }: Pick<PageProps<"/coleccion">, "searchParams">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? limpiarBusqueda(params.q) : "";
  const tipo = esTipo(params.tipo) ? params.tipo : undefined;
  const pagina = paginaValida(params.pagina);

  const { obras, total, paginas } = await buscarObras({ texto: q, tipo, pagina, porPagina: RESULTADOS_POR_PAGINA });
  // Una página más allá del final (enlace viejo, URL tocada a mano) lleva a la última que existe.
  if (total > 0 && pagina > paginas) redirect(urlColeccion({ q, tipo, pagina: paginas }));

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <p className="text-subtitulo/snug" aria-live="polite">
          {q ? <>«{q}»: </> : null}
          {total === 0 ? "ninguna obra" : `${numero.format(total)} ${total === 1 ? "obra" : "obras"}`}
          {tipo ? ` de ${TIPOS[tipo].toLowerCase()}` : ""}
          {paginas > 1 ? <span className="text-tinta-suave">, página {pagina} de {numero.format(paginas)}</span> : null}
        </p>
        <nav aria-label="Tipo de obra">
          <ul className="flex flex-wrap gap-2">
            {[undefined, ...(Object.keys(TIPOS) as Tipo[])].map((t) => (
              <li key={t ?? "todas"}>
                <Link
                  href={urlColeccion({ q, tipo: t })}
                  aria-current={t === tipo ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-toque items-center px-4 transition-colors duration-200",
                    t === tipo ? "bg-tinta text-marco" : "bg-yeso-alto hover:bg-yeso-bajo",
                  )}
                >
                  {t ? TIPOS[t] : "Todo"}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {obras.length > 0 ? (
        <MuroObras obras={obras} prioridad={4} />
      ) : (
        <div className="grid gap-8 bg-yeso-alto p-8 md:grid-cols-2 md:p-12">
          <h2 className="font-serif text-titulo">Esta pared se ha quedado vacía</h2>
          <div>
            <p className="max-w-lectura">
              El museo describe sus obras en inglés, así que prueba con palabras en inglés o con el nombre de un artista.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {SUGERENCIAS.map((s) => (
                <li key={s}>
                  <Link href={urlColeccion({ q: s, tipo })} className="inline-flex min-h-toque items-center bg-marco px-4 hover:text-carmin">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {paginas > 1 ? (
        <nav aria-label="Páginas" className="mt-12 flex items-center justify-between gap-4">
          {pagina > 1 ? (
            <Link href={urlColeccion({ q, tipo, pagina: pagina - 1 })} rel="prev" className="inline-flex min-h-toque items-center bg-yeso-alto px-5 hover:bg-yeso-bajo">
              ← Anterior
            </Link>
          ) : (
            <span />
          )}
          {pagina < Math.min(paginas, PAGINA_MAXIMA) ? (
            <Link href={urlColeccion({ q, tipo, pagina: pagina + 1 })} rel="next" className="inline-flex min-h-toque items-center bg-tinta px-5 text-marco hover:bg-carmin">
              Siguiente →
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}

export default function PaginaColeccion(props: PageProps<"/coleccion">) {
  return (
    <section className="mx-auto max-w-app px-margen pt-10" aria-labelledby="titulo-coleccion">
      <h1 id="titulo-coleccion" className="mb-8 font-serif text-cartel">
        La colección
      </h1>
      <Suspense fallback={<ParedEsqueleto />}>
        <Resultados searchParams={props.searchParams} />
      </Suspense>
    </section>
  );
}
