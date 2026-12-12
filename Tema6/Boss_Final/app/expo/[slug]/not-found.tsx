import { NoEncontrado } from "@/components/NoEncontrado";

export default function ExpoNoEncontrada() {
  return (
    <NoEncontrado
      titulo="Esta exposición ya no está montada"
      texto="El enlace no trae ninguna obra que el museo conserve. Puede que esté cortado."
      enlace={{ href: "/coleccion", texto: "Montar una nueva" }}
    />
  );
}
