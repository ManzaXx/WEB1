"use client";

import { EstadoError } from "@/components/EstadoError";

// Si el museo no responde al traer los datos de tus obras. Tu sala sigue a salvo en la cookie.
export default function ErrorSala({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <EstadoError
      error={error}
      retry={retry}
      titulo="Tu sala está a oscuras"
      texto="Tus obras siguen guardadas, pero el museo no nos da ahora sus imágenes. Vuelve a intentarlo en un momento."
    />
  );
}
