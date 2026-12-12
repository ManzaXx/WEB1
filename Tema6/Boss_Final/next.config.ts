import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components (por defecto en Next 16.5): nada se cachea salvo lo que marco con 'use cache'.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Las obras vienen del CDN de acceso abierto del Cleveland Museum of Art (CC0).
    // next/image las redimensiona al ancho que necesita cada pantalla y las sirve en AVIF/WebP.
    remotePatterns: [{ protocol: "https", hostname: "openaccess-cdn.clevelandart.org", pathname: "/**" }],
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
