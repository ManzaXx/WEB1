import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components (por defecto en Next 16.5): nada se cachea salvo lo que marco con 'use cache'.
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Las obras vienen del servidor IIIF del museo, que ya sirve cada imagen al ancho que se le pida.
    // Con un loader propio next/image pide el ancho justo a IIIF en vez de pasar por el optimizador.
    loader: "custom",
    loaderFile: "./lib/iiif-loader.ts",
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
