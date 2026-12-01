// Lógica pura sobre los datos de TheMealDB: ni red ni React, se puede probar
// en la consola. La red está en api/mealdb.js.
import { DICCIONARIO, DESPENSA, AL_ESPANOL, CON_TILDE } from "../data/diccionario.js";

const CAMPOS = 20; // TheMealDB trae strIngredient1 … strIngredient20

// "huevo" -> { es: "huevo", en: ["Egg", "Eggs"], conocido: true }
// Si no está en el diccionario se busca tal cual (por si lo escribes en inglés):
// "spinach" -> ["Spinach"]
export function traducir(es) {
  const en = DICCIONARIO[es];
  if (en) return { es, en, conocido: true };
  const tal = es.replace(/\b\w/g, (letra) => letra.toUpperCase());
  return { es, en: [tal], conocido: false };
}

// respuestas: [{ ingrediente: {es, en}, recetas: [{idMeal, strMeal, strMealThumb}] }]
// Junta todas las listas, apunta qué ingredientes TUYOS usa cada receta y pone
// primero las que usan más. Las variantes de un mismo ingrediente (Egg/Eggs)
// cuentan una sola vez.
export function combinar(respuestas) {
  const porId = new Map();
  for (const { ingrediente, recetas } of respuestas) {
    for (const r of recetas) {
      const previa = porId.get(r.idMeal) ?? {
        id: r.idMeal,
        nombre: r.strMeal?.trim() || "Receta sin nombre",
        foto: r.strMealThumb,
        usa: new Set(),
      };
      previa.usa.add(ingrediente.es);
      porId.set(r.idMeal, previa);
    }
  }
  return [...porId.values()].sort(
    (a, b) => b.usa.size - a.usa.size || a.nombre.localeCompare(b.nombre),
  );
}

const enDespensa = (nombre) => DESPENSA.includes(nombre.toLowerCase());

// "Onions" -> "cebolla"; si no se conoce, el nombre inglés en minúsculas
const alEspanol = (nombre) => {
  const es = AL_ESPANOL[nombre.toLowerCase()];
  return es ? (CON_TILDE[es] ?? es) : nombre.toLowerCase();
};

// Detalle de una receta (lookup.php) + lo que tienes -> la tarjeta del probador.
// terminos: todas las variantes inglesas de tus ingredientes, en minúsculas.
export function tarjeta(cruda, terminos) {
  const ingredientes = Array.from({ length: CAMPOS }, (_, i) => cruda[`strIngredient${i + 1}`])
    .map((nombre) => nombre?.trim())
    .filter((nombre) => nombre && !enDespensa(nombre));

  // Un ingrediente de la receta cuenta como tuyo si coincide con alguna
  // variante ("Eggs" contiene "egg"; "Red Pepper" es "red pepper")
  const tienes = (nombre) => {
    const n = nombre.toLowerCase();
    return terminos.some((t) => n === t || n.includes(t) || t.includes(n));
  };

  const faltan = [...new Set(ingredientes.filter((n) => !tienes(n)).map(alEspanol))];
  const porcentaje =
    ingredientes.length === 0
      ? 0
      : Math.round((ingredientes.filter(tienes).length * 100) / ingredientes.length);

  return {
    id: cruda.idMeal,
    nombre: cruda.strMeal?.trim() || "Receta sin nombre",
    // /medium: la miniatura de 350 px que sirve la propia API (unos 40 KB)
    foto: cruda.strMealThumb ? `${cruda.strMealThumb}/medium` : null,
    porcentaje,
    faltan,
    detalle: [cruda.strArea, cruda.strCategory].filter(Boolean).join(" · "),
    enlace: `https://www.themealdb.com/meal/${cruda.idMeal}`,
  };
}

// Ordena las tarjetas por % (y a igualdad, por lo poco que falta)
export const ordenarPorPorcentaje = (tarjetas) =>
  [...tarjetas].sort((a, b) => b.porcentaje - a.porcentaje || a.faltan.length - b.faltan.length);
