// Solo red: peticiones a TheMealDB (la misma API de las misiones M2 y M3).
// Cada URL se guarda en una caché en memoria: volver a escribir un
// ingrediente que ya buscaste no repite la petición.
import { traducir, combinar, tarjeta, ordenarPorPorcentaje } from "../logic/mealdb.js";

const BASE = "https://www.themealdb.com/api/json/v1/1";
const CANDIDATAS = 10; // se piden en detalle las 10 que usan más ingredientes tuyos
const cache = new Map();

// Pide una URL y devuelve el array `meals` (la API dice null si no hay nada).
// La señal permite cancelar la petición si ya has escrito otra cosa.
async function pedir(url, signal) {
  if (cache.has(url)) return cache.get(url);
  const respuesta = await fetch(url, { signal });
  if (!respuesta.ok) throw new Error(`TheMealDB respondió con el código ${respuesta.status}`);
  const json = await respuesta.json();
  const meals = Array.isArray(json?.meals) ? json.meals : [];
  cache.set(url, meals);
  return meals;
}

const porIngrediente = (en, signal) =>
  pedir(`${BASE}/filter.php?i=${encodeURIComponent(en.replace(/\s+/g, "_"))}`, signal);
const porCategoria = (categoria, signal) => pedir(`${BASE}/filter.php?c=${categoria}`, signal);
const detalle = (id, signal) =>
  pedir(`${BASE}/lookup.php?i=${encodeURIComponent(id)}`, signal).then((m) => m[0] ?? null);

// ingredientes: en español y ya normalizados ("huevo", "patata"…)
// Devuelve { total, tarjetas (las 3 mejores), sinResultados (los que no
// sacaron ninguna receta, para avisar) }.
export async function buscarEnMealDB(ingredientes, { soloVegetarianas = false, signal } = {}) {
  const traducidos = ingredientes.map(traducir);

  // 1 · Una petición por cada variante inglesa, todas a la vez
  const respuestas = await Promise.all(
    traducidos.map(async (ingrediente) => {
      const listas = await Promise.all(ingrediente.en.map((en) => porIngrediente(en, signal)));
      return { ingrediente, recetas: listas.flat() };
    }),
  );
  const sinResultados = respuestas
    .filter((r) => r.recetas.length === 0)
    .map((r) => r.ingrediente.es);

  // 2 · Juntarlas y, si se pide, quedarse con las vegetarianas o veganas
  let candidatas = combinar(respuestas);
  if (soloVegetarianas) {
    const [veg, vegan] = await Promise.all([
      porCategoria("Vegetarian", signal),
      porCategoria("Vegan", signal),
    ]);
    const ids = new Set([...veg, ...vegan].map((m) => m.idMeal));
    candidatas = candidatas.filter((c) => ids.has(c.id));
  }

  // 3 · El detalle de las que más usan, para calcular el % y lo que falta
  const terminos = traducidos.flatMap((t) => t.en.map((en) => en.toLowerCase()));
  const detalles = await Promise.all(
    candidatas.slice(0, CANDIDATAS).map((c) => detalle(c.id, signal)),
  );
  const tarjetas = ordenarPorPorcentaje(
    detalles.filter(Boolean).map((d) => tarjeta(d, terminos)),
  ).slice(0, 3);

  return { total: candidatas.length, tarjetas, sinResultados };
}
