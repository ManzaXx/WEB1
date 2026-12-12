import type { z } from "zod";

// Red pura hacia el API del museo, sin nada de Next: así se puede testear con un fetch falso.
// Distingue los tres casos que la interfaz trata distinto:
//   · 404 del museo           → null      → la página llama a notFound()
//   · red caída / 5xx / 429   → ErrorMuseo → lo recoge el error.tsx más cercano
//   · JSON con forma inesperada → ErrorMuseo (tipo "datos") → también error.tsx

export const API_MUSEO = "https://openaccess-api.clevelandart.org/api";

const CABECERAS = { Accept: "application/json" };

export type TipoError = "red" | "http" | "datos";

export class ErrorMuseo extends Error {
  constructor(
    message: string,
    readonly tipo: TipoError,
    readonly estado?: number,
  ) {
    super(message);
    this.name = "ErrorMuseo";
  }
}

export const RESULTADOS_POR_PAGINA = 24;
/** Tope razonable de páginas: más allá nadie navega y así no se piden desplazamientos absurdos. */
export const PAGINA_MAXIMA = 400;

/** Tipos de obra que se pueden filtrar (valor del museo → nombre en la interfaz). */
export const TIPOS = {
  Painting: "Pintura",
  Drawing: "Dibujo",
  Print: "Grabado",
  Photograph: "Fotografía",
  Sculpture: "Escultura",
} as const;
export type Tipo = keyof typeof TIPOS;

export function esTipo(valor: unknown): valor is Tipo {
  return typeof valor === "string" && Object.hasOwn(TIPOS, valor);
}

export interface Busqueda {
  texto?: string;
  pagina?: number;
  tipo?: Tipo;
  artista?: string;
  porPagina?: number;
}

/**
 * Limpia lo que escribe el usuario antes de mandarlo al buscador del museo. El cortafuegos del
 * museo responde 403 a cualquier texto con forma de etiqueta HTML («<script>…»), y eso acababa en
 * la página de error. Se quitan las etiquetas y los < > sueltos; el resto de símbolos sí los acepta.
 */
export function limpiarBusqueda(texto: string | null | undefined): string {
  return (texto ?? "")
    .replace(/<\/?[a-z][^>]*>?/gi, " ") // etiquetas: < seguido de letra o /
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

/** Normaliza el número de página que llega de la URL: entero entre 1 y PAGINA_MAXIMA. */
export function paginaValida(pagina: unknown): number {
  const n = Math.trunc(Number(pagina));
  return Number.isFinite(n) ? Math.min(Math.max(1, n), PAGINA_MAXIMA) : 1;
}

/**
 * Parámetros del buscador del museo. Siempre filtra por obras con imagen y licencia CC0
 * (dominio público) y pide solo los campos que se pintan: la respuesta pasa de ~250 KB a ~55 KB.
 */
export function construirBusqueda({ texto, pagina = 1, tipo, artista, porPagina = RESULTADOS_POR_PAGINA }: Busqueda, campos: readonly string[]) {
  const p = new URLSearchParams({ has_image: "1", cc0: "1" });
  const limpio = limpiarBusqueda(texto);
  if (limpio) p.set("q", limpio);
  if (tipo) p.set("type", tipo);
  if (artista?.trim()) p.set("artists", artista.trim());
  p.set("limit", String(porPagina));
  p.set("skip", String((paginaValida(pagina) - 1) * porPagina));
  p.set("fields", campos.join(","));
  return p;
}

export async function pedirAlMuseo<T extends z.ZodType>(
  ruta: string,
  parametros: URLSearchParams,
  esquema: T,
  { fetcher = fetch, msLimite = 8000 }: { fetcher?: typeof fetch; msLimite?: number } = {},
): Promise<z.output<T> | null> {
  const url = `${API_MUSEO}${ruta}?${parametros.toString()}`;

  let respuesta: Response;
  try {
    respuesta = await fetcher(url, { headers: CABECERAS, signal: AbortSignal.timeout(msLimite) });
  } catch (causa) {
    const motivo = causa instanceof Error && causa.name === "TimeoutError" ? "tardó demasiado" : "no respondió";
    throw new ErrorMuseo(`El museo ${motivo}.`, "red");
  }

  if (respuesta.status === 404) return null;
  if (!respuesta.ok) {
    throw new ErrorMuseo(`El museo respondió con un error ${respuesta.status}.`, "http", respuesta.status);
  }

  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    throw new ErrorMuseo("El museo devolvió algo que no es JSON.", "datos", respuesta.status);
  }

  const resultado = esquema.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorMuseo("Los datos del museo no tienen la forma esperada.", "datos", respuesta.status);
  }
  return resultado.data;
}
