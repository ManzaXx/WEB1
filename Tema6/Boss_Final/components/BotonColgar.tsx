"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { ErrorSala, mensajeDe, salaApi } from "@/lib/sala/cliente";

// 'use client' justificado: es lo único interactivo de la ficha. Llama a nuestro Route Handler
// (POST o DELETE en /api/sala) y después router.refresh() para que los Server Components que
// leen la cookie (el contador de la cabecera) se vuelvan a pintar con la sala nueva.

interface Props {
  obraId: number;
  titulo: string;
  /** Estado inicial leído de la cookie en el servidor. */
  colgadaInicial: boolean;
  llenaInicial: boolean;
}

export function BotonColgar({ obraId, titulo, colgadaInicial, llenaInicial }: Props) {
  const router = useRouter();
  const [colgada, setColgada] = useState(colgadaInicial);
  const [mensaje, setMensaje] = useState<{ texto: string; error: boolean } | null>(null);
  const [pendiente, iniciar] = useTransition();
  const bloqueadaPorLlena = llenaInicial && !colgada;

  function alternar() {
    iniciar(async () => {
      setMensaje(null);
      try {
        if (colgada) {
          await salaApi.descolgar(obraId);
          setColgada(false);
          setMensaje({ texto: `«${titulo}» ya no está en tu sala.`, error: false });
        } else {
          await salaApi.colgar(obraId);
          setColgada(true);
          setMensaje({ texto: `«${titulo}» cuelga ya en tu sala.`, error: false });
        }
        router.refresh();
      } catch (error) {
        // Si el servidor dice que ya estaba colgada (otra pestaña), se le da la razón.
        if (error instanceof ErrorSala && error.codigo === "obra-repetida") setColgada(true);
        if (error instanceof ErrorSala && error.codigo === "pieza-inexistente") setColgada(false);
        setMensaje({ texto: mensajeDe(error), error: true });
      }
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          onClick={alternar}
          disabled={pendiente}
          aria-pressed={colgada}
          className={cn(
            "inline-flex min-h-toque items-center px-6 font-medium transition-[background-color,color,scale] duration-200 active:scale-97 disabled:cursor-wait",
            colgada ? "bg-tinta text-marco hover:bg-sala-alta" : "bg-carmin text-marco hover:bg-carmin-hondo",
          )}
        >
          {pendiente ? (colgada ? "Descolgando…" : "Colgando…") : colgada ? "Descolgar de mi sala" : "Colgar en mi sala"}
        </button>
        {colgada ? (
          <Link href="/sala" className="inline-flex min-h-toque items-center underline underline-offset-4 hover:text-carmin">
            Ver tu exposición
          </Link>
        ) : null}
      </div>
      {/* Una sola región viva para el resultado, que se vacía al volver a pulsar. */}
      <p role="status" className={cn("mt-3 min-h-6 text-nota", mensaje?.error ? "text-carmin" : "text-tinta-suave")}>
        {mensaje?.texto ?? (bloqueadaPorLlena ? "Tu sala está llena: descuelga alguna obra para hacer hueco." : "")}
      </p>
    </div>
  );
}
