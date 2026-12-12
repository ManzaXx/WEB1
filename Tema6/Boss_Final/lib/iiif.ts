// URLs del servidor de imágenes IIIF del Art Institute of Chicago.
// IIIF sirve la imagen al ancho que pidas: /iiif/2/{id}/full/{ancho},/0/default.jpg

export const IIIF_BASE = "https://www.artic.edu/iiif/2";

/** El museo sirve las obras de dominio público hasta 1686 px de ancho y recomienda 843. */
export const ANCHO_MAXIMO = 1686;

export function urlImagen(imageId: string, ancho = 843): string {
  const w = Math.max(1, Math.min(Math.round(ancho), ANCHO_MAXIMO));
  return `${IIIF_BASE}/${imageId}/full/${w},/0/default.jpg`;
}

/** next/image llama al loader con la URL "src" que le pasemos: usamos el image_id como src. */
export function esImageId(valor: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);
}
