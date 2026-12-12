import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import {
  ArtistaSchema,
  CAMPOS_DETALLE,
  CAMPOS_RESUMEN,
  ObraDetalleSchema,
  ObraResumenSchema,
  respuestaLista,
  respuestaUna,
  type ObraResumen,
} from "./esquemas";
import { construirBusqueda, pedirAlMuseo, type Busqueda } from "./peticion";

// Funciones de datos que usan los Server Components. Todas llevan 'use cache': la colección del
// museo cambia muy poco, así que cada resultado se guarda un día (cacheLife "days") y entra en el
// HTML estático. Con Cache Components (Next 16) un fetch sin 'use cache' se haría en cada visita.
// "server-only" hace que importar este fichero desde un Client Component rompa el build.

/** Las obras de la portada: dominio público y con imagen, elegidas a mano. */
export const DESTACADAS = [27992, 28560, 16568, 20684, 14655, 87479, 64818, 111442, 80607, 16571] as const;

/** Descarta una a una las obras que no cumplen el esquema en vez de tirar la lista entera. */
function obrasValidas(datos: unknown[]): ObraResumen[] {
  return datos.flatMap((dato) => {
    const r = ObraResumenSchema.safeParse(dato);
    return r.success && r.data.imageId ? [r.data] : [];
  });
}

const ListaCruda = respuestaLista(z.unknown());

export async function obtenerObra(id: number) {
  "use cache";
  cacheLife("days");
  cacheTag(`obra-${id}`);
  const r = await pedirAlMuseo(`/artworks/${id}`, new URLSearchParams({ fields: CAMPOS_DETALLE.join(",") }), respuestaUna(ObraDetalleSchema));
  return r?.data ?? null;
}

export async function obtenerObras(ids: readonly number[]): Promise<ObraResumen[]> {
  "use cache";
  cacheLife("days");
  if (ids.length === 0) return [];
  const p = new URLSearchParams({ ids: ids.join(","), fields: CAMPOS_RESUMEN.join(",") });
  const r = await pedirAlMuseo("/artworks", p, ListaCruda);
  const porId = new Map(obrasValidas(r?.data ?? []).map((o) => [o.id, o]));
  // El museo no garantiza el orden de ?ids=: se respeta el que se pidió.
  return ids.flatMap((id) => porId.get(id) ?? []);
}

export async function buscarObras(busqueda: Busqueda) {
  "use cache";
  cacheLife("hours");
  const r = await pedirAlMuseo("/artworks/search", construirBusqueda(busqueda, CAMPOS_RESUMEN), ListaCruda);
  return {
    obras: obrasValidas(r?.data ?? []),
    total: r?.pagination?.total ?? 0,
    paginas: r?.pagination?.total_pages ?? 0,
  };
}

export async function obtenerArtista(id: number) {
  "use cache";
  cacheLife("days");
  cacheTag(`artista-${id}`);
  const p = new URLSearchParams({ fields: "id,title,birth_date,death_date,description" });
  const r = await pedirAlMuseo(`/agents/${id}`, p, respuestaUna(ArtistaSchema));
  return r?.data ?? null;
}
