import { describe, expect, it, vi } from "vitest";
import { crearSlugExpo, leerSlugExpo } from "@/lib/expo";
import { ErrorSala, mensajeDe, salaApi } from "@/lib/sala/cliente";

describe("cliente del API (salaApi)", () => {
  it("convierte un error del servidor en ErrorSala con su mensaje y código", async () => {
    const f = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ error: { codigo: "sala-llena", mensaje: "Tu sala ya tiene 10 obras." } }), { status: 409 }),
    );
    const promesa = salaApi.colgar(5, f);
    await expect(promesa).rejects.toBeInstanceOf(ErrorSala);
    await expect(promesa).rejects.toMatchObject({ estado: 409, codigo: "sala-llena", message: "Tu sala ya tiene 10 obras." });
  });

  it("si el error no trae JSON usa un mensaje genérico", async () => {
    const f = vi.fn<typeof fetch>().mockResolvedValue(new Response("<html>502</html>", { status: 502 }));
    await expect(salaApi.vaciar(f)).rejects.toMatchObject({ estado: 502, codigo: "desconocido" });
  });

  it("un 204 devuelve null y no intenta leer cuerpo", async () => {
    const f = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    await expect(salaApi.descolgar(5, f)).resolves.toBeNull();
  });

  it("manda JSON con su cabecera solo cuando hay cuerpo", async () => {
    const f = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ titulo: "X" }), { status: 200 }));
    await salaApi.renombrar("X", f);
    expect(f.mock.calls[0][1]).toMatchObject({ method: "PATCH", headers: { "Content-Type": "application/json" }, body: '{"titulo":"X"}' });
    await salaApi.vaciar(vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 })));
  });

  it("mensajeDe da un texto útil para cualquier error", () => {
    expect(mensajeDe(new ErrorSala("Concreto", 400, "x"))).toBe("Concreto");
    expect(mensajeDe(new Error("interno"))).toBe("Algo ha fallado. Vuelve a probar.");
  });
});

describe("enlaces de exposición compartida", () => {
  it("ida y vuelta: título y orden de las obras", () => {
    const slug = crearSlugExpo("Luz de tarde", [135382, 125249, 141549]);
    expect(slug).toBe("luz-de-tarde--135382-125249-141549");
    expect(leerSlugExpo(slug)).toEqual({ titulo: "Luz de tarde", ids: [135382, 125249, 141549] });
  });

  it("un título sin letras útiles sigue dando un enlace válido", () => {
    expect(crearSlugExpo("¡¿?!", [1])).toBe("exposicion--1");
  });

  it("quita repetidos y no deja pasar de 10 obras", () => {
    const ids = Array.from({ length: 15 }, (_, i) => i + 1);
    expect(leerSlugExpo(`x--1-1-2-${ids.join("-")}`)?.ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it.each([
    ["sin separador", "luz-de-tarde"],
    ["sin ids", "luz-de-tarde--"],
    ["ids con letras", "luz--12a-3"],
    ["solo ceros", "luz--0-0"],
  ])("rechaza enlaces rotos (%s)", (_caso, slug) => {
    expect(leerSlugExpo(slug)).toBeNull();
  });
});
