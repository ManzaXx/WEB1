// Esqueletos de carga con la misma forma que lo que va a llegar, para que nada salte.
// Son el fallback de los <Suspense> y de los loading.tsx. Un solo aviso para lectores de pantalla.

const ALTURAS = ["aspect-retrato", "aspect-square", "aspect-apaisado", "aspect-retrato"];

export function ParedEsqueleto({ cuantos = 12 }: { cuantos?: number }) {
  return (
    <div role="status" aria-label="Colgando las obras…">
      <ul className="columns-2 gap-4 sm:gap-6 md:columns-3 xl:columns-4 xl:gap-8" aria-hidden="true">
        {Array.from({ length: cuantos }, (_, i) => (
          <li key={i} className="mb-8 break-inside-avoid xl:mb-10">
            <div className={`${ALTURAS[i % ALTURAS.length]} bg-yeso-bajo motion-safe:animate-pulse`} />
            <div className="mt-3 h-6 w-3/4 bg-yeso-bajo" />
            <div className="mt-2 h-4 w-1/2 bg-yeso-bajo" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ObraEsqueleto() {
  return (
    <div role="status" aria-label="Cargando la obra…" className="mx-auto grid max-w-app gap-10 px-margen py-12 lg:grid-cols-12 lg:gap-12">
      <div className="aspect-apaisado bg-yeso-bajo motion-safe:animate-pulse lg:col-span-7" />
      <div className="space-y-4 lg:col-span-5" aria-hidden="true">
        <div className="h-16 w-4/5 bg-yeso-bajo" />
        <div className="h-5 w-2/5 bg-yeso-bajo" />
        <div className="h-32 bg-yeso-bajo" />
      </div>
    </div>
  );
}
