import { describe, expect, it, vi } from "vitest";
import { colorDePared, rgbAHsl, tonoPredominante } from "@/lib/museo/color";
import { ArtistaSchema, ObraDetalleSchema, ObraResumenSchema, respuestaUna } from "@/lib/museo/esquemas";
import { construirBusqueda, esTipo, ErrorMuseo, limpiarBusqueda, PAGINA_MAXIMA, paginaValida, pedirAlMuseo } from "@/lib/museo/peticion";

// Respuesta real del museo (recortada) para la obra 136510, «Water Lilies (Agapanthus)».
const OBRA_CRUDA = {
  id: 136510,
  title: "Water Lilies (Agapanthus)",
  creation_date: "c. 1915–26",
  type: "Painting",
  creators: [{ id: 1844, description: "Claude Monet (French, 1840–1926)", role: "artist", biography: "Claude Monet spent his youth…" }],
  images: {
    web: { url: "https://openaccess-cdn.clevelandart.org/1960.81/1960.81_web.jpg", width: "900", height: "419" },
    print: { url: "https://openaccess-cdn.clevelandart.org/1960.81/1960.81_print.jpg", width: "3400", height: "1581" },
  },
  technique: "oil on canvas",
  measurements: "Unframed: 201.3 x 425.6 cm",
  department: "Modern European Painting and Sculpture",
  culture: ["France, late 19th century-early 20th century"],
  description: "<p>A skilled horticulturalist &amp; artist.</p><p>Second paragraph.</p>",
  did_you_know: "Monet designed the garden himself.",
  creditline: "John L. Severance Fund",
  url: "https://clevelandart.org/art/1960.81",
  share_license_status: "CC0",
};

const json = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
const fetchQueResponde = (respuesta: Response) => vi.fn<typeof fetch>().mockResolvedValue(respuesta);
const esquemaObra = respuestaUna(ObraDetalleSchema);
const params = new URLSearchParams();

describe("pedirAlMuseo", () => {
  it("transforma la obra cruda al modelo en español (medidas de imagen de texto a número)", async () => {
    const r = await pedirAlMuseo("/artworks/136510", params, esquemaObra, { fetcher: fetchQueResponde(json({ data: OBRA_CRUDA })) });
    expect(r?.data).toMatchObject({
      id: 136510,
      titulo: "Water Lilies (Agapanthus)",
      artista: "Claude Monet",
      artistaId: 1844,
      imagen: { url: OBRA_CRUDA.images.web.url, ancho: 900, alto: 419 },
      imagenGrande: { ancho: 3400, alto: 1581 },
      descripcion: ["A skilled horticulturalist & artist.", "Second paragraph."],
      curiosidad: "Monet designed the garden himself.",
      dominioPublico: true,
    });
  });

  it("un 404 del museo es null (la página hará notFound), no un error", async () => {
    const r = await pedirAlMuseo("/artworks/1", params, esquemaObra, { fetcher: fetchQueResponde(json({ detail: "Not found" }, 404)) });
    expect(r).toBeNull();
  });

  it("un 5xx del museo lanza ErrorMuseo de tipo http con el estado", async () => {
    const promesa = pedirAlMuseo("/artworks/1", params, esquemaObra, { fetcher: fetchQueResponde(json({}, 503)) });
    await expect(promesa).rejects.toMatchObject({ name: "ErrorMuseo", tipo: "http", estado: 503 });
  });

  it("si la red falla lanza ErrorMuseo de tipo red", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("fetch failed"));
    const promesa = pedirAlMuseo("/x", params, esquemaObra, { fetcher });
    await expect(promesa).rejects.toBeInstanceOf(ErrorMuseo);
    await expect(promesa).rejects.toMatchObject({ tipo: "red" });
  });

  it("si los datos no cumplen el esquema lanza ErrorMuseo de tipo datos", async () => {
    const roto = { data: { ...OBRA_CRUDA, id: "no-soy-un-numero" } };
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher: fetchQueResponde(json(roto)) })).rejects.toMatchObject({ tipo: "datos" });
  });

  it("si la respuesta no es JSON lanza ErrorMuseo de tipo datos", async () => {
    const fetcher = fetchQueResponde(new Response("<html>mantenimiento</html>", { status: 200 }));
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher })).rejects.toMatchObject({ tipo: "datos" });
  });

  it("construye la URL del API con los parámetros", async () => {
    const fetcher = fetchQueResponde(json({ data: OBRA_CRUDA }));
    await pedirAlMuseo("/artworks/136510", new URLSearchParams({ fields: "id" }), esquemaObra, { fetcher });
    expect(fetcher.mock.calls[0][0]).toBe("https://openaccess-api.clevelandart.org/api/artworks/136510?fields=id");
  });
});

describe("modelo de obra con datos incompletos o raros", () => {
  it("rellena título y autor y deja a null lo que falta", () => {
    const obra = ObraDetalleSchema.parse({ id: 5, title: "  ", creators: [], images: null });
    expect(obra).toMatchObject({ titulo: "Sin título", artista: "Autor desconocido", imagen: null, descripcion: [], dominioPublico: false });
  });

  it("si no hay imagen de impresión, la grande es la de muro", () => {
    const obra = ObraResumenSchema.parse({ ...OBRA_CRUDA, images: { web: OBRA_CRUDA.images.web } });
    expect(obra.imagenGrande).toEqual(obra.imagen);
  });

  it("rechaza imágenes que no vienen del CDN del museo (next/image no podría servirlas)", () => {
    const ajena = { ...OBRA_CRUDA, images: { web: { url: "https://evil.example/x.jpg", width: "1", height: "1" } } };
    expect(ObraResumenSchema.safeParse(ajena).success).toBe(false);
  });

  it("prefiere al creador con rol de artista aunque no sea el primero", () => {
    const obra = ObraResumenSchema.parse({
      ...OBRA_CRUDA,
      creators: [{ id: 1, description: "Some Publisher", role: "publisher" }, { id: 2, description: "Katsushika Hokusai (Japanese, 1760–1849)", role: "artist" }],
    });
    expect(obra).toMatchObject({ artista: "Katsushika Hokusai", artistaId: 2 });
  });

  it("un año de nacimiento ilegible no tumba al artista", () => {
    const a = ArtistaSchema.parse({ id: "1844", name: "Claude Monet", birth_year: "c. 1840?", death_year: "1926" });
    expect(a).toMatchObject({ id: 1844, nacimiento: null, muerte: 1926 });
  });
});

describe("construirBusqueda", () => {
  const campos = ["id", "title"];

  it("siempre pide obras con imagen y CC0, y solo los campos necesarios", () => {
    const p = construirBusqueda({}, campos);
    expect(p.get("has_image")).toBe("1");
    expect(p.get("cc0")).toBe("1");
    expect(p.get("fields")).toBe("id,title");
    expect(p.has("q")).toBe(false);
  });

  it("limpia el texto y lo recorta a 100 caracteres", () => {
    expect(construirBusqueda({ texto: "  water lilies  " }, campos).get("q")).toBe("water lilies");
    expect(construirBusqueda({ texto: "x".repeat(300) }, campos).get("q")).toHaveLength(100);
  });

  it("traduce la página a un desplazamiento (skip)", () => {
    expect(construirBusqueda({ pagina: 1 }, campos).get("skip")).toBe("0");
    expect(construirBusqueda({ pagina: 3, porPagina: 24 }, campos).get("skip")).toBe("48");
  });

  it("añade tipo y artista solo si vienen", () => {
    const p = construirBusqueda({ tipo: "Painting", artista: " Claude Monet " }, campos);
    expect(p.get("type")).toBe("Painting");
    expect(p.get("artists")).toBe("Claude Monet");
  });
});

describe("paginaValida y esTipo (lo que llega de la URL)", () => {
  it.each([
    [undefined, 1],
    ["abc", 1],
    ["0", 1],
    ["-3", 1],
    ["2.7", 2],
    ["99999", PAGINA_MAXIMA],
  ])("la página %s se queda en %s", (entrada, esperada) => {
    expect(paginaValida(entrada)).toBe(esperada);
  });

  it("solo acepta los tipos conocidos", () => {
    expect(esTipo("Painting")).toBe(true);
    expect(esTipo("painting")).toBe(false);
    expect(esTipo("toString")).toBe(false); // no vale una clave heredada del prototipo
    expect(esTipo(undefined)).toBe(false);
  });
});

describe("color de la pared", () => {
  it("convierte RGB a HSL", () => {
    expect(rgbAHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbAHsl(0, 0, 255)).toEqual({ h: 240, s: 100, l: 50 });
    expect(rgbAHsl(128, 128, 128)).toEqual({ h: 0, s: 0, l: 50 });
  });

  it("aguanta valores fuera de rango", () => {
    expect(rgbAHsl(300, -20, 0)).toEqual(rgbAHsl(255, 0, 0));
  });

  it("la pared conserva el tono pero nunca pasa del 35 % de saturación", () => {
    expect(colorDePared({ h: 200, s: 100, l: 40 })).toEqual({ h: 200, s: 35 });
    expect(colorDePared({ h: 30, s: 20, l: 60 })).toEqual({ h: 30, s: 18 });
  });
});

describe("tonoPredominante (de los píxeles de la imagen al tono de la pared)", () => {
  /** Repite un color RGB `veces` veces en un array plano r, g, b, r, g, b… */
  const pixeles = (...grupos: Array<[number, number, number, number]>) =>
    grupos.flatMap(([r, g, b, veces]) => Array.from({ length: veces }, () => [r, g, b]).flat());

  it("un poco de naranja vivo sobre mucho negro y gris da naranja, no gris", () => {
    const tono = tonoPredominante(pixeles([0, 0, 0, 60], [128, 128, 128, 30], [255, 128, 0, 10]));
    expect(tono.h).toBe(30);
    expect(tono.s).toBe(100);
  });

  it("una imagen en escala de grises no tiene tono ni saturación", () => {
    expect(tonoPredominante(pixeles([20, 20, 20, 5], [200, 200, 200, 5]))).toMatchObject({ h: 0, s: 0 });
  });

  it("promedia el tono como ángulo: rojo de 350° y de 10° da 0°, no 180°", () => {
    const rojoFrio = [255, 0, 43] as const; // ≈ 350°
    const rojoCalido = [255, 43, 0] as const; // ≈ 10°
    const tono = tonoPredominante(pixeles([...rojoFrio, 5], [...rojoCalido, 5]));
    expect(tono.h === 0 || tono.h === 359 || tono.h === 1).toBe(true);
  });

  it("sin píxeles devuelve un tono neutro en vez de NaN", () => {
    expect(tonoPredominante([])).toEqual({ h: 0, s: 0, l: 0 });
    expect(tonoPredominante([255, 0])).toEqual({ h: 0, s: 0, l: 0 }); // trío incompleto
  });
});

describe("limpiarBusqueda (el cortafuegos del museo da 403 a lo que parece HTML)", () => {
  it.each([
    ["<script>alert(1)</script>", "alert(1)"],
    ["<b>monet</b> & co", "monet & co"],
    ["a < b > c", "a b c"],
    ["1 < 2", "1 2"],
    ["water lilies 50%", "water lilies 50%"],
    ["   ", ""],
  ])("«%s» → «%s»", (entrada, salida) => {
    expect(limpiarBusqueda(entrada)).toBe(salida);
  });

  it("construirBusqueda usa siempre el texto limpio", () => {
    expect(construirBusqueda({ texto: "<img src=x onerror=alert(1)>monet" }, ["id"]).get("q")).toBe("monet");
  });
});
