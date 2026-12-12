import { NoEncontrado } from "@/components/NoEncontrado";

export default function ArtistaNoEncontrado() {
  return (
    <NoEncontrado
      titulo="No conocemos a ese artista"
      texto="El museo no tiene ningún artista con esa referencia."
      enlace={{ href: "/coleccion", texto: "Buscar en la colección" }}
    />
  );
}
