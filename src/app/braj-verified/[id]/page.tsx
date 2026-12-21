import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchLocalPlaceById } from "@/lib/firestore-data";
import { LocalPlaceDetailClient } from "@/components/local-guide/LocalPlaceDetailClient";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const place = await fetchLocalPlaceById(id);
  const canonicalUrl = `${SITE_URL}/braj-verified/${id}`;

  if (!place) {
    return {
      title: "Braj Verified Listing — Info, Contact & Reviews",
      description:
        "Verified hotels, restaurants, parking, prasad shops, and dharamshalas across Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
      alternates: { canonical: canonicalUrl },
    };
  }

  const title = `${place.name} (${place.destination}) — ${place.category} | Braj Verified`;
  const description =
    place.description?.slice(0, 155) ||
    `${place.name} — verified ${place.category} in ${place.destination} with contact details, timings, and real visitor reviews.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: place.image ? [{ url: place.image, alt: place.name }] : undefined,
    },
  };
}

export default function LocalPlaceDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-5">
          <LoadingSkeleton className="h-60 sm:h-80 w-full rounded-[28px]" />
          <LoadingSkeleton className="h-44 w-full rounded-[24px]" />
        </div>
      }
    >
      <LocalPlaceDetailClient />
    </Suspense>
  );
}
