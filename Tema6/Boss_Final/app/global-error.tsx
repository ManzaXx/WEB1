"use client";

import "./globals.css";

// Último recurso: si falla el propio layout raíz, Next pinta esto en lugar de toda la página,
// así que tiene que traer su propio <html> y <body>.
export default function ErrorGlobal({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es">
      <body className="grid min-h-dvh place-items-center bg-yeso p-8 text-tinta">
        <main className="max-w-lectura">
          <h1 className="font-serif text-titulo">Las luces del museo se han apagado</h1>
          <p className="mt-6 text-subtitulo/snug">Algo ha fallado al abrir la app. Vuelve a intentarlo en un momento.</p>
          <button type="button" onClick={retry} className="mt-8 min-h-toque bg-carmin px-6 font-medium text-marco hover:bg-carmin-hondo">
            Volver a intentarlo
          </button>
        </main>
      </body>
    </html>
  );
}
