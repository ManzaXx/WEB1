import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Cabecera } from "@/components/Cabecera";
import { Pie } from "@/components/Pie";
import "./globals.css";

// Layout raíz (Server Component): fuentes, cabecera y pie compartidos por todas las rutas.
// next/font descarga las fuentes en el build y las sirve desde el propio dominio.

const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--fuente-serif", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--fuente-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Tu sala · Cuelga tu propia exposición", template: "%s · Tu sala" },
  description:
    "Recorre la colección de dominio público del Art Institute of Chicago, cuelga tus obras favoritas en tu propia sala, ordénalas, escríbeles una nota y compártela.",
};

export const viewport: Viewport = {
  themeColor: "#edece8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${serif.variable} ${sans.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#contenido"
          className="sr-only z-50 bg-tinta px-4 py-3 text-marco focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Saltar al contenido
        </a>
        <Cabecera />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Pie />
      </body>
    </html>
  );
}
