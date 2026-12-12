"use client";

import { EstadoError } from "@/components/EstadoError";

// Límite de error de toda la app: atrapa lo que no atrape un error.tsx más cercano.
export default function ErrorGeneral({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <EstadoError
      error={error}
      retry={retry}
      titulo="Se ha caído un cuadro"
      texto="Algo ha fallado al montar esta sala. Puede ser un corte momentáneo del museo; vuelve a intentarlo en unos segundos."
    />
  );
}
