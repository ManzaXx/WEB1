import type { z } from "zod";

// Red pura hacia el API del museo, sin nada de Next: así se puede testear con un fetch falso.
// Distingue los tres casos que la interfaz trata distinto:
//   · 404 del museo           → null      → la página llama a notFound()
//   · red caída / 5xx / 429   → ErrorMuseo → lo recoge el error.tsx más cercano
//   · JSON con forma inesperada → ErrorMuseo (tipo "datos") → también error.tsx

export const API_MUSEO = "https://api.artic.edu/api/v1";

/** El museo pide identificar a los clientes con esta cabecera. Sin datos personales. */
const CABECERAS = { "AIC-User-Agent": "tu-sala (proyecto educativo WEB1)", Accept: "application/json" };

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
/** El buscador del museo se niega a pasar del resultado 1000. */
export const PAGINA_MAXIMA = Math.floor(1000 / RESULTADOS_POR_PAGINA);

export interface Busqueda {
  texto?: string;
  pagina?: number;
  artistaId?: number;
  porPagina?: number;
}

/**
 * Parámetros del buscador del museo. Siempre filtra por dominio público y con imagen, y el texto
 * va en un multi_match obligatorio para que el total sea el de verdad (con `q=` el museo lo trata
 * como "debería" y devuelve decenas de miles de resultados).
 */
export function construirBusqueda({ texto, pagina = 1, artistaId, porPagina = RESULTADOS_POR_PAGINA }: Busqueda, campos: readonly string[]) {
  const p = new URLSearchParams();
  const filtros: Array<[string, string]> = [
    ["[term][is_public_domain]", "true"],
    ["[exists][field]", "image_id"],
  ];
  if (artistaId) filtros.push(["[term][artist_id]", String(artistaId)]);
  filtros.forEach(([clave, valor], i) => p.set(`query[bool][must][${i}]${clave}`, valor));

  const limpio = texto?.trim();
  if (limpio) {
    const i = filtros.length;
    p.set(`query[bool][must][${i}][multi_match][query]`, limpio.slice(0, 100));
    p.set(`query[bool][must][${i}][multi_match][operator]`, "and");
    ["title", "artist_title", "term_titles", "style_title"].forEach((campo, j) =>
      p.set(`query[bool][must][${i}][multi_match][fields][${j}]`, campo),
    );
  }

  p.set("limit", String(porPagina));
  p.set("page", String(Math.min(Math.max(1, Math.trunc(pagina)), PAGINA_MAXIMA)));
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
