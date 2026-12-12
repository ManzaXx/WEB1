import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import sharp from "sharp";
import { z } from "zod";
import { colorDePared, tonoPredominante } from "./color";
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

// Funciones de datos que usan los Server Components y los Route Handlers. Todas llevan
// 'use cache': la colección del museo cambia muy poco, así que cada resultado se guarda (un día
// las obras, unas horas las búsquedas) y entra en el HTML estático. Con Cache Components
// (Next 16) un fetch sin 'use cache' se haría en cada visita.
// "server-only" hace que importar este fichero desde un Client Component rompa el build.

/** Las obras de la portada: pinturas destacadas del museo, CC0 y con imagen, elegidas a mano. */
export const DESTACADAS = [141549, 136217, 148758, 125249, 136510, 135185, 141639, 135382, 135420, 128842] as const;
/** «El incendio de las Cámaras de los Lores y los Comunes», Turner, 1835. */
export const OBRA_PORTADA = 122351;

/** Descarta una a una las obras que no cumplen el esquema en vez de tirar la lista entera. */
function obrasValidas(datos: unknown[]): ObraResumen[] {
  return datos.flatMap((dato) => {
    const r = ObraResumenSchema.safeParse(dato);
    return r.success && r.data.imagen ? [r.data] : [];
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

/**
 * Varias obras por id, en el orden pedido. El API no tiene un filtro por lista de ids, así que se
 * piden en paralelo y cada una sale de la caché de obtenerObra. Una obra que falla sola se omite
 * (no tumba la sala entera); si fallan todas, el museo está caído y se propaga el error.
 */
export async function obtenerObras(ids: readonly number[]): Promise<ObraResumen[]> {
  const resultados = await Promise.allSettled(ids.map((id) => obtenerObra(id)));
  const fallos = resultados.filter((r) => r.status === "rejected");
  if (ids.length > 0 && fallos.length === ids.length) throw fallos[0].reason;
  return resultados.flatMap((r) => (r.status === "fulfilled" && r.value ? [r.value] : []));
}

export async function buscarObras(busqueda: Busqueda) {
  "use cache";
  cacheLife("hours");
  const r = await pedirAlMuseo("/artworks/", construirBusqueda(busqueda, CAMPOS_RESUMEN), ListaCruda);
  const total = r?.info?.total ?? 0;
  return {
    obras: obrasValidas(r?.data ?? []),
    total,
    paginas: Math.ceil(total / (busqueda.porPagina ?? 24)),
  };
}

export async function obtenerArtista(id: number) {
  "use cache";
  cacheLife("days");
  cacheTag(`artista-${id}`);
  const p = new URLSearchParams({ fields: "id,name,nationality,description,biography,birth_year,death_year" });
  const r = await pedirAlMuseo(`/creators/${id}`, p, respuestaUna(ArtistaSchema));
  return r?.data ?? null;
}

/**
 * Color de la pared para una obra: se descarga su imagen pequeña, sharp la reduce a 48 × 48
 * píxeles y tonoPredominante() saca el tono de sus zonas con más color. Se cachea un mes: la imagen de una obra no cambia.
 * Si algo falla, la pared se queda neutra (null): el color es un adorno, no rompe la página.
 */
export async function colorDeObra(urlImagen: string) {
  "use cache";
  cacheLife("weeks");
  try {
    const respuesta = await fetch(urlImagen, { signal: AbortSignal.timeout(6000) });
    if (!respuesta.ok) return null;
    // 48 × 48 píxeles bastan para el tono y son 2304 cálculos en vez de 800 000.
    const pixeles = await sharp(Buffer.from(await respuesta.arrayBuffer())).resize(48, 48, { fit: "fill" }).removeAlpha().raw().toBuffer();
    return colorDePared(tonoPredominante(pixeles));
  } catch {
    return null;
  }
}

export type { Artista } from "./esquemas";
