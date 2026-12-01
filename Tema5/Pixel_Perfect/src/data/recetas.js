// Recetas de muestra para el probador de la landing.
// Son platos reales con sus ingredientes principales (sin sal ni aceite,
// que se dan por hechos en cualquier cocina, igual que en la app).
// Cada una lleva su foto (licencia libre, créditos en el pie de la página).
export const RECETAS = [
  {
    id: "tortilla",
    nombre: "Tortilla de patatas",
    foto: "img/tortilla.jpg",
    minutos: 40,
    vegetariana: true,
    ingredientes: ["huevo", "patata", "cebolla"],
  },
  {
    id: "huevos-rotos",
    nombre: "Huevos rotos",
    foto: "img/huevos-rotos.jpg",
    minutos: 25,
    vegetariana: false,
    ingredientes: ["huevo", "patata", "jamón"],
  },
  {
    id: "patatas-pobre",
    nombre: "Patatas a lo pobre",
    foto: "img/patatas-pobre.jpg",
    minutos: 35,
    vegetariana: true,
    ingredientes: ["patata", "cebolla", "pimiento", "ajo"],
  },
  {
    id: "pisto",
    nombre: "Pisto",
    foto: "img/pisto.jpg",
    minutos: 45,
    vegetariana: true,
    ingredientes: ["calabacín", "pimiento", "cebolla", "tomate"],
  },
  {
    id: "gazpacho",
    nombre: "Gazpacho",
    foto: "img/gazpacho.jpg",
    minutos: 15,
    vegetariana: true,
    ingredientes: ["tomate", "pimiento", "pepino", "ajo", "pan"],
  },
  {
    id: "lentejas",
    nombre: "Lentejas con arroz",
    foto: "img/lentejas.jpg",
    minutos: 50,
    vegetariana: false,
    ingredientes: ["lentejas", "arroz", "chorizo", "cebolla", "zanahoria"],
  },
  {
    id: "arroz-cubana",
    nombre: "Arroz a la cubana",
    foto: "img/arroz-cubana.jpg",
    minutos: 30,
    vegetariana: true,
    ingredientes: ["arroz", "huevo", "tomate", "plátano"],
  },
  {
    id: "revuelto-setas",
    nombre: "Revuelto de setas",
    foto: "img/revuelto-setas.jpg",
    minutos: 15,
    vegetariana: true,
    ingredientes: ["huevo", "setas", "ajo"],
  },
];

// Ejemplos que rellenan el probador de un toque
export const EJEMPLOS = [
  "huevos, patatas, cebolla",
  "tomate, pimiento, ajo",
  "arroz, huevo",
];

export const MAX_INGREDIENTES = 5;
