import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchTempleBySlug } from "@/lib/firestore-data";
import { TempleDetailClient } from "@/components/temples/TempleDetailClient";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import type { Temple } from "@/types";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

function formatSlugTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildTempleKeywords(temple: Temple): string[] {
  const hiName = temple.translations?.hi?.name;
  const keywords = new Set<string>([
    temple.name,
    `${temple.name} ${temple.destination}`,
    `${temple.name} darshan timings`,
    `${temple.name} aarti timing`,
    `${temple.name} location`,
    `${temple.name} entry fee`,
    `${temple.destination} temples`,
    `${temple.destination} places to visit`,
    `${temple.destination} Mathura Uttar Pradesh`,
    temple.category,
    temple.attractionCategory,
    "Braj Saarthi",
    "Braj Bhoomi temples",
    "Vrindavan Mathura",
    ...(hiName ? [hiName, `${hiName} ${temple.destination}`] : []),
    ...temple.nearbyPlaces.slice(0, 6),
  ]);
  return Array.from(keywords).filter(Boolean);
}

function buildTempleDescription(temple: Temple): string {
  const timingParts = [
    temple.morningTiming && temple.morningTiming !== "N/A"
      ? `Morning: ${temple.morningTiming}`
      : null,
    temple.eveningTiming && temple.eveningTiming !== "N/A"
      ? `Evening: ${temple.eveningTiming}`
      : null,
  ].filter(Boolean);

  const timingSummary =
    timingParts.length > 0 ? `Darshan timings (${timingParts.join(" | ")}). ` : "";

  const baseDesc =
    temple.description?.trim() ||
    `Explore ${temple.name} in ${temple.destination}, Mathura, Uttar Pradesh.`;

  const combined = `${temple.name}, ${temple.destination}: ${timingSummary}${baseDesc}`;
  return combined.length > 160 ? `${combined.slice(0, 157).trimEnd()}...` : combined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const temple = await fetchTempleBySlug(slug);
  const canonicalUrl = `${SITE_URL}/temples/${slug}`;

  if (!temple) {
    const fallbackName = formatSlugTitle(slug);
    return {
      title: `${fallbackName} — Darshan Timings, Location & Guide`,
      description: `Explore ${fallbackName} in Braj Bhoomi (Vrindavan, Mathura, Barsana, Govardhan, Nandgaon) with darshan timings, aarti schedule, rules, and directions on Braj Saarthi.`,
      alternates: { canonical: canonicalUrl },
    };
  }

  const title = `${temple.name} (${temple.destination}) — Darshan Timings, Aarti & Guide`;
  const description = buildTempleDescription(temple);
  const keywords = buildTempleKeywords(temple);
  const ogImage = temple.image?.startsWith("http")
    ? temple.image
    : `${SITE_URL}/images/logo.png`;

  const hasCoords =
    typeof temple.latitude === "number" && typeof temple.longitude === "number";

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title,
      description,
      siteName: "Braj Saarthi",
      images: [
        {
          url: ogImage,
          alt: `${temple.name} in ${temple.destination}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    other: {
      "geo.region": "IN-UP",
      "geo.placename": `${temple.destination}, Mathura, Uttar Pradesh, India`,
      ...(hasCoords
        ? {
            "geo.position": `${temple.latitude};${temple.longitude}`,
            ICBM: `${temple.latitude}, ${temple.longitude}`,
          }
        : {}),
    },
  };
}

function buildTempleStructuredData(temple: Temple) {
  const canonicalUrl = `${SITE_URL}/temples/${temple.slug}`;
  const hasCoords =
    typeof temple.latitude === "number" && typeof temple.longitude === "number";

  const hiName = temple.translations?.hi?.name;
  const addressText =
    temple.mapQuery ||
    `${temple.name}, ${temple.destination}, Mathura, Uttar Pradesh, India`;

  const isFree =
    !temple.entryFee ||
    temple.entryFee.toLowerCase().includes("free") ||
    temple.entryFee === "0";

  const templeSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["HinduTemple", "TouristAttraction"],
    "@id": `${canonicalUrl}#temple`,
    name: temple.name,
    ...(hiName ? { alternateName: hiName } : {}),
    description: temple.description || buildTempleDescription(temple),
    url: canonicalUrl,
    ...(temple.image ? { image: temple.image } : {}),
    isAccessibleForFree: isFree,
    publicAccess: true,
    address: {
      "@type": "PostalAddress",
      streetAddress: addressText,
      addressLocality: temple.destination,
      addressRegion: "Uttar Pradesh",
      addressCountry: "IN",
    },
    containedInPlace: {
      "@type": "City",
      name: temple.destination,
      containedInPlace: {
        "@type": "AdministrativeArea",
        name: "Mathura, Uttar Pradesh, India",
      },
    },
    ...(hasCoords
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: temple.latitude,
            longitude: temple.longitude,
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Temples",
        item: `${SITE_URL}/temples`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: temple.name,
        item: canonicalUrl,
      },
    ],
  };

  const faqs: { q: string; a: string }[] = [
    {
      q: `What are the darshan timings of ${temple.name} in ${temple.destination}?`,
      a: `Morning darshan: ${temple.morningTiming || "Check local schedule"}. Evening darshan: ${temple.eveningTiming || "Check local schedule"}. Best visiting time: ${temple.bestVisitingTime || "October to March"}.`,
    },
    {
      q: `Is there an entry fee for ${temple.name}?`,
      a: temple.entryFee
        ? `Entry fee details: ${temple.entryFee}.`
        : `General entry to ${temple.name} is free for visitors.`,
    },
    {
      q: `Where is ${temple.name} located and how to reach?`,
      a: `${temple.name} is located in ${temple.destination}, Mathura district, Uttar Pradesh (${addressText}).${temple.howToReach?.nearestRailwayStation ? ` Nearest railway station: ${temple.howToReach.nearestRailwayStation}.` : ""}`,
    },
    ...(temple.nearbyPlaces.length > 0
      ? [
          {
            q: `What are the nearby places to visit around ${temple.name}?`,
            a: `Popular nearby places around ${temple.name} include ${temple.nearbyPlaces.slice(0, 6).join(", ")}.`,
          },
        ]
      : []),
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return { templeSchema, breadcrumbSchema, faqSchema };
}

async function TempleSeoJsonLd({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const temple = await fetchTempleBySlug(slug);
  if (!temple) return null;

  const { templeSchema, breadcrumbSchema, faqSchema } =
    buildTempleStructuredData(temple);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(templeSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}

export default function TempleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <TempleSeoJsonLd params={params} />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
            <LoadingSkeleton className="h-64 sm:h-80 w-full rounded-[28px]" />
            <LoadingSkeleton className="h-48 w-full rounded-[24px]" />
          </div>
        }
      >
        <TempleDetailClient />
      </Suspense>
    </>
  );
}
