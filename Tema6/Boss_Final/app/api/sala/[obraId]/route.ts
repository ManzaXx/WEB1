import type { NextRequest } from "next/server";
import { EditarPiezaSchema, IdObraSchema } from "@/lib/sala/esquemas";
import { conObras, error, errorDeFallo, errorDelMuseo, leerCuerpo, leerSala, responder } from "@/lib/sala/http";
import { anotar, buscarPieza, descolgar, mover, type Sala } from "@/lib/sala/modelo";

// /api/sala/{obraId} — una pieza concreta de tu sala.
//   GET    → 200 la pieza con su obra · 404 si no está colgada
//   PATCH  → 200 cambia la nota y/o la posición
//   DELETE → 204 la descuelga
// Un id que no es un entero positivo es un 400 antes de mirar la sala.

async function idDeLaRuta(ctx: RouteContext<"/api/sala/[obraId]">) {
  const { obraId } = await ctx.params;
  const r = IdObraSchema.safeParse(obraId);
  return r.success ? r.data : null;
}

const idInvalido = () => error(400, "id-invalido", "El id de la obra tiene que ser un número entero positivo.");

export async function GET(req: NextRequest, ctx: RouteContext<"/api/sala/[obraId]">) {
  const obraId = await idDeLaRuta(ctx);
  if (obraId === null) return idInvalido();

  const sala = leerSala(req);
  const pieza = buscarPieza(sala, obraId);
  if (!pieza) return errorDeFallo("pieza-inexistente");

  try {
    const { piezas } = await conObras({ ...sala, piezas: [pieza] });
    return responder({ ...piezas[0], posicion: sala.piezas.indexOf(pieza) });
  } catch (causa) {
    return errorDelMuseo(causa);
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/sala/[obraId]">) {
  const obraId = await idDeLaRuta(ctx);
  if (obraId === null) return idInvalido();

  const cuerpo = await leerCuerpo(req, EditarPiezaSchema);
  if ("respuesta" in cuerpo) return cuerpo.respuesta;
  const { nota, posicion } = cuerpo.datos;

  let sala: Sala = leerSala(req);
  if (nota !== undefined) {
    const r = anotar(sala, obraId, nota);
    if (!r.ok) return errorDeFallo(r.fallo);
    sala = r.sala;
  }
  if (posicion !== undefined) {
    const r = mover(sala, obraId, posicion);
    if (!r.ok) return errorDeFallo(r.fallo);
    sala = r.sala;
  }

  const pieza = buscarPieza(sala, obraId);
  if (!pieza) return errorDeFallo("pieza-inexistente");
  return responder({ ...pieza, posicion: sala.piezas.indexOf(pieza) }, { status: 200 }, sala);
}

export async function DELETE(req: NextRequest, ctx: RouteContext<"/api/sala/[obraId]">) {
  const obraId = await idDeLaRuta(ctx);
  if (obraId === null) return idInvalido();

  const r = descolgar(leerSala(req), obraId);
  if (!r.ok) return errorDeFallo(r.fallo);
  return responder(null, { status: 204 }, r.sala);
}
