"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// 'use client' justificado: necesita usePathname() para marcar la sección actual
// (aria-current), y la ruta en el navegador solo la conoce el cliente al navegar sin recargar.

interface Props {
  href: string;
  children: ReactNode;
  /** Exacto: solo en esa ruta. Si no, también en sus hijas (/coleccion/... marca «Colección»). */
  exacto?: boolean;
  className?: string;
}

export function NavEnlace({ href, children, exacto = false, className }: Props) {
  const ruta = usePathname();
  const activo = exacto ? ruta === href : ruta === href || ruta.startsWith(`${href}/`);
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
