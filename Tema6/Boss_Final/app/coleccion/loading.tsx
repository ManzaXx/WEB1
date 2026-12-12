import { ParedEsqueleto } from "@/components/Esqueletos";

// Mientras llega la colección, un muro con la forma de lo que va a llegar.
export default function CargandoColeccion() {
  return (
    <div className="mx-auto max-w-app px-margen pt-10">
      <div className="mb-8 h-24 w-2/3 bg-yeso-bajo md:h-36" aria-hidden="true" />
      <ParedEsqueleto />
    </div>
  );
}
