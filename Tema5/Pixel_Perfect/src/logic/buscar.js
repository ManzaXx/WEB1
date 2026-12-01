import { RECETAS, MAX_INGREDIENTES } from "../data/recetas.js";

// Normaliza una palabra para comparar sin tildes, mayúsculas ni plurales:
// "Patatas" -> "patata", "calabacines" -> "calabacin", "tomates" -> "tomate".
export function normalizar(palabra) {
  const base = palabra
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // quita las tildes
    .trim();

  // Plural en -es tras n, l, r, d, z o j (calabacines, panes): se quita "es"
  if (/[nlrdzj]es$/.test(base)) return base.slice(0, -2);
  // Resto de plurales (patatas, tomates, setas): se quita la "s"
  if (base.endsWith("s")) return base.slice(0, -1);
  return base;
}

// "huevos, patata ,  cebolla" -> ["huevo", "patata", "cebolla"] (sin repetidos)
export function leerIngredientes(texto) {
  const lista = texto
    .split(/[,;\n]| y /)
    .map(normalizar)
    .filter((palabra) => palabra.length > 1);
  return [...new Set(lista)];
}

// Ordena las recetas por qué parte de sus ingredientes ya tienes.
// Devuelve solo las que aprovechan al menos uno, de la que más a la que menos.
export function buscarRecetas(texto, { soloVegetarianas = false } = {}) {
  const todos = leerIngredientes(texto);
  const tengo = todos.slice(0, MAX_INGREDIENTES);

  const resultados = RECETAS.filter((r) => !soloVegetarianas || r.vegetariana)
    .map((receta) => {
      // Un ingrediente cuenta si coincide o si uno contiene al otro ("jamon serrano" / "jamon")
      const tiene = (ing) => {
        const n = normalizar(ing);
        return tengo.some((t) => t === n || t.includes(n) || n.includes(t));
      };
      const tenidos = receta.ingredientes.filter(tiene);
      const faltan = receta.ingredientes.filter((ing) => !tiene(ing));
      const porcentaje = Math.round((tenidos.length / receta.ingredientes.length) * 100);
      return { ...receta, faltan, porcentaje };
    })
    .filter((r) => r.porcentaje > 0)
    .sort((a, b) => b.porcentaje - a.porcentaje || a.faltan.length - b.faltan.length);

  return { tengo, sobran: todos.length - tengo.length, resultados };
}
