import { ParedEsqueleto } from "@/components/Esqueletos";

// loading.tsx envuelve la página en <Suspense>: el esqueleto entra en el HTML estático y la
// exposición (que depende del slug) llega en streaming.
export default function CargandoExpo() {
  return (
    <div className="mx-auto max-w-app px-margen pt-10">
      <div className="mb-16 h-24 w-2/3 bg-yeso-bajo md:h-36" aria-hidden="true" />
      <ParedEsqueleto cuantos={6} />
    </div>
  );
}
