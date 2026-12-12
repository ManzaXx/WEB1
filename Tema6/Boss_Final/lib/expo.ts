import { slugificar } from "./slug";
import { MAX_PIEZAS } from "./sala/modelo";

// Exposiciones compartibles: /expo/luz-de-tarde--27992-28560-16568
// El enlace lleva el título y el orden de las obras, así que cualquiera puede verla sin cookie
// ni base de datos. Las notas no viajan: son tuyas.

const SEPARADOR = "--";

export function crearSlugExpo(titulo: string, ids: readonly number[]): string {
  return `${slugificar(titulo) || "exposicion"}${SEPARADOR}${ids.join("-")}`;
}

/** Devuelve null si el enlace no trae al menos una obra válida (la página hará notFound()). */
export function leerSlugExpo(slug: string): { titulo: string; ids: number[] } | null {
  const corte = slug.lastIndexOf(SEPARADOR);
  if (corte === -1) return null;
  const parteTitulo = slug.slice(0, corte);
  const parteIds = slug.slice(corte + SEPARADOR.length);
  if (!/^\d{1,9}(-\d{1,9})*$/.test(parteIds)) return null;

  const ids = [...new Set(parteIds.split("-").map(Number))].filter((id) => id > 0).slice(0, MAX_PIEZAS);
  if (ids.length === 0) return null;

  const palabras = parteTitulo.split("-").filter(Boolean).join(" ");
  const titulo = palabras ? palabras.charAt(0).toUpperCase() + palabras.slice(1) : "Exposición sin título";
  return { titulo, ids };
}
