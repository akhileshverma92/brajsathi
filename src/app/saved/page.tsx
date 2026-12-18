"use client";

import Link from "next/link";
import { Trash2, ArrowRight, CalendarRange, Heart } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SafeImage } from "@/components/shared/SafeImage";
import { EmptyState } from "@/components/shared/EmptyState";
import { CardGridSkeleton } from "@/components/shared/LoadingSkeleton";

export default function SavedPlacesPage() {
  const {
    savedItems,
    removeSaved,
    savedItineraries,
    removeItinerary,
    isHydrated,
  } = useAppContext();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Saved" }]} />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
            Saved Places &amp; Itineraries
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Your saved temples, destinations, local spots, and custom Yatra plans—stored
            locally in your browser.
          </p>
        </div>
      </div>

      {!isHydrated ? (
        <div className="mt-8">
          <CardGridSkeleton count={3} />
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {/* Saved Places */}
          <section>
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[var(--foreground)]">
              <Heart className="h-5 w-5 text-[var(--accent)]" />
              Saved Places ({savedItems.length})
            </h2>

            {savedItems.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No saved places yet"
                  description="Tap the heart icon on any temple, destination, or local spot to save it for your Braj trip."
                  actionLabel="Explore Temples"
                  actionHref="/temples"
                />
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs"
                  >
                    <div className="relative h-40 bg-[var(--surface)]">
                      <SafeImage src={item.image} alt={item.title} />
                      <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold capitalize text-[var(--accent)]">
                        {item.type.replace("-", " ")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">
                        {item.title}
                      </h3>
                      <p className="mt-1 flex-1 text-xs text-[var(--muted)]">
                        {item.subtitle}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border)]/60 pt-3">
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                        >
                          <span>Open</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeSaved(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Saved Itineraries */}
          <section>
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[var(--foreground)]">
              <CalendarRange className="h-5 w-5 text-[var(--primary)]" />
              Saved Yatra Itineraries ({savedItineraries.length})
            </h2>

            {savedItineraries.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No saved itineraries yet"
                  description="Use the Smart Yatra Planner to generate a day-by-day plan and save it here."
                  actionLabel="Open Yatra Planner"
                  actionHref="/plan-yatra"
                />
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                {savedItineraries.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--primary)]">
                          {plan.duration} Day(s) • {plan.travellerType}
                        </span>
                        <h3 className="mt-2 font-serif text-xl font-bold text-[var(--foreground)]">
                          {plan.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          {plan.destinations.join(" • ")} | {plan.transport}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItinerary(plan.id)}
                        aria-label={`Delete ${plan.title}`}
                        className="rounded-full p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3">
                      {plan.days.map((d) => (
                        <div key={d.day} className="text-xs text-[var(--muted)]">
                          <span className="font-semibold text-[var(--foreground)]">
                            Day {d.day}:{" "}
                          </span>
                          {d.stops.map((s) => s.title).join(" → ")}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
