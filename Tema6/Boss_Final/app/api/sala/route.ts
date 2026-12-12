import type { NextRequest } from "next/server";
import { obtenerObra } from "@/lib/museo/api";
import { ColgarSchema, EditarSalaSchema } from "@/lib/sala/esquemas";
import { conObras, error, errorDeFallo, errorDelMuseo, leerCuerpo, leerSala, responder } from "@/lib/sala/http";
import { colgar, renombrar, salaVacia } from "@/lib/sala/modelo";

// /api/sala — la colección de piezas de tu sala.
//   GET    → 200 la sala con los datos de cada obra
//   POST   → 201 cuelga una obra (Location: /api/sala/{obraId})
//   PATCH  → 200 cambia el título de la exposición
//   DELETE → 204 vacía la sala
// Cualquier otro método lo responde Next.js con 405 y la cabecera Allow.

export async function GET(req: NextRequest) {
  try {
    return responder(await conObras(leerSala(req)));
  } catch (causa) {
    return errorDelMuseo(causa);
  }
}

export async function POST(req: NextRequest) {
  const cuerpo = await leerCuerpo(req, ColgarSchema);
  if ("respuesta" in cuerpo) return cuerpo.respuesta;
  const { obraId, nota } = cuerpo.datos;

  // El cliente solo manda el id: título, autor e imagen se comprueban en el museo, no se creen.
  let obra;
  try {
    obra = await obtenerObra(obraId);
  } catch (causa) {
    return errorDelMuseo(causa);
  }
  if (!obra) return error(422, "obra-inexistente", `El museo no tiene ninguna obra con el id ${obraId}.`);
  if (!obra.imagen || !obra.dominioPublico) return error(422, "obra-sin-imagen", "Esa obra no tiene imagen de dominio público: no se puede colgar en tu sala.");

  const r = colgar(leerSala(req), obraId, new Date(), nota);
  if (!r.ok) return errorDeFallo(r.fallo);

  return responder(
    { ...r.valor, obra },
    { status: 201, headers: { Location: `/api/sala/${obraId}` } },
    r.sala,
  );
}

export async function PATCH(req: NextRequest) {
  const cuerpo = await leerCuerpo(req, EditarSalaSchema);
  if ("respuesta" in cuerpo) return cuerpo.respuesta;

  const r = renombrar(leerSala(req), cuerpo.datos.titulo);
  if (!r.ok) return errorDeFallo(r.fallo);
  return responder({ titulo: r.valor }, { status: 200 }, r.sala);
}

export async function DELETE() {
  return responder(null, { status: 204 }, salaVacia());
}
