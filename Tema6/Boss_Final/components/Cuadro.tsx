import Image from "next/image";
import { cn } from "@/lib/cn";
import type { ImagenObra } from "@/lib/museo/esquemas";

// Un cuadro colgado: la imagen dentro de un paspartú blanco. El hueco tiene la proporción real
// de la imagen (ancho/alto que da el museo), así la maquetación no salta al cargar.

export interface DatosCuadro {
  titulo: string;
  artista: string;
  imagen: ImagenObra | null;
}

/** Proporción acotada: ni tiras finísimas ni panorámicas que rompan el muro. */
export function proporcion(imagen: Pick<ImagenObra, "ancho" | "alto"> | null): number {
  if (!imagen) return 4 / 5;
  return Math.min(Math.max(imagen.ancho / imagen.alto, 0.5), 2.4);
}

interface Props {
  obra: DatosCuadro;
  sizes: string;
  /** La imagen grande (~3400 px) en vez de la de muro (~900 px): ficha y visita. */
  imagen?: ImagenObra | null;
  prioridad?: boolean;
  className?: string;
}

export function Cuadro({ obra, imagen = obra.imagen, sizes, prioridad = false, className }: Props) {
  return (
    <div className={cn("bg-marco p-paspartu", className)}>
      {/* La proporción es un dato de cada obra: es el único estilo en línea y por eso. */}
      <div className="relative w-full overflow-hidden bg-yeso-bajo" style={{ aspectRatio: proporcion(imagen) }}>
        {imagen ? (
          <Image
            src={imagen.url}
            alt={`${obra.titulo}, de ${obra.artista}`}
            fill
            sizes={sizes}
            priority={prioridad}
            className="object-cover"
          />
        ) : (
          <p className="grid h-full place-items-center p-4 text-center text-nota text-tinta-suave">Sin imagen</p>
        )}
      </div>
    </div>
  );
}
