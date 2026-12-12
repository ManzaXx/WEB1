import { NoEncontrado } from "@/components/NoEncontrado";

export default function NoEncontradaGeneral() {
  return (
    <NoEncontrado
      titulo="Esta sala no existe"
      texto="La dirección no lleva a ninguna parte del museo. Puede que el enlace esté mal copiado."
      enlace={{ href: "/", texto: "Volver a la entrada" }}
    />
  );
}
