"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";

// 'use client' justificado: vive en el layout de /coleccion (que no recibe searchParams) y necesita
// useSearchParams() para mostrar lo que se buscó y conservar el filtro de tipo al buscar otra cosa.
// <Form> de Next hace un GET a /coleccion?q=… con navegación de cliente; sin JavaScript sigue
// funcionando como un formulario normal.

export function Buscador() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const tipo = params.get("tipo");

  return (
    <Form action="/coleccion" role="search" className="flex w-full max-w-2xl items-stretch gap-2">
      <label htmlFor="buscador" className="sr-only">
        Buscar en la colección
      </label>
      {/* key: si cambia la búsqueda desde fuera (un enlace), el campo se rehace con el texto nuevo. */}
      <input
        key={q}
        id="buscador"
        name="q"
        type="search"
        defaultValue={q}
        placeholder="Monet, retrato, Hokusai…"
        autoComplete="off"
        enterKeyHint="search"
        maxLength={100}
        className="min-h-toque min-w-0 flex-1 bg-yeso-alto px-4 text-tinta placeholder:text-tinta-suave focus-visible:outline-offset-0"
      />
      {tipo ? <input type="hidden" name="tipo" value={tipo} /> : null}
      <button
        type="submit"
        className="min-h-toque bg-tinta px-5 font-medium text-marco transition-[background-color,scale] duration-200 hover:bg-carmin active:scale-97"
      >
        Buscar
      </button>
    </Form>
  );
}

/** Mismo hueco mientras se hidrata el buscador (fallback del Suspense del layout). */
export function BuscadorReserva() {
  return <div className="h-11 w-full max-w-2xl bg-yeso-alto" aria-hidden="true" />;
}
