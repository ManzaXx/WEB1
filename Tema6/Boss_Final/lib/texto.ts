// Utilidades de texto para los datos del museo.
// Las descripciones llegan en HTML. En vez de pintarlas con dangerouslySetInnerHTML (y confiar
// en un HTML ajeno) las paso a texto plano por párrafos: React las escapa al renderizar.

const ENTIDADES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: "\"",
  apos: "'",
  nbsp: " ",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

export function decodificarEntidades(texto: string): string {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entera, cuerpo: string) => {
    if (cuerpo[0] === "#") {
      const codigo = cuerpo[1].toLowerCase() === "x" ? parseInt(cuerpo.slice(2), 16) : parseInt(cuerpo.slice(1), 10);
      return Number.isFinite(codigo) && codigo > 0 && codigo <= 0x10ffff ? String.fromCodePoint(codigo) : entera;
    }
    return ENTIDADES[cuerpo.toLowerCase()] ?? entera;
  });
}

/** «<p>Uno</p><p>Dos <em>tres</em></p>» → ["Uno", "Dos tres"]. Nunca devuelve párrafos vacíos. */
export function htmlAParrafos(html: string | null | undefined): string[] {
  if (!html) return [];
  return html
    .split(/<\/p>|<br\s*\/?>\s*<br\s*\/?>/i)
    .map((trozo) => decodificarEntidades(trozo.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim())
    .filter((parrafo) => parrafo.length > 0);
}

/** Recorta en la última palabra completa y añade una elipsis real. */
export function recortar(texto: string, maximo: number): string {
  if (texto.length <= maximo) return texto;
  const corte = texto.slice(0, maximo - 1);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > maximo * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s,.;:]+$/, "")}…`;
}

/** «Georges Seurat (French, 1859–1891)» → «Georges Seurat». Para las cartelas cortas. */
export function nombreCorto(artistDisplay: string | null | undefined): string {
  if (!artistDisplay) return "Autor desconocido";
  return artistDisplay.split("\n")[0].replace(/\s*\(.*$/, "").trim() || "Autor desconocido";
}
