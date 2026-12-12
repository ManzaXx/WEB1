import { Suspense } from "react";
import { Buscador, BuscadorReserva } from "@/components/Buscador";

// Layout anidado de /coleccion: el buscador se queda montado al pasar de la búsqueda a una obra
// y vuelta (no se pierde lo escrito ni se vuelve a renderizar). Server Component; solo el buscador
// es de cliente, y va en <Suspense> porque lee los parámetros de la URL.

export default function LayoutColeccion({ children }: LayoutProps<"/coleccion">) {
  return (
    <>
      <div className="mx-auto max-w-app px-margen pt-4 pb-2">
        <Suspense fallback={<BuscadorReserva />}>
          <Buscador />
        </Suspense>
      </div>
      {children}
    </>
  );
}
