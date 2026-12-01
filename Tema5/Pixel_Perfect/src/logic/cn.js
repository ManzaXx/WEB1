import clsx from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge conoce las escalas de serie de Tailwind, pero no nuestros
// tokens de @theme: sin registrarlos, cn("rounded-iman", "rounded-full")
// dejaría las dos clases. Por eso se le enseñan los radios y tamaños propios.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["iman", "iman-dentro"],
      text: ["cartel", "titulo", "frase", "iman"],
    },
  },
});

// cn(): junta clases condicionales (clsx) y resuelve conflictos (twMerge).
// La última gana: cn("px-5", grande && "px-7") -> "px-7".
export const cn = (...clases) => twMerge(clsx(clases));
