"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, X, MapPin, Store, BookOpen } from "lucide-react";
import { MandirIcon } from "@/components/shared/MandirIcon";
import {
  fetchDestinations,
  fetchLocalPlaces,
  fetchTemples,
  fetchTravelGuides,
} from "@/lib/firestore-data";
import { Destination, LocalPlace, Temple, TravelGuide } from "@/types";
import { useAppContext } from "@/components/shared/AppProviders";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  variant?: "hero" | "navbar";
  className?: string;
}

export function SearchBar({ variant = "hero", className }: SearchBarProps) {
  const { t } = useAppContext();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [localPlaces, setLocalPlaces] = useState<LocalPlace[]>([]);
  const [travelGuides, setTravelGuides] = useState<TravelGuide[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const ensureLoaded = () => {
    if (loaded) return;
    setLoaded(true);
    Promise.all([
      fetchDestinations(),
      fetchTemples(),
      fetchLocalPlaces(),
      fetchTravelGuides(),
    ]).then(([d, tm, l, g]) => {
      setDestinations(d);
      setTemples(tm);
      setLocalPlaces(l);
      setTravelGuides(g);
    });
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const tokens = q.split(/\s+/).filter(Boolean);
    const matchesAllTokens = (parts: Array<string | undefined | null | string[]>) => {
      const haystack = parts
        .flatMap((part) => (Array.isArray(part) ? part : [part]))
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    };

    const matchedDestinations = destinations
      .filter((d) =>
        matchesAllTokens([
          d.name,
          d.tagline,
          d.description,
          d.nearestRailStation,
          d.highlights,
          d.distanceFromMathura,
        ])
      )
      .slice(0, 3);

    const matchedTemples = temples
      .filter((item) =>
        matchesAllTokens([
          item.name,
          item.destination,
          item.category,
          item.description,
          item.mapQuery,
          item.nearbyPlaces,
          item.templeRules,
          item.visitorTips,
        ])
      )
      .slice(0, 4);

    const matchedLocal = localPlaces
      .filter((l) =>
        matchesAllTokens([
          l.name,
          l.category,
          l.destination,
          l.location,
          l.description,
          l.highlights,
        ])
      )
      .slice(0, 4);

    const matchedGuides = travelGuides
      .filter((g) =>
        matchesAllTokens([
          g.title,
          g.subtitle,
          g.category,
          g.summary,
          g.keyTakeaways,
          g.relatedDestinations,
        ])
      )
      .slice(0, 3);

    const total =
      matchedDestinations.length +
      matchedTemples.length +
      matchedLocal.length +
      matchedGuides.length;

    return {
      destinations: matchedDestinations,
      temples: matchedTemples,
      localPlaces: matchedLocal,
      guides: matchedGuides,
      total,
    };
  }, [query, destinations, temples, localPlaces, travelGuides]);

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-full border bg-white transition-all focus-within:ring-2",
          variant === "hero"
            ? "border-[var(--border)] pl-5 pr-2 py-2 shadow-[0_10px_28px_rgba(20,20,20,0.08)] focus-within:ring-[var(--accent)]/30"
            : "border-[var(--border)] px-3.5 py-2 text-sm shadow-xs focus-within:ring-[var(--primary)]/25"
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            ensureLoaded();
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            ensureLoaded();
            setOpen(true);
          }}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchPlaceholder}
          className="w-full bg-transparent text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none text-base sm:text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {variant === "hero" && (
          <button
            type="button"
            onClick={() => {
              ensureLoaded();
              setOpen(true);
            }}
            aria-label="Search"
            className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>
        )}
      </div>

      {open && results && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xl text-left">
          {results.total === 0 ? (
            <p className="py-4 text-center text-sm text-[var(--muted)]">
              No results found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="space-y-4">
              {results.destinations.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <MapPin className="h-3.5 w-3.5" /> Destinations
                  </p>
                  <div className="space-y-1.5">
                    {results.destinations.map((d) => (
                      <Link
                        key={d.id}
                        href={`/destinations/${d.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface)] transition-colors"
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded-lg">
                          <SafeImage src={d.image} alt={d.name} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--foreground)]">{d.name}</p>
                          <p className="text-xs text-[var(--muted)] line-clamp-1">{d.tagline}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.temples.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <MandirIcon className="h-3.5 w-3.5" /> Temples
                  </p>
                  <div className="space-y-1.5">
                    {results.temples.map((temple) => (
                      <Link
                        key={temple.id}
                        href={`/temples/${temple.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface)] transition-colors"
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded-lg">
                          <SafeImage src={temple.image} alt={temple.name} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--foreground)]">{temple.name}</p>
                          <p className="text-xs text-[var(--muted)]">
                            {temple.destination} • {temple.category}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.localPlaces.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <Store className="h-3.5 w-3.5" /> Shops, Food & Stays
                  </p>
                  <div className="space-y-1.5">
                    {results.localPlaces.map((place) => (
                      <Link
                        key={place.id}
                        href={`/braj-verified/${encodeURIComponent(place.id)}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface)] transition-colors"
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded-lg">
                          <SafeImage src={place.image} alt={place.name} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--foreground)]">{place.name}</p>
                          <p className="text-xs text-[var(--muted)]">
                            {place.category} • {place.destination}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.guides.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <BookOpen className="h-3.5 w-3.5" /> Travel Guides
                  </p>
                  <div className="space-y-1.5">
                    {results.guides.map((guide) => (
                      <Link
                        key={guide.id}
                        href={`/travel-guide/${guide.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2 hover:bg-[var(--surface)] transition-colors"
                      >
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded-lg">
                          <SafeImage src={guide.image} alt={guide.title} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--foreground)]">{guide.title}</p>
                          <p className="text-xs text-[var(--muted)]">{guide.readTime}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
