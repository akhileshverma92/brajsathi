import type { MetadataRoute } from "next";
import {
  fetchDestinations,
  fetchLocalPlaces,
  fetchTemples,
  fetchTravelGuides,
} from "@/lib/firestore-data";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/early-access`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/explore`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/temples`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/braj-verified`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/travel-guide`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/plan-yatra`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/info`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  try {
    const [destinations, temples, guides, places] = await Promise.all([
      fetchDestinations(),
      fetchTemples(),
      fetchTravelGuides(),
      fetchLocalPlaces(),
    ]);

    const destinationRoutes: MetadataRoute.Sitemap = destinations.map((d) => ({
      url: `${SITE_URL}/destinations/${d.slug}`,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const templeRoutes: MetadataRoute.Sitemap = temples.map((t) => ({
      url: `${SITE_URL}/temples/${t.slug}`,
      ...(t.lastUpdated ? { lastModified: new Date(t.lastUpdated) } : {}),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => ({
      url: `${SITE_URL}/travel-guide/${g.slug}`,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    const verifiedPlaceRoutes: MetadataRoute.Sitemap = places.map((p) => ({
      url: `${SITE_URL}/braj-verified/${encodeURIComponent(p.id)}`,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

    return [
      ...staticRoutes,
      ...destinationRoutes,
      ...templeRoutes,
      ...guideRoutes,
      ...verifiedPlaceRoutes,
    ];
  } catch {
    return staticRoutes;
  }
}
