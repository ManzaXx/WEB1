import Link from "next/link";

// Cierre de la app: el nombre a todo lo ancho y los créditos del museo, que exige su licencia.

export function Pie() {
  return (
    <footer className="mt-seccion bg-sala text-luz">
      <div className="mx-auto grid max-w-app gap-10 px-margen pt-16 pb-10 md:grid-cols-12">
        <p className="font-serif text-cartel md:col-span-12">Tu sala</p>
        <p className="max-w-lectura text-luz-suave md:col-span-6">
          Obras, imágenes y datos del{" "}
          <a href="https://openaccess-api.clevelandart.org/" className="text-luz underline underline-offset-4 hover:text-marco">
            Museo de Arte de Cleveland
          </a>
          , con licencia CC0. Solo se muestran obras de dominio público.
        </p>
        <nav aria-label="Pie" className="md:col-span-3">
          <ul className="space-y-1">
            <li>
              <Link href="/coleccion" className="inline-flex min-h-toque items-center hover:text-marco">
                La colección
              </Link>
            </li>
            <li>
              <Link href="/sala" className="inline-flex min-h-toque items-center hover:text-marco">
                Tu exposición
              </Link>
            </li>
            <li>
              <Link href="/sala/visita" className="inline-flex min-h-toque items-center hover:text-marco">
                Visita guiada
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-luz-suave md:col-span-3">Pablo Manzanedo · WEB1, misión M6 · Next.js 16</p>
      </div>
    </footer>
  );
}
