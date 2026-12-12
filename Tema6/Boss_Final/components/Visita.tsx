"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { ImagenObra } from "@/lib/museo/esquemas";

// 'use client' justificado: es un recorrido interactivo (estado de la obra actual, flechas del
// teclado, miniaturas para saltar). Los datos, el orden y el color de cada pared llegan ya
// calculados del servidor; aquí solo se decide qué obra se mira.

export interface ParadaVisita {
  obraId: number;
  nota: string;
  titulo: string;
  artista: string;
  fecha: string | null;
  imagen: ImagenObra | null;
  miniatura: ImagenObra | null;
  pared: { h: number; s: number } | null;
}

export function Visita({ titulo, paradas }: { titulo: string; paradas: ParadaVisita[] }) {
  const [indice, setIndice] = useState(0);
  const total = paradas.length;
  const actual = paradas[indice];

  const ir = useCallback((destino: number) => setIndice(Math.min(Math.max(destino, 0), total - 1)), [total]);

  // Flechas del teclado, Inicio y Fin; salvo si se está escribiendo en un campo.
  useEffect(() => {
    function alPulsar(evento: KeyboardEvent) {
      // El destino puede ser document o window (no tienen closest): solo se mira si es un elemento.
      const objetivo = evento.target;
      if (objetivo instanceof Element && objetivo.closest("input, textarea, select, [contenteditable]")) return;
      if (evento.key === "ArrowRight") ir(indice + 1);
      else if (evento.key === "ArrowLeft") ir(indice - 1);
      else if (evento.key === "Home") ir(0);
      else if (evento.key === "End") ir(total - 1);
      else return;
      evento.preventDefault();
    }
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [indice, ir, total]);

  return (
    <section aria-labelledby="titulo-visita" aria-roledescription="visita guiada">
      <h1 id="titulo-visita" className="font-serif text-titulo text-balance">
        {titulo}
      </h1>

      <div
        className="muro-obra mt-8 grid gap-8 p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-12"
        style={actual.pared ? ({ "--muro-h": actual.pared.h, "--muro-s": actual.pared.s } as React.CSSProperties) : undefined}
      >
        {/* Escenario de proporción fija: la obra se ajusta dentro sin recortarse. */}
        <div className="relative aspect-retrato sm:aspect-apaisado lg:col-span-8">
          {actual.imagen ? (
            <Image
              key={actual.obraId}
              src={actual.imagen.url}
              alt={`${actual.titulo}, de ${actual.artista}`}
              fill
              priority
              sizes="(min-width: 64rem) 62vw, 100vw"
              className="object-contain drop-shadow-none motion-safe:animate-aparecer"
            />
          ) : null}
        </div>

        <div className="lg:col-span-4">
          <p className="text-nota text-tinta-suave" aria-live="polite">
            Obra {indice + 1} de {total}
            <span className="sr-only">: {actual.titulo}</span>
          </p>
          <h2 className="mt-2 font-serif text-subtitulo text-balance">{actual.titulo}</h2>
          <p className="mt-1">
            {actual.artista}
            {actual.fecha ? `, ${actual.fecha}` : ""}
          </p>
          {actual.nota ? (
            <blockquote className="mt-6 bg-marco p-5 font-serif text-subtitulo/snug">“{actual.nota}”</blockquote>
          ) : (
            <p className="mt-6 text-nota text-tinta-suave">
              Sin nota. Puedes escribirle una en el <Link href="/sala" className="underline underline-offset-4 hover:text-carmin">montaje</Link>.
            </p>
          )}

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => ir(indice - 1)}
              disabled={indice === 0}
              className="min-h-toque flex-1 bg-marco px-4 transition-[background-color,scale] duration-200 hover:bg-yeso-alto active:scale-97 disabled:opacity-40"
            >
              ← Anterior
            </button>
            {indice < total - 1 ? (
              <button
                type="button"
                onClick={() => ir(indice + 1)}
                className="min-h-toque flex-1 bg-tinta px-4 text-marco transition-[background-color,scale] duration-200 hover:bg-carmin active:scale-97"
              >
                Siguiente →
              </button>
            ) : (
              <Link href="/sala" className="inline-flex min-h-toque flex-1 items-center justify-center bg-carmin px-4 text-marco hover:bg-carmin-hondo">
                Fin: volver al montaje
              </Link>
            )}
          </div>
          <p className="mt-3 hidden text-nota text-tinta-suave md:block">También con las flechas del teclado.</p>
        </div>
      </div>

      <nav aria-label="Saltar a una obra" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {paradas.map((p, i) => (
            <li key={p.obraId}>
              <button
                type="button"
                onClick={() => ir(i)}
                aria-label={`Obra ${i + 1}: ${p.titulo}`}
                aria-current={i === indice ? "step" : undefined}
                className={cn(
                  "relative block size-14 overflow-hidden bg-yeso-bajo transition-transform duration-200 hover:-translate-y-0.5 sm:size-16",
                  i === indice && "outline-3 outline-offset-2 outline-tinta",
                )}
              >
                {p.miniatura ? <Image src={p.miniatura.url} alt="" fill sizes="64px" className="object-cover" /> : null}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
