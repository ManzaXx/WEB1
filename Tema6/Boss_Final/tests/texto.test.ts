import { describe, expect, it } from "vitest";
import { decodificarEntidades, htmlAParrafos, nombreCorto, recortar } from "@/lib/texto";

describe("htmlAParrafos", () => {
  it("separa por párrafos y quita las etiquetas internas", () => {
    const html = "<p>In <em>Ferris Bueller’s Day Off</em>, Cameron…</p>\n<p>Second <a href='x'>link</a>.</p>";
    expect(htmlAParrafos(html)).toEqual(["In Ferris Bueller’s Day Off, Cameron…", "Second link."]);
  });

  it("no ejecuta ni conserva scripts: solo queda texto", () => {
    const parrafos = htmlAParrafos('<p>Hola<script>alert("x")</script></p>');
    expect(parrafos.join(" ")).not.toMatch(/<|>/);
  });

  it("descarta párrafos vacíos y aguanta null", () => {
    expect(htmlAParrafos("<p> </p><p>Uno</p><p></p>")).toEqual(["Uno"]);
    expect(htmlAParrafos(null)).toEqual([]);
  });
});

describe("decodificarEntidades", () => {
  it("decodifica entidades con nombre, decimales y hexadecimales", () => {
    expect(decodificarEntidades("Tom &amp; Jerry &#8212; &#x2014; &hellip;")).toBe("Tom & Jerry — — …");
  });

  it("deja tal cual las entidades desconocidas o fuera de rango", () => {
    expect(decodificarEntidades("&inventada; &#99999999;")).toBe("&inventada; &#99999999;");
  });
});

describe("recortar", () => {
  it("no toca los textos cortos", () => {
    expect(recortar("Corto", 10)).toBe("Corto");
  });

  it("corta en una palabra completa con elipsis real y nunca pasa del máximo", () => {
    const r = recortar("Una descripción bastante larga de un cuadro famoso", 25);
    expect(r.endsWith("…")).toBe(true);
    expect(r.length).toBeLessThanOrEqual(25);
    expect(r).toBe("Una descripción bastante…");
  });
});

describe("nombreCorto", () => {
  it("se queda con el nombre sin nacionalidad ni fechas", () => {
    expect(nombreCorto("Georges Seurat (French, 1859–1891)")).toBe("Georges Seurat");
    expect(nombreCorto("Claude Monet\nFrench, 1840-1926")).toBe("Claude Monet");
  });

  it("da un texto útil si no hay autor", () => {
    expect(nombreCorto(null)).toBe("Autor desconocido");
    expect(nombreCorto("")).toBe("Autor desconocido");
  });
});
