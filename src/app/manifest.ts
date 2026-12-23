import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TeerthWise — Sacred City & Temple Guide",
    short_name: "TeerthWise",
    description:
      "City-based pilgrimage guide for temples, darshan timings, verified hotels, pure veg food, and travel routes.",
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
