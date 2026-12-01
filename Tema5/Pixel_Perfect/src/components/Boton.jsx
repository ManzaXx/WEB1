import { cn } from "../logic/cn.js";

// Un solo botón para toda la página: las clases se escriben aquí una vez y
// cada uso elige variante y tamaño. Si recibe href es un enlace (<a>), si
// no, un <button>: navegar y actuar no son lo mismo.
const BASE =
  "inline-flex cursor-pointer items-center justify-center rounded-iman font-extrabold transition-[transform,filter] duration-150 ease-out hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-3 active:scale-97";

const VARIANTES = {
  // La acción principal: el fucsia solo se usa para esto
  primario: "bg-fucsia text-tinta focus-visible:outline-tinta dark:focus-visible:outline-escarcha",
  // Acciones secundarias: tinta en claro, escarcha en oscuro
  secundario:
    "bg-tinta text-limon focus-visible:outline-tinta dark:bg-escarcha dark:text-tinta dark:focus-visible:outline-escarcha",
};

const TAMANOS = {
  normal: "min-h-11 px-5 text-base",
  grande: "min-h-13 px-7 text-lg",
};

export default function Boton({
  href,
  variante = "primario",
  tamano = "normal",
  className,
  children,
  ...props
}) {
  const clases = cn(BASE, VARIANTES[variante], TAMANOS[tamano], className);

  if (href) {
    return (
      <a href={href} className={clases} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={clases} {...props}>
      {children}
    </button>
  );
}
