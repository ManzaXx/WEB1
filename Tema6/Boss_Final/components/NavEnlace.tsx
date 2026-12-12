"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// 'use client' justificado: necesita usePathname() para marcar la sección actual (aria-current),
// y la ruta en el navegador solo la conoce el cliente al navegar sin recargar.
//
// Con Cache Components, leer la URL fuera de un <Suspense> impide prerenderizar las rutas
// dinámicas (lo detectó `next build` en /artistas/[slug]). Por eso el enlace se sirve primero sin
// marcar (fallback, ya en el HTML estático) y la marca de «activo» llega al hidratar.

interface Props {
  href: string;
  children: ReactNode;
  /** Exacto: solo en esa ruta. Si no, también en sus hijas (/coleccion/... marca «Colección»). */
  exacto?: boolean;
  className?: string;
}

function Enlace({ href, children, className, activo }: Props & { activo: boolean }) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={cn(
        "inline-flex min-h-toque items-center gap-2 underline-offset-8 transition-colors duration-200 hover:text-carmin",
        activo && "underline decoration-2",
        className,
      )}
    >
      {children}
    </Link>
  );
}

function EnlaceConRuta(props: Props) {
  const ruta = usePathname();
  const activo = props.exacto ? ruta === props.href : ruta === props.href || ruta.startsWith(`${props.href}/`);
  return <Enlace {...props} activo={activo} />;
}

export function NavEnlace(props: Props) {
  return (
    <Suspense fallback={<Enlace {...props} activo={false} />}>
      <EnlaceConRuta {...props} />
    </Suspense>
  );
}
