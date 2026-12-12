import { z } from "zod";
import { decodificarEntidades, htmlAParrafos, nombreCorto } from "@/lib/texto";

// Esquemas Zod de las respuestas del API de acceso abierto del Cleveland Museum of Art (como en
// la M4: no me fío de un API ajeno). Cada esquema valida lo crudo y lo transforma a un modelo en
// español con solo lo que pinta la app. Si el museo cambiara un campo, el error salta aquí.

/** Texto opcional: cadenas vacías o solo espacios cuentan como «no hay». */
const texto = z
  .string()
  .nullish()
  .transform((v) => (v && v.trim() ? decodificarEntidades(v.trim()) : null));

/** El museo manda las medidas de las imágenes como cadenas («900»). */
const medida = z.coerce.number().int().positive();

const Imagen = z
  .object({ url: z.url().startsWith("https://openaccess-cdn.clevelandart.org/"), width: medida, height: medida })
  .nullish();

const Creador = z.object({
  id: z.coerce.number().int().positive().nullish(),
  description: z.string().nullish(),
  role: z.string().nullish(),
  biography: z.string().nullish(),
});

export const CAMPOS_RESUMEN = ["id", "title", "creators", "creation_date", "images", "type"] as const;
export const CAMPOS_DETALLE = [
  ...CAMPOS_RESUMEN,
  "technique",
  "measurements",
  "department",
  "culture",
  "description",
  "did_you_know",
  "creditline",
  "url",
  "share_license_status",
] as const;

const ObraCruda = z.object({
  id: z.number().int().positive(),
  title: z.string().nullish(),
  creators: z.array(Creador).nullish(),
  creation_date: texto,
  type: texto,
  images: z.object({ web: Imagen, print: Imagen }).partial().nullish(),
});

function aResumen(o: z.infer<typeof ObraCruda>) {
  const autor = o.creators?.find((c) => !c.role || c.role === "artist") ?? o.creators?.[0];
  const web = o.images?.web ?? null;
  const grande = o.images?.print ?? web;
  const titulo = o.title?.trim() ? decodificarEntidades(o.title.trim()) : "Sin título";
  return {
    id: o.id,
    titulo,
    artista: nombreCorto(autor?.description ? decodificarEntidades(autor.description) : null),
    artistaId: autor?.id ?? null,
    fecha: o.creation_date,
    tipo: o.type,
    /** Imagen de unos 900 px: para muros y miniaturas. */
    imagen: web ? { url: web.url, ancho: web.width, alto: web.height } : null,
    /** Imagen de impresión (~3400 px): para la ficha y la visita a pantalla completa. */
    imagenGrande: grande ? { url: grande.url, ancho: grande.width, alto: grande.height } : null,
  };
}

export const ObraResumenSchema = ObraCruda.transform(aResumen);

export const ObraDetalleSchema = ObraCruda.extend({
  technique: texto,
  measurements: texto,
  department: texto,
  culture: z.array(z.string()).nullish(),
  description: z.string().nullish(),
  did_you_know: z.string().nullish(),
  creditline: texto,
  url: z.url().nullish(),
  share_license_status: z.string().nullish(),
}).transform((o) => {
  const autor = o.creators?.find((c) => !c.role || c.role === "artist") ?? o.creators?.[0];
  return {
    ...aResumen(o),
    artistaCompleto: autor?.description ? decodificarEntidades(autor.description) : null,
    tecnica: o.technique,
    medidas: o.measurements,
    departamento: o.department,
    cultura: o.culture?.[0] ? decodificarEntidades(o.culture[0]) : null,
    descripcion: htmlAParrafos(o.description),
    curiosidad: htmlAParrafos(o.did_you_know)[0] ?? null,
    credito: o.creditline,
    enlaceMuseo: o.url ?? null,
    dominioPublico: o.share_license_status === "CC0",
  };
});

export const ArtistaSchema = z
  .object({
    id: z.coerce.number().int().positive(),
    name: z.string().min(1),
    nationality: z.string().nullish(),
    description: z.string().nullish(),
    biography: z.string().nullish(),
    birth_year: z.coerce.number().int().nullish().catch(null),
    death_year: z.coerce.number().int().nullish().catch(null),
  })
  .transform((a) => ({
    id: a.id,
    nombre: decodificarEntidades(a.name.trim()),
    descripcion: a.description ? decodificarEntidades(a.description) : null,
    nacimiento: a.birth_year ?? null,
    muerte: a.death_year ?? null,
    biografia: htmlAParrafos(a.biography),
  }));

/** Respuesta de un objeto suelto: { data: {...} } */
export const respuestaUna = <T extends z.ZodType>(dato: T) => z.object({ data: dato });

/** Respuesta de listado: { info: { total }, data: [...] } */
export const respuestaLista = <T extends z.ZodType>(dato: T) =>
  z.object({ info: z.object({ total: z.number().int().nonnegative() }).partial().optional(), data: z.array(dato) });

export type ObraResumen = z.output<typeof ObraResumenSchema>;
export type ObraDetalle = z.output<typeof ObraDetalleSchema>;
export type Artista = z.output<typeof ArtistaSchema>;
export type ImagenObra = NonNullable<ObraResumen["imagen"]>;
