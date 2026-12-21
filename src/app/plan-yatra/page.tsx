import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ItineraryBuilder } from "@/components/planner/ItineraryBuilder";

export const metadata: Metadata = {
  title: "Smart Yatra Planner",
  description:
    "Create a personalized, printable 1 to 5-day Braj Yatra itinerary across Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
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
