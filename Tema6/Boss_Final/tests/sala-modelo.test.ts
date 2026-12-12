import { describe, expect, it } from "vitest";
import {
  anotar,
  cabeEnCookie,
  colgar,
  descolgar,
  deserializarSala,
  MAX_NOTA,
  MAX_PIEZAS,
  mover,
  renombrar,
  salaVacia,
  serializarSala,
  TITULO_POR_DEFECTO,
  type Sala,
} from "@/lib/sala/modelo";

const AHORA = new Date("2026-12-12T10:00:00Z");

function salaCon(...ids: number[]): Sala {
  return ids.reduce((sala, id) => {
    const r = colgar(sala, id, AHORA);
    if (!r.ok) throw new Error(r.fallo);
    return r.sala;
  }, salaVacia());
}

const ids = (sala: Sala) => sala.piezas.map((p) => p.obraId);

describe("colgar", () => {
  it("añade la obra al final con la nota limpia y la hora en segundos", () => {
    const r = colgar(salaVacia(), 28560, AHORA, "  mi favorita  ");
    expect(r.ok && r.valor).toEqual({ obraId: 28560, nota: "mi favorita", colgadaEn: AHORA.getTime() / 1000 });
  });

  it("no deja colgar dos veces la misma obra", () => {
    expect(colgar(salaCon(1), 1, AHORA)).toEqual({ ok: false, fallo: "obra-repetida" });
  });

  it(`no deja pasar de ${MAX_PIEZAS} piezas`, () => {
    const llena = salaCon(...Array.from({ length: MAX_PIEZAS }, (_, i) => i + 1));
    expect(llena.piezas).toHaveLength(MAX_PIEZAS);
    expect(colgar(llena, 999, AHORA)).toEqual({ ok: false, fallo: "sala-llena" });
  });

  it("no modifica la sala original (inmutable)", () => {
    const original = salaCon(1);
    colgar(original, 2, AHORA);
    expect(ids(original)).toEqual([1]);
  });
});

describe("descolgar", () => {
  it("quita la pieza y devuelve la que se quitó", () => {
    const r = descolgar(salaCon(1, 2, 3), 2);
    expect(r.ok && ids(r.sala)).toEqual([1, 3]);
    expect(r.ok && r.valor.obraId).toBe(2);
  });

  it("falla si la obra no está colgada", () => {
    expect(descolgar(salaCon(1), 7)).toEqual({ ok: false, fallo: "pieza-inexistente" });
  });
});

describe("mover", () => {
  it.each([
    ["al principio", 3, 0, [3, 1, 2]],
    ["al final", 1, 2, [2, 3, 1]],
    ["a la misma posición", 2, 1, [1, 2, 3]],
    ["más allá del final (se ajusta)", 1, 50, [2, 3, 1]],
    ["a una posición negativa (se ajusta)", 3, -4, [3, 1, 2]],
  ])("%s", (_caso, obraId, posicion, esperado) => {
    const r = mover(salaCon(1, 2, 3), obraId, posicion);
    expect(r.ok && ids(r.sala)).toEqual(esperado);
  });

  it("falla si la obra no está", () => {
    expect(mover(salaCon(1), 9, 0)).toEqual({ ok: false, fallo: "pieza-inexistente" });
  });
});

describe("anotar y renombrar", () => {
  it("la nota se recorta al máximo permitido", () => {
    const r = anotar(salaCon(1), 1, "x".repeat(MAX_NOTA + 50));
    expect(r.ok && r.valor.nota).toHaveLength(MAX_NOTA);
  });

  it("anotar una obra que no está falla", () => {
    expect(anotar(salaCon(1), 2, "hola")).toEqual({ ok: false, fallo: "pieza-inexistente" });
  });

  it("un título en blanco vuelve al título por defecto y se compactan los espacios", () => {
    expect(renombrar(salaVacia(), "   ")).toMatchObject({ ok: true, valor: TITULO_POR_DEFECTO });
    expect(renombrar(salaVacia(), "  Luz   de  tarde ")).toMatchObject({ ok: true, valor: "Luz de tarde" });
  });
});

describe("cookie: serializar y deserializar", () => {
  it("ida y vuelta conserva título, orden, notas con tildes y fechas", () => {
    let sala = salaCon(3, 1, 2);
    const r = anotar(sala, 1, "Señora con sombrilla — ¡qué luz!");
    if (r.ok) sala = r.sala;
    sala = { ...sala, titulo: "Exposición de otoño" };
    expect(deserializarSala(serializarSala(sala))).toEqual(sala);
  });

  it.each([
    ["sin cookie", undefined],
    ["cadena vacía", ""],
    ["base64 que no es JSON", "esto-no-es-json"],
    ["JSON con otra forma", Buffer.from(JSON.stringify({ hola: 1 })).toString("base64url")],
    ["ids negativos", Buffer.from(JSON.stringify({ t: "x", p: [[-1, "", 0]] })).toString("base64url")],
  ])("si la cookie está mal (%s) empieza con la sala vacía", (_caso, valor) => {
    expect(deserializarSala(valor)).toEqual(salaVacia());
  });

  it("si alguien mete duplicados a mano en la cookie se quedan fuera", () => {
    const manipulada = Buffer.from(JSON.stringify({ t: "x", p: [[1, "a", 0], [1, "b", 0], [2, "", 0]] })).toString("base64url");
    expect(ids(deserializarSala(manipulada))).toEqual([1, 2]);
  });

  it("una sala llena con todas las notas al máximo (y con tildes) sigue cabiendo en una cookie", () => {
    let sala = salaCon(...Array.from({ length: MAX_PIEZAS }, (_, i) => 100_000_000 + i));
    for (const p of sala.piezas) {
      const r = anotar(sala, p.obraId, "á".repeat(MAX_NOTA));
      if (r.ok) sala = r.sala;
    }
    expect(cabeEnCookie(sala)).toBe(true);
  });
});
