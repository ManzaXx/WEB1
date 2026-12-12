"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { crearSlugExpo } from "@/lib/expo";
import type { PiezaConObra, SalaConObras } from "@/lib/sala/http";
import { mensajeDe, salaApi } from "@/lib/sala/cliente";
import { MAX_NOTA, MAX_TITULO } from "@/lib/sala/modelo";
import { crearSlug } from "@/lib/slug";

// 'use client' justificado: es el editor de tu exposición (renombrar, reordenar, anotar,
// descolgar, vaciar y copiar el enlace). Todo cambio pasa por el API propio (/api/sala): el
// estado local se actualiza al momento (optimista) y, si el servidor responde con error, se
// deshace y se explica. La sala inicial llega ya pintada desde el servidor (sin parpadeo).

type Mensaje = { texto: string; error: boolean } | null;

export function EditorSala({ inicial }: { inicial: SalaConObras }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [piezas, setPiezas] = useState<PiezaConObra[]>(inicial.piezas);
  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [confirmarVaciar, setConfirmarVaciar] = useState(false);
  /** Última obra descolgada, para poder deshacerlo (en vez de pedir confirmación a cada una). */
  const [deshacer, setDeshacer] = useState<{ pieza: PiezaConObra; indice: number } | null>(null);
  const [pendiente, iniciar] = useTransition();

  /** Aplica un cambio local, llama al API y lo deshace si falla. */
  function cambiar(nuevas: PiezaConObra[], llamada: () => Promise<unknown>, exito: string, refrescar = false, alAcabar?: () => void) {
    const anteriores = piezas;
    setPiezas(nuevas);
    setMensaje(null);
    setDeshacer(null);
    iniciar(async () => {
      try {
        await llamada();
        setMensaje({ texto: exito, error: false });
        alAcabar?.();
        if (refrescar) router.refresh(); // el contador de la cabecera es un Server Component
      } catch (error) {
        setPiezas(anteriores);
        setMensaje({ texto: mensajeDe(error), error: true });
      }
    });
  }

  function mover(indice: number, destino: number) {
    const nuevas = [...piezas];
    const [pieza] = nuevas.splice(indice, 1);
    nuevas.splice(destino, 0, pieza);
    const nombre = pieza.obra?.titulo ?? "La obra";
    cambiar(nuevas, () => salaApi.mover(pieza.obraId, destino), `«${nombre}» ahora va en el lugar ${destino + 1} de ${nuevas.length}.`);
  }

  function descolgar(pieza: PiezaConObra) {
    const indice = piezas.indexOf(pieza);
    cambiar(
      piezas.filter((p) => p.obraId !== pieza.obraId),
      () => salaApi.descolgar(pieza.obraId),
      `Has descolgado «${pieza.obra?.titulo ?? "la obra"}».`,
      true,
      () => setDeshacer({ pieza, indice }),
    );
  }

  /** Vuelve a colgar la obra en el mismo lugar y con su nota: tres llamadas al API, en orden. */
  function deshacerDescolgar() {
    if (!deshacer) return;
    const { pieza, indice } = deshacer;
    const nuevas = [...piezas];
    nuevas.splice(indice, 0, pieza);
    cambiar(
      nuevas,
      async () => {
        await salaApi.colgar(pieza.obraId);
        if (pieza.nota) await salaApi.anotar(pieza.obraId, pieza.nota);
        await salaApi.mover(pieza.obraId, indice);
      },
      `«${pieza.obra?.titulo ?? "La obra"}» vuelve a estar en su sitio.`,
      true,
    );
  }

  function guardarNota(pieza: PiezaConObra, nota: string) {
    cambiar(
      piezas.map((p) => (p.obraId === pieza.obraId ? { ...p, nota } : p)),
      () => salaApi.anotar(pieza.obraId, nota),
      "Nota guardada en la cartela.",
    );
  }

  function vaciar() {
    setConfirmarVaciar(false);
    cambiar([], () => salaApi.vaciar(), "Tu sala está vacía otra vez.", true);
  }

  function renombrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const anterior = inicial.titulo;
    iniciar(async () => {
      try {
        const r = await salaApi.renombrar(titulo);
        if (r) setTitulo(r.titulo);
        setMensaje({ texto: "Título guardado.", error: false });
      } catch (error) {
        setTitulo(anterior);
        setMensaje({ texto: mensajeDe(error), error: true });
      }
    });
  }

  const enlaceExpo = `/expo/${crearSlugExpo(titulo, piezas.map((p) => p.obraId))}`;

  return (
    <div>
      <form onSubmit={renombrar} className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 basis-full sm:basis-0 sm:grow">
          <label htmlFor="titulo-expo" className="block text-tinta-suave">
            Título de tu exposición
          </label>
          {/* textarea de una fila que crece (field-sizing): un título largo se lee entero en móvil.
              Enter guarda como en un campo normal, sin meter saltos de línea. */}
          <textarea
            id="titulo-expo"
            name="titulo"
            autoComplete="off"
            rows={1}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value.replace(/\n/g, " "))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            maxLength={MAX_TITULO}
            required
            className="mt-2 block w-full min-w-0 resize-none overflow-hidden bg-transparent font-serif text-titulo text-balance field-sizing-content focus-visible:outline-offset-4"
          />
        </div>
        <button type="submit" disabled={pendiente} className="min-h-toque bg-yeso-alto px-5 transition-colors duration-200 hover:bg-yeso-bajo disabled:cursor-wait">
          Guardar título
        </button>
      </form>

      <div className="mt-4 flex min-h-toque flex-wrap items-center gap-x-4">
        <p role="status" className={`text-nota ${mensaje?.error ? "text-carmin" : "text-tinta-suave"}`}>
          {mensaje?.texto ?? ""}
        </p>
        {deshacer ? (
          <button type="button" onClick={deshacerDescolgar} disabled={pendiente} className="min-h-toque px-1 text-nota font-medium underline underline-offset-4 hover:text-carmin">
            Deshacer
          </button>
        ) : null}
      </div>

      {piezas.length === 0 ? (
        <div className="mt-10 grid gap-8 bg-yeso-alto p-8 md:grid-cols-2 md:p-12">
          <h2 className="font-serif text-titulo">Tu pared está vacía</h2>
          <div>
            <p className="max-w-lectura">Abre cualquier obra de la colección y pulsa «Colgar en mi sala». Caben {inicial.max}.</p>
            <Link href="/coleccion" className="mt-6 inline-flex min-h-toque items-center bg-carmin px-6 font-medium text-marco hover:bg-carmin-hondo">
              Ir a la colección
            </Link>
          </div>
        </div>
      ) : (
        <>
          <h2 className="sr-only">Obras colgadas, en el orden de la visita</h2>
          <ol className="mt-8 space-y-4">
            {piezas.map((pieza, i) => (
              <FilaPieza
                key={pieza.obraId}
                pieza={pieza}
                indice={i}
                total={piezas.length}
                pendiente={pendiente}
                onMover={mover}
                onDescolgar={descolgar}
                onGuardarNota={guardarNota}
              />
            ))}
          </ol>

          <div className="mt-12 grid gap-8 bg-sala p-8 text-luz md:grid-cols-2 md:p-12">
            <div>
              <h2 className="font-serif text-subtitulo text-marco">Compártela</h2>
              <p className="mt-2 max-w-lectura text-luz-suave">El enlace lleva el título y el orden de las obras. Tus notas no viajan: son solo tuyas.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 md:justify-end">
              <BotonCopiar ruta={enlaceExpo} />
              <Link href={enlaceExpo} className="inline-flex min-h-toque items-center px-2 underline underline-offset-4 hover:text-marco">
                Ver cómo la ven otros
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {confirmarVaciar ? (
              <>
                <span>¿Descolgar las {piezas.length} obras?</span>
                <button type="button" onClick={vaciar} className="min-h-toque bg-carmin px-5 font-medium text-marco hover:bg-carmin-hondo">
                  Sí, vaciar la sala
                </button>
                <button type="button" onClick={() => setConfirmarVaciar(false)} className="min-h-toque px-4 underline underline-offset-4">
                  Cancelar
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmarVaciar(true)} className="min-h-toque px-1 text-tinta-suave underline underline-offset-4 hover:text-carmin">
                Vaciar la sala
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

interface PropsFila {
  pieza: PiezaConObra;
  indice: number;
  total: number;
  pendiente: boolean;
  onMover: (indice: number, destino: number) => void;
  onDescolgar: (pieza: PiezaConObra) => void;
  onGuardarNota: (pieza: PiezaConObra, nota: string) => void;
}

function FilaPieza({ pieza, indice, total, pendiente, onMover, onDescolgar, onGuardarNota }: PropsFila) {
  const [nota, setNota] = useState(pieza.nota);
  const idNota = useId();
  const obra = pieza.obra;
  const nombre = obra?.titulo ?? `Obra ${pieza.obraId}`;
  const cambiada = nota.trim() !== pieza.nota;

  function guardar(evento?: FormEvent) {
    evento?.preventDefault();
    if (cambiada) onGuardarNota(pieza, nota.trim());
  }

  // Ctrl/⌘ + Enter guarda la nota sin salir del campo.
  function teclas(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) guardar();
  }

  return (
    <li className="grid gap-5 bg-yeso-alto p-4 sm:grid-cols-[auto_1fr] sm:gap-6 sm:p-5 lg:grid-cols-[auto_1fr_auto] motion-safe:animate-aparecer">
      <div className="relative aspect-retrato w-24 bg-marco p-1.5 sm:w-28">
        <div className="relative size-full bg-yeso-bajo">
          {obra?.imagen ? <Image src={obra.imagen.url} alt="" fill sizes="112px" className="object-cover" /> : null}
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-nota text-tinta-suave">
          Lugar {indice + 1} de {total}
        </p>
        <h3 className="font-serif text-subtitulo text-balance wrap-break-word">
          {obra ? (
            <Link href={`/coleccion/${crearSlug(obra.titulo, obra.id)}`} className="hover:text-carmin">
              {nombre}
            </Link>
          ) : (
            nombre
          )}
        </h3>
        <p className="text-tinta-suave">{obra ? `${obra.artista}${obra.fecha ? `, ${obra.fecha}` : ""}` : "El museo ya no tiene esta obra"}</p>

        <form onSubmit={guardar} className="mt-4">
          <label htmlFor={idNota} className="block text-nota">
            Tu nota para la cartela
          </label>
          <textarea
            id={idNota}
            name="nota"
            autoComplete="off"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            onKeyDown={teclas}
            maxLength={MAX_NOTA}
            rows={2}
            placeholder="Por qué la has colgado aquí…"
            aria-describedby={`${idNota}-cuenta`}
            className="mt-1 block min-h-18 w-full max-w-lectura resize-y bg-marco px-3 py-2 field-sizing-content placeholder:text-tinta-suave"
          />
          <div className="mt-2 flex max-w-lectura items-center justify-between gap-3">
            <span id={`${idNota}-cuenta`} className="text-nota text-tinta-suave tabular-nums">
              {nota.length}/{MAX_NOTA}
            </span>
            {cambiada ? (
              <button type="submit" disabled={pendiente} className="min-h-toque bg-tinta px-4 text-marco hover:bg-carmin disabled:cursor-wait">
                Guardar nota
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-1 lg:flex-col">
        <button
          type="button"
          onClick={() => onMover(indice, indice - 1)}
          disabled={indice === 0 || pendiente}
          aria-label={`Adelantar «${nombre}»`}
          className="grid size-toque place-items-center bg-marco text-subtitulo transition-colors hover:bg-yeso-bajo disabled:opacity-40"
        >
          ↑
        </button>
        <button
          type="button"
          onClick={() => onMover(indice, indice + 1)}
          disabled={indice === total - 1 || pendiente}
          aria-label={`Atrasar «${nombre}»`}
          className="grid size-toque place-items-center bg-marco text-subtitulo transition-colors hover:bg-yeso-bajo disabled:opacity-40"
        >
          ↓
        </button>
        <button
          type="button"
          onClick={() => onDescolgar(pieza)}
          disabled={pendiente}
          className="min-h-toque px-3 text-nota underline underline-offset-4 hover:text-carmin"
        >
          Descolgar
        </button>
      </div>
    </li>
  );
}

/** Copia el enlace absoluto de la exposición. Sin portapapeles (http, permisos), muestra el enlace. */
function BotonCopiar({ ruta }: { ruta: string }) {
  const [estado, setEstado] = useState<"listo" | "copiado" | "fallo">("listo");

  async function copiar() {
    const url = new URL(ruta, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
      setEstado("copiado");
    } catch {
      setEstado("fallo");
    }
    window.setTimeout(() => setEstado("listo"), 2500);
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className="inline-flex min-h-toque items-center bg-luz px-6 font-medium text-sala transition-[background-color,scale] duration-200 hover:bg-marco active:scale-97"
    >
      {estado === "copiado" ? "Enlace copiado" : estado === "fallo" ? "No se ha podido copiar" : "Copiar el enlace"}
    </button>
  );
}
