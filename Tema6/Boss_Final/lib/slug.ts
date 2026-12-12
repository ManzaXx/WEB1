// Slugs legibles con el id al final: «the-bedroom-28560».
// El texto es para las personas (y el SEO); el id es lo único que se usa para buscar la obra.
// Así un título que cambie en el museo no rompe enlaces viejos: se redirige al slug canónico.

const MAX_TEXTO = 60;

/** Convierte un texto cualquiera en un fragmento de URL: sin tildes, minúsculas y guiones. */
export function slugificar(texto: string): string {
  const limpio = texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita las tildes que deja separadas NFD
    .toLowerCase()
    .replace(/&/g, " y ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (limpio.length <= MAX_TEXTO) return limpio;
  // Corta por el último guion antes del límite para no partir una palabra.
  const cortado = limpio.slice(0, MAX_TEXTO);
  const ultimoGuion = cortado.lastIndexOf("-");
  return (ultimoGuion > 20 ? cortado.slice(0, ultimoGuion) : cortado).replace(/-+$/, "");
}

/** «The Bedroom» + 28560 → «the-bedroom-28560». Sin título queda solo el id. */
export function crearSlug(texto: string | null | undefined, id: number): string {
  const parte = slugificar(texto ?? "");
  return parte ? `${parte}-${id}` : String(id);
}

/**
 * Saca el id del final del slug. Devuelve null si no hay un entero positivo razonable,
 * para que la página llame a notFound() sin molestar al API del museo.
 */
export function idDesdeSlug(slug: string): number | null {
  const coincidencia = /(?:^|-)(\d{1,9})$/.exec(slug.trim());
  if (!coincidencia) return null;
  const id = Number(coincidencia[1]);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
