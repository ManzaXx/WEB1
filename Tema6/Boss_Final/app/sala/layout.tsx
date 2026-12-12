import { NavEnlace } from "@/components/NavEnlace";

// Layout anidado de /sala: las dos formas de estar en tu exposición, montarla y recorrerla.
// Las pestañas se quedan montadas al pasar de una a otra; solo cambia el contenido.

export default function LayoutSala({ children }: LayoutProps<"/sala">) {
  return (
    <div className="mx-auto max-w-app px-margen pt-6">
      <nav aria-label="Tu exposición" className="mb-8">
        <ul className="flex gap-6">
          <li>
            <NavEnlace href="/sala" exacto>
              Montaje
            </NavEnlace>
          </li>
          <li>
            <NavEnlace href="/sala/visita">Visita guiada</NavEnlace>
          </li>
        </ul>
      </nav>
      {children}
    </div>
  );
}
