// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ObraDetalle, ObraResumen } from "@/lib/museo/esquemas";
import { ErrorMuseo } from "@/lib/museo/peticion";
import { MAX_PIEZAS, serializarSala, type Sala } from "@/lib/sala/modelo";

// Los handlers se llaman como los llamaría Next: con un NextRequest y, en la ruta dinámica, con
// un contexto cuyo `params` es una promesa. Solo se sustituye el museo (red) por un doble.

vi.mock("server-only", () => ({}));
vi.mock("@/lib/museo/api", () => ({ obtenerObra: vi.fn(), obtenerObras: vi.fn() }));

const museo = await import("@/lib/museo/api");
const coleccion = await import("@/app/api/sala/route");
const pieza = await import("@/app/api/sala/[obraId]/route");

const obra = (id: number, extra: Partial<ObraDetalle> = {}) =>
  ({
    id,
    titulo: `Obra ${id}`,
    artista: "Alguien",
    artistaId: 1,
    fecha: "1890",
    imagen: { url: `https://openaccess-cdn.clevelandart.org/${id}/web.jpg`, ancho: 900, alto: 700 },
    dominioPublico: true,
    ...extra,
  }) as ObraDetalle;

const URL_BASE = "http://localhost:3000/api/sala";

function peticion(ruta = "", { metodo = "GET", cuerpo, sala, tipo = "application/json" }: { metodo?: string; cuerpo?: unknown; sala?: Sala; tipo?: string | null } = {}) {
  const headers = new Headers();
  if (tipo && cuerpo !== undefined) headers.set("content-type", tipo);
  if (sala) headers.set("cookie", `tu-sala=${serializarSala(sala)}`);
  const body = cuerpo === undefined ? undefined : typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo);
  return new NextRequest(`${URL_BASE}${ruta}`, { method: metodo, headers, body });
}

const ctx = (obraId: string) => ({ params: Promise.resolve({ obraId }) });

/** Lee la sala que el handler dejó en Set-Cookie, decodificándola como lo haría el navegador. */
async function salaGuardada(res: Response): Promise<Sala | null> {
  const valor = /tu-sala=([^;]*)/.exec(res.headers.get("set-cookie") ?? "")?.[1];
  if (valor === undefined) return null;
  const { deserializarSala } = await import("@/lib/sala/modelo");
  return deserializarSala(valor);
}

const salaDe = (...ids: number[]): Sala => ({ titulo: "Mi exposición", piezas: ids.map((obraId) => ({ obraId, nota: "", colgadaEn: 0 })) });

beforeEach(() => {
  vi.mocked(museo.obtenerObra).mockReset().mockImplementation(async (id) => obra(id));
  vi.mocked(museo.obtenerObras).mockReset().mockImplementation(async (ids) => ids.map((id) => obra(id) as ObraResumen));
});

describe("GET /api/sala", () => {
  it("sin cookie devuelve 200 con la sala vacía y el máximo", async () => {
    const res = await coleccion.GET(peticion());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ titulo: "Mi exposición", piezas: [], total: 0, max: MAX_PIEZAS });
  });

  it("devuelve las piezas en su orden con los datos del museo y sin caché compartida", async () => {
    const res = await coleccion.GET(peticion("", { sala: salaDe(3, 1) }));
    const cuerpo = await res.json();
    expect(cuerpo.piezas.map((p: { obra: ObraResumen }) => p.obra.titulo)).toEqual(["Obra 3", "Obra 1"]);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
  });

  it("si el museo está caído responde 502", async () => {
    vi.mocked(museo.obtenerObras).mockRejectedValue(new ErrorMuseo("caído", "red"));
    const res = await coleccion.GET(peticion("", { sala: salaDe(1) }));
    expect(res.status).toBe(502);
    expect((await res.json()).error.codigo).toBe("museo-no-disponible");
  });
});

describe("POST /api/sala", () => {
  it("cuelga la obra: 201, Location y la cookie httpOnly con la sala nueva", async () => {
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 28560, nota: "La cama" } }));
    expect(res.status).toBe(201);
    expect(res.headers.get("location")).toBe("/api/sala/28560");
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(res.headers.get("set-cookie")).toMatch(/SameSite=lax/i);
    expect((await salaGuardada(res))?.piezas).toMatchObject([{ obraId: 28560, nota: "La cama" }]);
    expect((await res.json()).obra.titulo).toBe("Obra 28560");
  });

  it("409 si la obra ya está colgada y no toca la cookie", async () => {
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 1 }, sala: salaDe(1) }));
    expect(res.status).toBe(409);
    expect((await res.json()).error.codigo).toBe("obra-repetida");
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("409 si la sala está llena", async () => {
    const llena = salaDe(...Array.from({ length: MAX_PIEZAS }, (_, i) => i + 1));
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 500 }, sala: llena }));
    expect(res.status).toBe(409);
    expect((await res.json()).error.codigo).toBe("sala-llena");
  });

  it("422 si el museo no tiene esa obra, sin fiarse del cliente", async () => {
    vi.mocked(museo.obtenerObra).mockResolvedValue(null);
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 999999 } }));
    expect(res.status).toBe(422);
    expect((await res.json()).error.codigo).toBe("obra-inexistente");
  });

  it("422 si la obra existe pero no tiene imagen", async () => {
    vi.mocked(museo.obtenerObra).mockResolvedValue(obra(7, { imagen: null }));
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 7 } }));
    expect(res.status).toBe(422);
    expect((await res.json()).error.codigo).toBe("obra-sin-imagen");
  });

  it("422 si la obra no es de dominio público", async () => {
    vi.mocked(museo.obtenerObra).mockResolvedValue(obra(8, { dominioPublico: false }));
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 8 } }));
    expect(res.status).toBe(422);
  });

  it("422 con el error en el campo exacto si el cuerpo no es válido", async () => {
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: -4 } }));
    expect(res.status).toBe(422);
    const { error } = await res.json();
    expect(error.campos).toEqual({ obraId: "El id tiene que ser positivo." });
    expect(museo.obtenerObra).not.toHaveBeenCalled();
  });

  it("400 si el cuerpo no es JSON", async () => {
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: "{obraId: 1" }));
    expect(res.status).toBe(400);
  });

  it("415 si no se manda como JSON", async () => {
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: "obraId=1", tipo: "application/x-www-form-urlencoded" }));
    expect(res.status).toBe(415);
  });

  it("502 si el museo falla al comprobar la obra", async () => {
    vi.mocked(museo.obtenerObra).mockRejectedValue(new ErrorMuseo("500", "http", 500));
    const res = await coleccion.POST(peticion("", { metodo: "POST", cuerpo: { obraId: 1 } }));
    expect(res.status).toBe(502);
  });
});

describe("PATCH y DELETE /api/sala", () => {
  it("PATCH renombra la exposición", async () => {
    const res = await coleccion.PATCH(peticion("", { metodo: "PATCH", cuerpo: { titulo: "  Luz de tarde " }, sala: salaDe(1) }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ titulo: "Luz de tarde" });
    expect((await salaGuardada(res))?.titulo).toBe("Luz de tarde");
  });

  it("PATCH rechaza campos que no existen (esquema estricto)", async () => {
    const res = await coleccion.PATCH(peticion("", { metodo: "PATCH", cuerpo: { titulo: "Hola", admin: true } }));
    expect(res.status).toBe(422);
  });

  it("DELETE vacía la sala con 204 y sin cuerpo", async () => {
    const res = await coleccion.DELETE();
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect((await salaGuardada(res))?.piezas).toEqual([]);
  });
});

describe("/api/sala/[obraId]", () => {
  it("GET de una pieza colgada devuelve su posición y su obra", async () => {
    const res = await pieza.GET(peticion("/2", { sala: salaDe(1, 2) }), ctx("2"));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ obraId: 2, posicion: 1, obra: { titulo: "Obra 2" } });
  });

  it("GET de una obra que no está colgada es 404", async () => {
    const res = await pieza.GET(peticion("/5", { sala: salaDe(1) }), ctx("5"));
    expect(res.status).toBe(404);
  });

  it.each(["abc", "0", "-3", "1.5"])("un id «%s» en la URL es 400", async (id) => {
    const res = await pieza.GET(peticion(`/${id}`), ctx(id));
    expect(res.status).toBe(400);
    expect((await res.json()).error.codigo).toBe("id-invalido");
  });

  it("PATCH cambia nota y posición a la vez", async () => {
    const res = await pieza.PATCH(peticion("/3", { metodo: "PATCH", cuerpo: { nota: "Al fondo", posicion: 0 }, sala: salaDe(1, 2, 3) }), ctx("3"));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ obraId: 3, nota: "Al fondo", posicion: 0 });
    expect((await salaGuardada(res))?.piezas.map((p) => p.obraId)).toEqual([3, 1, 2]);
  });

  it("PATCH sin nota ni posición es 422", async () => {
    const res = await pieza.PATCH(peticion("/1", { metodo: "PATCH", cuerpo: {}, sala: salaDe(1) }), ctx("1"));
    expect(res.status).toBe(422);
  });

  it("PATCH de una pieza que no está es 404 y no guarda nada", async () => {
    const res = await pieza.PATCH(peticion("/9", { metodo: "PATCH", cuerpo: { nota: "x" }, sala: salaDe(1) }), ctx("9"));
    expect(res.status).toBe(404);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("DELETE descuelga con 204 y la segunda vez da 404", async () => {
    const primera = await pieza.DELETE(peticion("/1", { metodo: "DELETE", sala: salaDe(1, 2) }), ctx("1"));
    expect(primera.status).toBe(204);
    const salaTras = await salaGuardada(primera);
    expect(salaTras?.piezas.map((p) => p.obraId)).toEqual([2]);

    const segunda = await pieza.DELETE(peticion("/1", { metodo: "DELETE", sala: salaTras! }), ctx("1"));
    expect(segunda.status).toBe(404);
  });
});
