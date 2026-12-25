"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  MapPin,
  Search,
  Store,
  X,
} from "lucide-react";
import { MandirIcon } from "@/components/shared/MandirIcon";
import {
  fetchDestinations,
  fetchLocalPlaces,
  fetchTemples,
  fetchTravelGuides,
} from "@/lib/firestore-data";
import { Destination, LocalPlace, Temple, TravelGuide } from "@/types";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { matchesPlaceId } from "@/lib/places";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  variant?: "hero" | "navbar";
  className?: string;
}

const NEUTRAL_SEARCH_FALLBACKS = [
  "Temples",
  "Dharamshala",
  "Veg Restaurant",
  "Parking",
];

const QUICK_BROWSE = [
  { href: "/temples", label: "Temples", icon: MandirIcon },
  { href: "/explore", label: "Destinations", icon: MapPin },
  { href: "/braj-verified", label: "Verified Places", icon: BadgeCheck },
  { href: "/travel-guide", label: "Travel Guides", icon: BookOpen },
];

export function SearchBar({ variant = "hero", className }: SearchBarProps) {
  const { t } = useAppContext();
  const { activePlaceId, activePlace } = usePlace();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [overlayMounted, setOverlayMounted] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [temples, setTemples] = useState<Temple[]>([]);
  const [localPlaces, setLocalPlaces] = useState<LocalPlace[]>([]);
  const [travelGuides, setTravelGuides] = useState<TravelGuide[]>([]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const overlayInputRef = useRef<HTMLInputElement>(null);
  const touchStartY = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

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

  // Inline navbar outside-click close
  useEffect(() => {
    if (variant === "hero") return;
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [variant]);

  const openHeroOverlay = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    ensureLoaded();
    setDragOffsetY(0);
    setIsDragging(false);
    setOverlayMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOverlayVisible(true);
      });
    });
  };

  const closeHeroOverlay = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    overlayInputRef.current?.blur();
    setIsDragging(false);
    setDragOffsetY(0);
    setOverlayVisible(false);
    closeTimerRef.current = window.setTimeout(() => {
      setOverlayMounted(false);
      closeTimerRef.current = null;
    }, 360);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Focus input, lock scroll & handle Escape key for full-screen hero overlay
  useEffect(() => {
    if (!overlayMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      overlayInputRef.current?.focus();
    }, 120);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeHeroOverlay();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [overlayMounted]);

  const handleHeaderTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartY.current = e.touches[0]?.clientY ?? null;
    setIsDragging(true);
  };

  const handleHeaderTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = touchStartY.current;
    const currentY = e.touches[0]?.clientY ?? null;
    if (startY === null || currentY === null) return;
    const delta = currentY - startY;
    setDragOffsetY(delta > 0 ? delta : 0);
  };

  const handleHeaderTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startY = touchStartY.current;
    const endY = e.changedTouches[0]?.clientY ?? null;
    touchStartY.current = null;
    setIsDragging(false);
    if (startY === null || endY === null) {
      setDragOffsetY(0);
      return;
    }
    // Swipe down > 65px smoothly slides the overlay away
    if (endY - startY > 65) {
      closeHeroOverlay();
    } else {
      setDragOffsetY(0);
    }
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const tokens = q.split(/\s+/).filter(Boolean);
    const matchesAllTokens = (
      parts: Array<string | undefined | null | string[]>
    ) => {
      const haystack = parts
        .flatMap((part) => (Array.isArray(part) ? part : [part]))
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    };

    const matchedDestinations = destinations
      .filter((d) =>
        matchesPlaceId(d.place_id, activePlaceId) &&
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
        matchesPlaceId(item.place_id, activePlaceId) &&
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
      .slice(0, 6);

    const matchedLocal = localPlaces
      .filter((l) =>
        matchesPlaceId(l.place_id, activePlaceId) &&
        matchesAllTokens([
          l.name,
          l.category,
          l.destination,
          l.location,
          l.description,
          l.highlights,
        ])
      )
      .slice(0, 5);

    const matchedGuides = travelGuides
      .filter((g) =>
        matchesPlaceId(g.place_id, activePlaceId) &&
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
  }, [query, activePlaceId, destinations, temples, localPlaces, travelGuides]);

  const citySuggestions = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const pushUnique = (label?: string) => {
      const clean = label?.trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      list.push(clean);
    };

    temples
      .filter((item) => matchesPlaceId(item.place_id, activePlaceId))
      .slice(0, 5)
      .forEach((item) => pushUnique(item.name));

    destinations
      .filter((d) => matchesPlaceId(d.place_id, activePlaceId))
      .slice(0, 3)
      .forEach((d) => pushUnique(d.name));

    localPlaces
      .filter((l) => matchesPlaceId(l.place_id, activePlaceId))
      .slice(0, 2)
      .forEach((l) => pushUnique(l.name));

    if (list.length === 0) return NEUTRAL_SEARCH_FALLBACKS;
    return list.slice(0, 8);
  }, [activePlaceId, temples, destinations, localPlaces]);

  const renderResultGroups = (onNavigate: () => void) => {
    if (!results) return null;
    if (results.total === 0) {
      return (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-[#111111]">
            No results found in {activePlace.name} for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Try another keyword or switch city from the top header.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {results.destinations.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <MapPin className="h-3.5 w-3.5" /> Destinations
            </p>
            <div className="space-y-1.5">
              {results.destinations.map((d) => (
                <Link
                  key={d.id}
                  href={`/destinations/${d.slug}`}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f2f2f0] transition-colors"
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                    <SafeImage src={d.image} alt={d.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {d.name}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {d.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {results.temples.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <MandirIcon className="h-3.5 w-3.5" /> Temples
            </p>
            <div className="space-y-1.5">
              {results.temples.map((temple) => (
                <Link
                  key={temple.id}
                  href={`/temples/${temple.slug}`}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f2f2f0] transition-colors"
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                    <SafeImage src={temple.image} alt={temple.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {temple.name}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {temple.destination} · {temple.category}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {results.localPlaces.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <Store className="h-3.5 w-3.5" /> Verified Places
            </p>
            <div className="space-y-1.5">
              {results.localPlaces.map((place) => (
                <Link
                  key={place.id}
                  href={`/braj-verified/${encodeURIComponent(place.id)}`}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f2f2f0] transition-colors"
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                    <SafeImage src={place.image} alt={place.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {place.name}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {place.category} · {place.destination}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {results.guides.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
              <BookOpen className="h-3.5 w-3.5" /> Travel Guides
            </p>
            <div className="space-y-1.5">
              {results.guides.map((guide) => (
                <Link
                  key={guide.id}
                  href={`/travel-guide/${guide.slug}`}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-2xl p-2 hover:bg-[#f2f2f0] transition-colors"
                >
                  <div className="h-11 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                    <SafeImage src={guide.image} alt={guide.title} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {guide.title}
                    </p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {guide.readTime}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Both hero and navbar variants open the smooth full-screen search overlay with city-specific suggestions
  if (variant === "hero" || variant === "navbar") {
    const isNavbar = variant === "navbar";
    return (
      <>
        <button
          type="button"
          onClick={openHeroOverlay}
          aria-label={`Search ${activePlace.name}`}
          className={cn(
            "flex w-full items-center gap-2 rounded-full border border-[var(--border)] bg-white text-left hover:border-[#111111]/25 active:scale-[0.99] transition-all cursor-pointer",
            isNavbar
              ? "px-3.5 py-2 text-xs text-[var(--muted)]"
              : "pl-5 pr-2 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.06)]",
            className
          )}
        >
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <span className={cn("flex-1 truncate text-[var(--muted)]", isNavbar ? "text-xs" : "text-sm")}>
            {query || `Search ${activePlace.name} temples, stays, food...`}
          </span>
          {!isNavbar && (
            <>
              <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white">
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
              </span>
              <span className="inline-flex sm:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
                <Search className="h-3.5 w-3.5" />
              </span>
            </>
          )}
        </button>

        {overlayMounted &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Search TeerthWise"
              style={
                dragOffsetY > 0
                  ? { transform: `translate3d(0, ${dragOffsetY}px, 0)` }
                  : undefined
              }
              className={cn(
                "fixed inset-0 z-[100] flex flex-col bg-white will-change-transform",
                isDragging
                  ? "transition-none"
                  : "transition-[transform,opacity] duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
                overlayVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-full opacity-0 pointer-events-none"
              )}
            >
              {/* Swipeable Top Search Header */}
              <div
                onTouchStart={handleHeaderTouchStart}
                onTouchMove={handleHeaderTouchMove}
                onTouchEnd={handleHeaderTouchEnd}
                className="shrink-0 border-b border-[var(--border)] bg-white px-4 pt-3 pb-3 sm:px-6 sm:pt-5 sm:pb-4 touch-none"
              >
                {/* Mobile Drag Handle */}
                <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />

                <div className="mx-auto flex max-w-3xl items-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeHeroOverlay}
                    aria-label="Close search"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                  >
                    <ArrowLeft className="h-4.5 w-4.5" />
                  </button>

                  <div className="flex flex-1 items-center gap-2 rounded-full border border-[#111111]/15 bg-[#f7f7f6] px-4 py-2.5 focus-within:border-[#111111] focus-within:bg-white transition-colors">
                    <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                    <input
                      ref={overlayInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => {
                        ensureLoaded();
                        setQuery(e.target.value);
                      }}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="w-full bg-transparent text-base sm:text-sm text-[#111111] placeholder:text-[var(--muted)] focus:outline-none"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          overlayInputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="rounded-full p-1 text-[var(--muted)] hover:bg-[#e8e8e4] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Scrollable Results / Discovery Area */}
              <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
                <div className="mx-auto max-w-3xl text-left">
                  {query.trim() ? (
                    renderResultGroups(closeHeroOverlay)
                  ) : (
                    <div className="space-y-7">
                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                          Popular in {activePlace.name}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {citySuggestions.map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                ensureLoaded();
                                setQuery(term);
                                overlayInputRef.current?.focus();
                              }}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#f7f7f6] px-4 py-2 text-xs font-medium text-[#111111] hover:border-[#111111]/30 hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                            >
                              <Search className="h-3 w-3 text-[var(--muted)]" />
                              <span>{term}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                          Quick Explore
                        </p>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {QUICK_BROWSE.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={closeHeroOverlay}
                                className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-white p-3.5 text-sm font-semibold text-[#111111] hover:bg-[#f7f7f6] active:scale-[0.98] transition-all"
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f2f2f0] text-[#111111]">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="truncate text-xs sm:text-sm">
                                  {item.label}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>,
            document.body
          )}
      </>
    );
  }

  // Navbar compact inline dropdown variant
  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <div className="flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-white px-3.5 py-2 text-sm shadow-xs transition-all focus-within:ring-2 focus-within:ring-[var(--primary)]/25">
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
      </div>

      {open && results && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xl text-left">
          {renderResultGroups(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
