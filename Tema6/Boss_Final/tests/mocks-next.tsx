import { vi } from "vitest";
import type { ImgHTMLAttributes } from "react";

// Dobles de las piezas de Next que no existen fuera de su servidor (router, optimizador de imágenes).
// Se importa al principio de cada test de componentes, antes del componente.

export const router = { refresh: vi.fn(), push: vi.fn(), replace: vi.fn(), back: vi.fn(), forward: vi.fn(), prefetch: vi.fn() };

vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/sala",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: ({ fill: _fill, priority: _priority, ...props }: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; priority?: boolean }) => <img {...props} />,
}));

/** Respuesta JSON como la de nuestro Route Handler. */
export function respuestaJson(cuerpo: unknown, status = 200) {
  return new Response(status === 204 ? null : JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
}

export function errorApi(status: number, codigo: string, mensaje: string) {
  return respuestaJson({ error: { codigo, mensaje } }, status);
}
