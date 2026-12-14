import type { MetadataRoute } from "next";

// Installable app icons (brand kit, 2026-12-14): the Cobalt square with a
// Lait d, on the Graphite ground.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Diaphane",
    short_name: "Diaphane",
    start_url: "/",
    display: "standalone",
    background_color: "#161617",
    theme_color: "#161617",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
