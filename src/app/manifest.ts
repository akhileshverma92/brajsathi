import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Braj Saarthi — Your Personal Guide to Braj",
    short_name: "Braj Saarthi",
    description:
      "Explore sacred temples, darshan timings, routes, and local essentials across Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f4",
    theme_color: "#111111",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
