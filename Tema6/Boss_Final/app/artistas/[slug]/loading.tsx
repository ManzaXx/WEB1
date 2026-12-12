import { ParedEsqueleto } from "@/components/Esqueletos";

export default function CargandoArtista() {
  return (
    <div className="mx-auto max-w-app px-margen pt-10">
      <div className="mb-16 h-24 w-1/2 bg-yeso-bajo md:h-36" aria-hidden="true" />
      <ParedEsqueleto cuantos={8} />
    </div>
  );
}
