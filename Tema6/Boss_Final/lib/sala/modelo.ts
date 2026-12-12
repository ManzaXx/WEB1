import { z } from "zod";

// «Tu sala»: la exposición que monta cada visitante. Lógica pura (sin Next ni cookies) para que
// los Route Handlers solo traduzcan resultados a códigos HTTP y para poder testearla sin servidor.
//
// La sala se guarda en una cookie, que tiene un tope de ~4 KB. Por eso solo guarda lo que no se
// puede volver a pedir al museo: qué obras, en qué orden, tu nota y cuándo la colgaste.
// Título, autor e imagen se piden al API del museo (cacheado) al pintar.

export const MAX_PIEZAS = 10; // una pared de sala, no un almacén
export const MAX_NOTA = 100;
export const MAX_TITULO = 60;
export const TITULO_POR_DEFECTO = "Mi exposición";
/** Margen bajo los 4096 bytes que aceptan los navegadores para nombre + valor + atributos. */
export const MAX_BYTES_COOKIE = 3600;

export interface Pieza {
  obraId: number;
  nota: string;
  /** Segundos desde 1970: más corto que una fecha ISO dentro de la cookie. */
  colgadaEn: number;
}

export interface Sala {
  titulo: string;
  piezas: Pieza[];
}

export type Fallo = "obra-repetida" | "sala-llena" | "pieza-inexistente" | "sala-demasiado-grande";
export type Resultado<T> = { ok: true; sala: Sala; valor: T } | { ok: false; fallo: Fallo };

export function salaVacia(): Sala {
  return { titulo: TITULO_POR_DEFECTO, piezas: [] };
}

// ── Serialización compacta para la cookie ─────────────────────────────────────────────────────
// { t: título, p: [[obraId, nota, colgadaEn], …] } en JSON y luego base64url (sin comillas que
// escapar en la cabecera Cookie).

const SalaCompacta = z.object({
  t: z.string().trim().min(1).max(MAX_TITULO),
  p: z
    .array(z.tuple([z.number().int().positive(), z.string().max(MAX_NOTA), z.number().int().nonnegative()]))
    .max(MAX_PIEZAS),
});

export function serializarSala(sala: Sala): string {
  const compacta = { t: sala.titulo, p: sala.piezas.map((p) => [p.obraId, p.nota, p.colgadaEn]) };
  return Buffer.from(JSON.stringify(compacta), "utf8").toString("base64url");
}

/**
 * Lee la cookie. Ante cualquier cosa rara (vacía, manipulada a mano, de una versión vieja)
 * devuelve una sala vacía en vez de romper la página: la cookie la controla el usuario.
 */
export function deserializarSala(valor: string | undefined | null): Sala {
  if (!valor) return salaVacia();
  try {
    const crudo: unknown = JSON.parse(Buffer.from(valor, "base64url").toString("utf8"));
    const r = SalaCompacta.safeParse(crudo);
    if (!r.success) return salaVacia();
    const vistas = new Set<number>();
    const piezas = r.data.p
      .filter(([id]) => (vistas.has(id) ? false : (vistas.add(id), true))) // sin duplicados
      .map(([obraId, nota, colgadaEn]) => ({ obraId, nota, colgadaEn }));
    return { titulo: r.data.t, piezas };
  } catch {
    return salaVacia();
  }
}

export function cabeEnCookie(sala: Sala): boolean {
  return serializarSala(sala).length <= MAX_BYTES_COOKIE;
}

// ── Operaciones ───────────────────────────────────────────────────────────────────────────────
// Ninguna muta la sala recibida: devuelven una nueva (útil también en el cliente).

function conTope<T>(sala: Sala, valor: T): Resultado<T> {
  return cabeEnCookie(sala) ? { ok: true, sala, valor } : { ok: false, fallo: "sala-demasiado-grande" };
}

export function buscarPieza(sala: Sala, obraId: number): Pieza | undefined {
  return sala.piezas.find((p) => p.obraId === obraId);
}

export function colgar(sala: Sala, obraId: number, ahora: Date, nota = ""): Resultado<Pieza> {
  if (buscarPieza(sala, obraId)) return { ok: false, fallo: "obra-repetida" };
  if (sala.piezas.length >= MAX_PIEZAS) return { ok: false, fallo: "sala-llena" };
  const pieza: Pieza = { obraId, nota: nota.trim().slice(0, MAX_NOTA), colgadaEn: Math.floor(ahora.getTime() / 1000) };
  return conTope({ ...sala, piezas: [...sala.piezas, pieza] }, pieza);
}

export function descolgar(sala: Sala, obraId: number): Resultado<Pieza> {
  const pieza = buscarPieza(sala, obraId);
  if (!pieza) return { ok: false, fallo: "pieza-inexistente" };
  return { ok: true, sala: { ...sala, piezas: sala.piezas.filter((p) => p.obraId !== obraId) }, valor: pieza };
}

/** Mueve la pieza a la posición indicada (0 = la primera de la visita). Se ajusta a los límites. */
export function mover(sala: Sala, obraId: number, posicion: number): Resultado<Pieza> {
  const desde = sala.piezas.findIndex((p) => p.obraId === obraId);
  if (desde === -1) return { ok: false, fallo: "pieza-inexistente" };
  const hasta = Math.min(Math.max(0, Math.trunc(posicion)), sala.piezas.length - 1);
  const piezas = [...sala.piezas];
  const [pieza] = piezas.splice(desde, 1);
  piezas.splice(hasta, 0, pieza);
  return { ok: true, sala: { ...sala, piezas }, valor: pieza };
}

export function anotar(sala: Sala, obraId: number, nota: string): Resultado<Pieza> {
  const pieza = buscarPieza(sala, obraId);
  if (!pieza) return { ok: false, fallo: "pieza-inexistente" };
  const nueva = { ...pieza, nota: nota.trim().slice(0, MAX_NOTA) };
  return conTope({ ...sala, piezas: sala.piezas.map((p) => (p.obraId === obraId ? nueva : p)) }, nueva);
}

export function renombrar(sala: Sala, titulo: string): Resultado<string> {
  const limpio = titulo.trim().replace(/\s+/g, " ").slice(0, MAX_TITULO) || TITULO_POR_DEFECTO;
  return conTope({ ...sala, titulo: limpio }, limpio);
}
