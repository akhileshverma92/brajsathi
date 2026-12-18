"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { fetchTravelGuideBySlug } from "@/lib/firestore-data";
import { TravelGuide } from "@/types";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { MarkdownContent } from "@/components/shared/MarkdownContent";
import { SafeImage } from "@/components/shared/SafeImage";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";

function TravelGuideDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [guide, setGuide] = useState<TravelGuide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    fetchTravelGuideBySlug(slug)
      .then((res) => {
        if (mounted) setGuide(res);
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
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <LoadingSkeleton className="h-64 w-full rounded-3xl" />
        <LoadingSkeleton className="h-48 w-full rounded-3xl" />
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Travel guide not found"
          description="This guide could not be found in Firestore."
          actionLabel="Browse Travel Guides"
          actionHref="/travel-guide"
        />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Travel Guide", href: "/travel-guide" },
          { label: guide.title },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-xs">
        <div className="relative h-56 sm:h-72 bg-[var(--surface)]">
          <SafeImage src={guide.image} alt={guide.title} />
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full bg-[var(--primary-soft)] px-3 py-1 font-semibold text-[var(--primary)]">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--muted)]">
              <Clock className="h-3.5 w-3.5" />
              {guide.readTime}
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-2 text-base text-[var(--muted)]">{guide.subtitle}</p>

          {guide.keyTakeaways?.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--foreground)]">
                Key Takeaways
              </h2>
              <ul className="mt-3 space-y-2">
                {guide.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-[var(--foreground)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {guide.sections?.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {guide.sections.map((sec, idx) => (
                <a
                  key={sec.heading}
                  href={`#guide-sec-${idx}`}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)] transition-colors"
                >
                  {sec.heading}
                </a>
              ))}
            </div>
          )}

          <div className="mt-8 space-y-8">
            {guide.sections?.map((sec, idx) => (
              <section
                key={sec.heading}
                id={`guide-sec-${idx}`}
                className="scroll-mt-20 border-t border-[var(--border)]/60 pt-6 first:border-0 first:pt-0"
              >
                <h2 className="font-serif text-2xl font-semibold text-[var(--foreground)]">
                  {sec.heading}
                </h2>
                <MarkdownContent
                  content={(sec.content || []).join("\n\n")}
                  className="mt-3"
                />
              </section>
            ))}
          </div>

          <div className="mt-10 border-t border-[var(--border)] pt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[var(--muted)]">
                Related towns:
              </span>
              {guide.relatedDestinations?.map((dest) => (
                <Link
                  key={dest}
                  href={`/destinations/${dest.toLowerCase()}`}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                >
                  {dest}
                </Link>
              ))}
            </div>

            <Link
              href="/travel-guide"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to all guides
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TravelGuideDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
          <LoadingSkeleton className="h-64 w-full rounded-3xl" />
        </div>
      }
    >
      <TravelGuideDetailContent />
    </Suspense>
  );
}
