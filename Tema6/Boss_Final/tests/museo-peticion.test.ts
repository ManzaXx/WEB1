import { describe, expect, it, vi } from "vitest";
import { ObraDetalleSchema, respuestaUna } from "@/lib/museo/esquemas";
import { construirBusqueda, ErrorMuseo, PAGINA_MAXIMA, pedirAlMuseo } from "@/lib/museo/peticion";

const OBRA_CRUDA = {
  id: 27992,
  title: "A Sunday on La Grande Jatte — 1884",
  artist_display: "Georges Seurat (French, 1859–1891)",
  artist_id: 40482,
  artist_title: "Georges Seurat",
  date_display: "1884–86",
  image_id: "2d484387-2509-5e8e-2c43-22f9981972eb",
  thumbnail: { lqip: "data:image/gif;base64,R0l", width: 9310, height: 6237, alt_text: "Large painting of people." },
  color: { h: 59.4, s: 12, l: 52, percentage: 0.002 },
  medium_display: "Oil on canvas",
  description: "<p>Uno &amp; dos.</p><p>Tres.</p>",
  is_public_domain: true,
};

const fetchQueResponde = (respuesta: Response) => vi.fn<typeof fetch>().mockResolvedValue(respuesta);
const json = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });
const esquemaObra = respuestaUna(ObraDetalleSchema);
const params = new URLSearchParams();

describe("pedirAlMuseo", () => {
  it("transforma la obra cruda al modelo en español", async () => {
    const obra = await pedirAlMuseo("/artworks/27992", params, esquemaObra, { fetcher: fetchQueResponde(json({ data: OBRA_CRUDA })) });
    expect(obra?.data).toMatchObject({
      id: 27992,
      titulo: "A Sunday on La Grande Jatte — 1884",
      artista: "Georges Seurat",
      tecnica: "Oil on canvas",
      descripcion: ["Uno & dos.", "Tres."],
      dominioPublico: true,
      color: { h: 59, s: 12, l: 52 },
    });
  });

  it("un 404 del museo es null (la página hará notFound), no un error", async () => {
    const r = await pedirAlMuseo("/artworks/1", params, esquemaObra, { fetcher: fetchQueResponde(json({ status: 404 }, 404)) });
    expect(r).toBeNull();
  });

  it("un 500 del museo lanza ErrorMuseo de tipo http con el estado", async () => {
    const promesa = pedirAlMuseo("/artworks/1", params, esquemaObra, { fetcher: fetchQueResponde(json({}, 503)) });
    await expect(promesa).rejects.toMatchObject({ name: "ErrorMuseo", tipo: "http", estado: 503 });
  });

  it("si la red falla lanza ErrorMuseo de tipo red", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new TypeError("fetch failed"));
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher })).rejects.toBeInstanceOf(ErrorMuseo);
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher })).rejects.toMatchObject({ tipo: "red" });
  });

  it("si los datos no cumplen el esquema lanza ErrorMuseo de tipo datos", async () => {
    const sinId = { data: { ...OBRA_CRUDA, id: "no-soy-un-numero" } };
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher: fetchQueResponde(json(sinId)) })).rejects.toMatchObject({ tipo: "datos" });
  });

  it("si la respuesta no es JSON lanza ErrorMuseo de tipo datos", async () => {
    const fetcher = fetchQueResponde(new Response("<html>mantenimiento</html>", { status: 200 }));
    await expect(pedirAlMuseo("/x", params, esquemaObra, { fetcher })).rejects.toMatchObject({ tipo: "datos" });
  });

  it("manda la cabecera de identificación que pide el museo", async () => {
    const fetcher = fetchQueResponde(json({ data: OBRA_CRUDA }));
    await pedirAlMuseo("/artworks/27992", new URLSearchParams({ fields: "id" }), esquemaObra, { fetcher });
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://api.artic.edu/api/v1/artworks/27992?fields=id");
    expect((init?.headers as Record<string, string>)["AIC-User-Agent"]).toMatch(/tu-sala/);
  });
});

describe("modelo de obra con datos incompletos", () => {
  it("rellena título y autor y deja a null lo que falta", () => {
    const obra = ObraDetalleSchema.parse({ id: 5, title: "  ", artist_display: null, image_id: null });
    expect(obra).toMatchObject({ titulo: "Sin título", artista: "Autor desconocido", imageId: null, color: null, descripcion: [] });
  });
});

describe("construirBusqueda", () => {
  const campos = ["id", "title"];

  it("siempre filtra por dominio público y con imagen", () => {
    const p = construirBusqueda({}, campos);
    expect(p.get("query[bool][must][0][term][is_public_domain]")).toBe("true");
    expect(p.get("query[bool][must][1][exists][field]")).toBe("image_id");
    expect(p.get("fields")).toBe("id,title");
    expect([...p.keys()].some((k) => k.includes("multi_match"))).toBe(false);
  });

  it("el texto va como multi_match obligatorio con operador and", () => {
    const p = construirBusqueda({ texto: "  van gogh  " }, campos);
    expect(p.get("query[bool][must][2][multi_match][query]")).toBe("van gogh");
    expect(p.get("query[bool][must][2][multi_match][operator]")).toBe("and");
  });

  it("con artista, el filtro del artista va antes que el texto", () => {
    const p = construirBusqueda({ texto: "bedroom", artistaId: 40610 }, campos);
    expect(p.get("query[bool][must][2][term][artist_id]")).toBe("40610");
    expect(p.get("query[bool][must][3][multi_match][query]")).toBe("bedroom");
  });

  it.each([
    [0, "1"],
    [-3, "1"],
    [2.7, "2"],
    [9999, String(PAGINA_MAXIMA)],
  ])("la página %s se ajusta a %s (el museo no pasa del resultado 1000)", (pagina, esperada) => {
    expect(construirBusqueda({ pagina }, campos).get("page")).toBe(esperada);
  });
});
