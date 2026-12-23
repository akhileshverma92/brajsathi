import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ItineraryBuilder } from "@/components/planner/ItineraryBuilder";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Vrindavan Trip Plan: Mathura Itinerary & Cost Guide";
const description =
  "Build a custom 1 to 5-day Mathura Vrindavan trip plan with real temple darshan timings, midday breaks, estimated trip cost, and Delhi route tips.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/plan-yatra` },
  openGraph: { title, description, url: `${SITE_URL}/plan-yatra`, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function PlanYatraPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-14 lg:px-8">
      <div className="no-print">
        <Breadcrumbs items={[{ label: "Plan Yatra" }]} />
        <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
          Smart Yatra Planner
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
          Answer 5 quick questions to generate a structured day-wise Braj itinerary
          with temple sequence, midday rest breaks, food suggestions, and Google Maps
          links.
        </p>
      </div>

      <div className="mt-8">
        <ItineraryBuilder />
      </div>
    </div>
  );
}
