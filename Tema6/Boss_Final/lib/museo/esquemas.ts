import { z } from "zod";
import { esImageId } from "@/lib/iiif";
import { htmlAParrafos, nombreCorto } from "@/lib/texto";

// Esquemas Zod de las respuestas del API del Art Institute of Chicago (como en la M4: no me fío
// de un API ajeno). Cada esquema valida lo crudo y lo transforma a un modelo en español con
// solo lo que pinta la app. Si el museo cambiara un campo, el error salta aquí y no en un componente.

const texto = z.string().trim().min(1).nullish().transform((v) => v ?? null);

const Miniatura = z
  .object({
    lqip: z.string().startsWith("data:image/").nullish(),
    width: z.number().positive().nullish(),
    height: z.number().positive().nullish(),
    alt_text: z.string().nullish(),
  })
  .nullish();

const Color = z
  .object({ h: z.number().min(0).max(360), s: z.number().min(0).max(100), l: z.number().min(0).max(100) })
  .nullish();

export const CAMPOS_RESUMEN = [
  "id",
  "title",
  "artist_display",
  "artist_id",
  "artist_title",
  "date_display",
  "image_id",
  "thumbnail",
  "color",
] as const;

export const CAMPOS_DETALLE = [
  ...CAMPOS_RESUMEN,
  "medium_display",
  "dimensions",
  "place_of_origin",
  "department_title",
  "style_title",
  "classification_title",
  "short_description",
  "description",
  "credit_line",
  "is_public_domain",
] as const;

const ObraCruda = z.object({
  id: z.number().int().positive(),
  title: z.string().nullish(),
  artist_display: z.string().nullish(),
  artist_id: z.number().int().positive().nullish(),
  artist_title: z.string().nullish(),
  date_display: texto,
  // No uso z.uuid(): los ids del museo tienen forma de UUID pero no cumplen el RFC (p. ej. «-2c43-»)
  // y Zod 4 los rechazaría. Basta con 8-4-4-4-12 hexadecimales, lo mismo que comprueba el loader.
  image_id: z.string().refine(esImageId, "image_id con formato inesperado").nullish(),
  thumbnail: Miniatura,
  color: Color,
});

const aResumen = (o: z.infer<typeof ObraCruda>) => ({
  id: o.id,
  titulo: o.title?.trim() || "Sin título",
  artista: o.artist_title?.trim() || nombreCorto(o.artist_display),
  artistaId: o.artist_id ?? null,
  fecha: o.date_display,
  imageId: o.image_id ?? null,
  alt: o.thumbnail?.alt_text?.trim() || null,
  ancho: o.thumbnail?.width ?? null,
  alto: o.thumbnail?.height ?? null,
  lqip: o.thumbnail?.lqip ?? null,
  color: o.color ? { h: Math.round(o.color.h), s: Math.round(o.color.s), l: Math.round(o.color.l) } : null,
});

export const ObraResumenSchema = ObraCruda.transform(aResumen);

export const ObraDetalleSchema = ObraCruda.extend({
  medium_display: texto,
  dimensions: texto,
  place_of_origin: texto,
  department_title: texto,
  style_title: texto,
  classification_title: texto,
  short_description: texto,
  description: z.string().nullish(),
  credit_line: texto,
  is_public_domain: z.boolean().nullish(),
}).transform((o) => ({
  ...aResumen(o),
  artistaCompleto: o.artist_display?.trim() || null,
  tecnica: o.medium_display,
  dimensiones: o.dimensions,
  origen: o.place_of_origin,
  departamento: o.department_title,
  estilo: o.style_title,
  clasificacion: o.classification_title,
  resumen: o.short_description,
  descripcion: htmlAParrafos(o.description),
  credito: o.credit_line,
  dominioPublico: o.is_public_domain === true,
}));

export const ArtistaSchema = z
  .object({
    id: z.number().int().positive(),
    title: z.string().min(1),
    birth_date: z.number().int().nullish(),
    death_date: z.number().int().nullish(),
    description: z.string().nullish(),
  })
  .transform((a) => ({
    id: a.id,
    nombre: a.title.trim(),
    nacimiento: a.birth_date ?? null,
    muerte: a.death_date ?? null,
    biografia: htmlAParrafos(a.description),
  }));

export const PaginacionSchema = z.object({
  total: z.number().int().nonnegative(),
  total_pages: z.number().int().nonnegative(),
  current_page: z.number().int().positive(),
});

/** Respuesta de un objeto suelto: { data: {...} } */
export const respuestaUna = <T extends z.ZodType>(dato: T) => z.object({ data: dato });

/** Respuesta de listado: { data: [...], pagination? } */
export const respuestaLista = <T extends z.ZodType>(dato: T) =>
  z.object({ data: z.array(dato), pagination: PaginacionSchema.optional() });

export type ObraResumen = z.output<typeof ObraResumenSchema>;
export type ObraDetalle = z.output<typeof ObraDetalleSchema>;
export type Artista = z.output<typeof ArtistaSchema>;
export type Color = NonNullable<ObraResumen["color"]>;
