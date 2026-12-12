"use client";

import { EstadoError } from "@/components/EstadoError";

// Límite de error de /coleccion y sus obras. Salta cuando el API del museo no responde, devuelve
// un 5xx o datos con otra forma (ErrorMuseo). El buscador del layout sigue funcionando encima.
export default function ErrorColeccion({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <EstadoError
      error={error}
      retry={retry}
      titulo="El museo no contesta"
      texto="No hemos podido traer las obras del Museo de Arte de Cleveland. Suele ser un corte breve: prueba otra vez o busca otra cosa."
    />
  );
}
