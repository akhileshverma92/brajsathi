import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://brajsaarthi.example";

  return [
    "",
    "/explore",
    "/temples",
    "/plan-yatra",
    "/local-guide",
    "/travel-guide",
    "/saved",
    "/info",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));
}
