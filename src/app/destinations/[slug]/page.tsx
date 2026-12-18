"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Calendar, ExternalLink, MapPin, Train, CheckCircle2 } from "lucide-react";
import {
  fetchDestinationBySlug,
  fetchLocalPlaces,
  fetchTemples,
} from "@/lib/firestore-data";
import { Destination, LocalPlace, Temple } from "@/types";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { TempleCard } from "@/components/temples/TempleCard";
import { LocalPlaceCard } from "@/components/local-guide/LocalPlaceCard";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { getGoogleMapsUrl } from "@/lib/utils";

function DestinationDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [dest, setDest] = useState<Destination | null>(null);
  const [destTemples, setDestTemples] = useState<Temple[]>([]);
  const [destLocalPlaces, setDestLocalPlaces] = useState<LocalPlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    Promise.all([
      fetchDestinationBySlug(slug),
      fetchTemples(),
      fetchLocalPlaces(),
    ])
      .then(([d, allTemples, allLocal]) => {
        if (!mounted) return;
        setDest(d);
        if (d) {
          setDestTemples(allTemples.filter((t) => t.destination === d.name));
          setDestLocalPlaces(allLocal.filter((l) => l.destination === d.name));
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <LoadingSkeleton className="h-72 w-full rounded-3xl" />
        <LoadingSkeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  if (!dest) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Destination not found"
          description="This destination could not be found in Firestore."
          actionLabel="Explore Braj"
          actionHref="/explore"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Explore", href: "/explore" },
          { label: dest.name },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-xs">
        <div className="relative h-64 sm:h-80 bg-[var(--surface)]">
          <SafeImage src={dest.image} alt={dest.name} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-medium">
                <MapPin className="h-3.5 w-3.5" />
                Braj Bhoomi • {dest.distanceFromMathura} from Mathura
              </span>
              <h1 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">
                {dest.name}
              </h1>
              <p className="mt-1 text-sm text-white/90 sm:text-base">{dest.tagline}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <SaveButton
                id={`dest-${dest.id}`}
                type="destination"
                title={dest.name}
                subtitle={`${dest.attractionCount} attractions • ${dest.distanceFromMathura}`}
                image={dest.image}
                href={`/destinations/${dest.slug}`}
                variant="pill"
              />
              <a
                href={getGoogleMapsUrl(dest.mapQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
              >
                <span>Maps</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--foreground)]">
                About {dest.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                {dest.history}
              </p>
            </div>

            {dest.highlights?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]">
                  Key Highlights
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {dest.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm text-[var(--foreground)]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 h-fit">
            <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">
              Quick Travel Facts
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <div>
                  <p className="font-medium text-[var(--foreground)]">Best Time to Visit</p>
                  <p className="text-[var(--muted)]">{dest.bestTimeToVisit}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Train className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <div>
                  <p className="font-medium text-[var(--foreground)]">Nearest Rail Hub</p>
                  <p className="text-[var(--muted)]">{dest.nearestRailStation}</p>
                </div>
              </div>
            </div>
            <Link
              href="/plan-yatra"
              className="mt-2 flex w-full items-center justify-center rounded-full bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
            >
              Add {dest.name} to Yatra Plan
            </Link>
          </div>
        </div>
      </div>

      {destTemples.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
            Temples &amp; Shrines in {dest.name} ({destTemples.length})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destTemples.map((temple) => (
              <TempleCard key={temple.id} temple={temple} />
            ))}
          </div>
        </section>
      )}

      {destLocalPlaces.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
            Local Food, Stays &amp; Essentials in {dest.name}
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destLocalPlaces.map((place) => (
              <LocalPlaceCard key={place.id} place={place} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function DestinationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <LoadingSkeleton className="h-72 w-full rounded-3xl" />
        </div>
      }
    >
      <DestinationDetailContent />
    </Suspense>
  );
}
