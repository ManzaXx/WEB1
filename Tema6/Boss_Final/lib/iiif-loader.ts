"use client";

import { esImageId, urlImagen } from "./iiif";

// Loader global de next/image (ver next.config.ts). A <Image src={imageId}> le basta con el
// image_id del museo; aquí se convierte en la URL IIIF del ancho que el navegador necesita.
export default function iiifLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (esImageId(src)) return urlImagen(src, width);
  return src; // cualquier otra imagen (local) se sirve tal cual
}
