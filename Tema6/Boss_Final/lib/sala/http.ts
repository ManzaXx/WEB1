import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { obtenerObras } from "@/lib/museo/api";
import type { ObraResumen } from "@/lib/museo/esquemas";
import { ErrorMuseo } from "@/lib/museo/peticion";
import { erroresPorCampo } from "./esquemas";
import { deserializarSala, MAX_PIEZAS, serializarSala, type Fallo, type Pieza, type Sala } from "./modelo";

// Piezas comunes de los Route Handlers de /api/sala: leer y escribir la cookie, leer el cuerpo
// y dar a cada error su código HTTP y un mensaje en español con un `codigo` estable para el cliente.

export const COOKIE_SALA = "tu-sala";
const UN_ANO = 60 * 60 * 24 * 365;

export function leerSala(req: NextRequest): Sala {
  return deserializarSala(req.cookies.get(COOKIE_SALA)?.value);
}

/** La cookie es httpOnly: el JavaScript del navegador no la toca, solo este API. */
function guardarSala(respuesta: NextResponse, sala: Sala) {
  respuesta.cookies.set(COOKIE_SALA, serializarSala(sala), {
    httpOnly: true,
    sameSite: "lax", // un formulario de otra web no puede colgar cuadros en tu sala
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: UN_ANO,
  });
}

/** Respuesta JSON privada (no se cachea en ningún CDN) y, si se pasa, con la sala nueva en la cookie. */
export function responder(cuerpo: unknown, init: ResponseInit = {}, salaNueva?: Sala): NextResponse {
  const respuesta = init.status === 204 ? new NextResponse(null, init) : NextResponse.json(cuerpo, init);
  respuesta.headers.set("Cache-Control", "private, no-store");
  if (salaNueva) guardarSala(respuesta, salaNueva);
  return respuesta;
}

export type CodigoError =
  | Fallo
  | "json-invalido"
  | "tipo-no-soportado"
  | "validacion"
  | "id-invalido"
  | "obra-inexistente"
  | "obra-sin-imagen"
  | "museo-no-disponible";

export function error(estado: number, codigo: CodigoError, mensaje: string, campos?: Record<string, string>) {
  return responder({ error: { codigo, mensaje, ...(campos ? { campos } : {}) } }, { status: estado });
}

/** Cada fallo del modelo con su código HTTP. 409 = choca con el estado actual de la sala. */
export function errorDeFallo(fallo: Fallo) {
  switch (fallo) {
    case "obra-repetida":
      return error(409, fallo, "Esa obra ya está colgada en tu sala.");
    case "sala-llena":
      return error(409, fallo, `Tu sala ya tiene ${MAX_PIEZAS} obras. Descuelga alguna para hacer hueco.`);
    case "pieza-inexistente":
      return error(404, fallo, "Esa obra no está colgada en tu sala.");
    case "sala-demasiado-grande":
      return error(413, fallo, "No cabe más texto en tu sala. Acorta alguna nota.");
  }
}

/**
 * Lee y valida el cuerpo JSON. Devuelve los datos o directamente la respuesta de error:
 * 415 si no dice que es JSON, 400 si no se puede leer y 422 si se lee pero no es válido.
 */
export async function leerCuerpo<T extends z.ZodType>(req: NextRequest, esquema: T): Promise<{ datos: z.output<T> } | { respuesta: NextResponse }> {
  if (!req.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return { respuesta: error(415, "tipo-no-soportado", "Manda el cuerpo como JSON (Content-Type: application/json).") };
  }
  let crudo: unknown;
  try {
    crudo = await req.json();
  } catch {
    return { respuesta: error(400, "json-invalido", "El cuerpo no es un JSON válido.") };
  }
  const r = esquema.safeParse(crudo);
  if (!r.success) {
    return { respuesta: error(422, "validacion", "Hay datos que no son válidos.", erroresPorCampo(r.error)) };
  }
  return { datos: r.data };
}

/** Un fallo del museo al consultar datos es un 502: el que falla es el servidor de más allá. */
export function errorDelMuseo(causa: unknown) {
  if (causa instanceof ErrorMuseo) {
    return error(502, "museo-no-disponible", "El museo no responde ahora mismo. Prueba en un rato.");
  }
  throw causa;
}

// ── Lo que devuelve el API: la sala con los datos de cada obra ───────────────────────────────

export interface PiezaConObra extends Pieza {
  obra: ObraResumen | null;
}

export interface SalaConObras {
  titulo: string;
  piezas: PiezaConObra[];
  total: number;
  max: number;
}

export async function conObras(sala: Sala): Promise<SalaConObras> {
  const obras = await obtenerObras(sala.piezas.map((p) => p.obraId));
  const porId = new Map(obras.map((o) => [o.id, o]));
  return {
    titulo: sala.titulo,
    piezas: sala.piezas.map((p) => ({ ...p, obra: porId.get(p.obraId) ?? null })),
    total: sala.piezas.length,
    max: MAX_PIEZAS,
  };
}
