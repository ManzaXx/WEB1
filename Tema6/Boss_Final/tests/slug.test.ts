import { describe, expect, it } from "vitest";
import { crearSlug, idDesdeSlug, slugificar } from "@/lib/slug";

describe("slugificar", () => {
  it("quita tildes, eñes y signos y deja guiones simples", () => {
    expect(slugificar("La Anunciación — ¿El Greco?")).toBe("la-anunciacion-el-greco");
    expect(slugificar("Niño   con  perro")).toBe("nino-con-perro");
  });

  it("convierte & en «y» y no deja guiones en los bordes", () => {
    expect(slugificar("  Arrival & Departure!! ")).toBe("arrival-y-departure");
  });

  it("corta los títulos larguísimos en una palabra completa", () => {
    const largo = "A Sunday on La Grande Jatte and many other very long words that keep going forever";
    const slug = slugificar(largo);
    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug.endsWith("-")).toBe(false);
    expect(largo.toLowerCase().replace(/ /g, "-").startsWith(slug)).toBe(true);
  });

  it("devuelve cadena vacía si no queda nada aprovechable", () => {
    expect(slugificar("¡¿…?!")).toBe("");
    expect(slugificar("")).toBe("");
  });
});

describe("crearSlug + idDesdeSlug (ida y vuelta)", () => {
  it("añade el id al final y se puede recuperar", () => {
    const slug = crearSlug("The Bedroom", 28560);
    expect(slug).toBe("the-bedroom-28560");
    expect(idDesdeSlug(slug)).toBe(28560);
  });

  it("si el título no da texto, el slug es solo el id", () => {
    expect(crearSlug(null, 77)).toBe("77");
    expect(crearSlug("???", 77)).toBe("77");
    expect(idDesdeSlug("77")).toBe(77);
  });

  it("un título que acaba en número no confunde el id", () => {
    expect(idDesdeSlug(crearSlug("Composition 8", 12345))).toBe(12345);
  });
});

describe("idDesdeSlug rechaza lo que no es un id válido", () => {
  it.each([
    ["sin número", "la-siesta"],
    ["cero", "obra-0"],
    ["número con letras pegadas", "obra-12a"],
    ["demasiado largo", "obra-12345678901"],
    ["vacío", ""],
    ["número en medio", "1234-la-siesta"],
  ])("%s → null", (_caso, slug) => {
    expect(idDesdeSlug(slug)).toBeNull();
  });
});
