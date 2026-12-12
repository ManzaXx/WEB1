import { NoEncontrado } from "@/components/NoEncontrado";

// Lo muestra notFound() cuando el slug no trae id o el museo no tiene esa obra.
export default function ObraNoEncontrada() {
  return (
    <NoEncontrado
      titulo="Aquí no cuelga ninguna obra"
      texto="El museo no tiene ninguna obra con esa referencia. Puede que la hayan retirado de la colección abierta."
      enlace={{ href: "/coleccion", texto: "Buscar en la colección" }}
    />
  );
}
