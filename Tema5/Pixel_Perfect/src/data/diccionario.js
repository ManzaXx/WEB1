// Diccionario español → TheMealDB. La API solo entiende inglés y además
// guarda variantes distintas del mismo ingrediente ("Egg" y "Eggs" son dos
// entradas: 111 y 101 recetas), así que cada palabra busca todas sus
// variantes. Las claves van ya normalizadas (sin tildes y en singular, como
// las deja normalizar() de logic/buscar.js). Todas comprobadas contra
// list.php?i=list de la API.
export const DICCIONARIO = {
  huevo: ["Egg", "Eggs"],
  patata: ["Potatoes"],
  cebolla: ["Onion", "Onions"],
  "cebolla roja": ["Red Onions"],
  tomate: ["Tomato", "Tomatoes"],
  ajo: ["Garlic"],
  pimiento: ["Red Pepper", "Green Pepper"],
  arroz: ["Rice"],
  pollo: ["Chicken", "Chicken Breast"],
  queso: ["Cheese", "Cheddar Cheese"],
  mozzarella: ["Mozzarella"],
  parmesano: ["Parmesan"],
  jamon: ["Ham"],
  chorizo: ["Chorizo"],
  bacon: ["Bacon"],
  beicon: ["Bacon"],
  salchicha: ["Sausages"],
  lenteja: ["Lentils"],
  garbanzo: ["Chickpeas"],
  zanahoria: ["Carrots"],
  seta: ["Mushrooms"],
  champinon: ["Mushrooms"],
  calabacin: ["Courgettes", "Zucchini"],
  berenjena: ["Aubergine"],
  pepino: ["Cucumber"],
  puerro: ["Leek"],
  espinaca: ["Spinach"],
  brocoli: ["Broccoli"],
  guisante: ["Peas"],
  maiz: ["Sweetcorn"],
  aguacate: ["Avocado"],
  boniato: ["Sweet Potatoes"],
  pan: ["Bread"],
  "pan rallado": ["Breadcrumbs"],
  harina: ["Flour", "Plain Flour"],
  azucar: ["Sugar"],
  leche: ["Milk"],
  mantequilla: ["Butter"],
  nata: ["Double Cream"],
  yogur: ["Greek Yogurt"],
  platano: ["Banana"],
  manzana: ["Apples"],
  limon: ["Lemon"],
  ternera: ["Beef"],
  cerdo: ["Pork"],
  cordero: ["Lamb"],
  atun: ["Tuna"],
  salmon: ["Salmon"],
  bacalao: ["Cod"],
  gamba: ["Prawns"],
  espagueti: ["Spaghetti"],
};

// Lo que se da por hecho en cualquier cocina: no cuenta para el % ni sale
// en "falta" (igual que en las recetas de muestra)
export const DESPENSA = [
  "salt",
  "pepper",
  "black pepper",
  "water",
  "olive oil",
  "vegetable oil",
  "sunflower oil",
  "oil",
];

// Al revés, para enseñar en español lo que falta cuando se conoce:
// "Onions" -> "cebolla". Se toma la primera palabra española de cada variante.
export const AL_ESPANOL = Object.entries(DICCIONARIO).reduce((mapa, [es, variantes]) => {
  for (const en of variantes) if (!mapa[en.toLowerCase()]) mapa[en.toLowerCase()] = es;
  return mapa;
}, {});

// Las claves van sin tildes para poder comparar; para enseñarlas se usan con
// su ortografía de verdad ("maiz" -> "maíz")
export const CON_TILDE = {
  jamon: "jamón",
  champinon: "champiñón",
  calabacin: "calabacín",
  brocoli: "brócoli",
  maiz: "maíz",
  azucar: "azúcar",
  platano: "plátano",
  limon: "limón",
  atun: "atún",
  salmon: "salmón",
};
