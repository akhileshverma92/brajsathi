"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, MapPin, Search, Sparkles, X } from "lucide-react";
import { usePlace } from "@/components/shared/PlaceProvider";
import { useAppContext } from "@/components/shared/AppProviders";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";
import type { Place } from "@/types";

interface PlaceSelectorProps {
  variant?: "hero" | "header";
  className?: string;
}

const KNOWN_SECTIONS = new Set([
  "temples",
  "explore",
  "braj-verified",
  "travel-guide",
  "plan-yatra",
  "destinations",
]);

export function PlaceSelector({
  variant = "header",
  className,
}: PlaceSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    places,
    activePlace,
    hasSelectedPlace,
    selectionChecked,
    placesLoading,
    setActivePlace,
  } = usePlace();
  const { language } = useAppContext();

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const autoOpenedRef = useRef(false);

  const isBypassedRoute =
    Boolean(pathname) &&
    (pathname.startsWith("/admin") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/early-access"));

  const isFirstTimePrompt = !hasSelectedPlace && !isBypassedRoute;

  const openModal = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setQuery("");
    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  };

  const closeModal = () => {
    inputRef.current?.blur();
    setVisible(false);
    closeTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      closeTimerRef.current = null;
    }, 300);
  };

  // Auto-open "Where do you want to go?" on first visit when no city is saved yet
  useEffect(() => {
    if (
      autoOpenedRef.current ||
      !selectionChecked ||
      placesLoading ||
      hasSelectedPlace ||
      isBypassedRoute
    ) {
      return;
    }
    autoOpenedRef.current = true;
    openModal();
  }, [selectionChecked, placesLoading, hasSelectedPlace, isBypassedRoute]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => inputRef.current?.focus(), 100);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isFirstTimePrompt) closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mounted, isFirstTimePrompt]);

  const sortedAndFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = places.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.name_hi.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
    return [...filtered].sort((a, b) => {
      if (Boolean(a.is_popular) !== Boolean(b.is_popular)) {
        return a.is_popular ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [places, query]);

  const handleSelect = (place: Place) => {
    setActivePlace(place.slug);
    closeModal();

    // If user is currently inside a /[place]/<section> route, navigate to matching section
    const segments = (pathname || "").split("/").filter(Boolean);
    if (segments.length >= 1) {
      const isCurrentPrefixed = places.some(
        (p) => p.slug.toLowerCase() === segments[0].toLowerCase()
      );
      if (isCurrentPrefixed) {
        const section = segments[1] && KNOWN_SECTIONS.has(segments[1]) ? `/${segments[1]}` : "";
        router.push(`/${place.slug}${section}`);
      }
    }
  };

  const displayName = !hasSelectedPlace
    ? language === "hi"
      ? "शहर चुनें"
      : "Choose city"
    : language === "hi"
      ? activePlace.name_hi || activePlace.name
      : activePlace.name;

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="Choose pilgrimage city"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white text-[#111111] transition-all hover:bg-[#f2f2f0] active:scale-95 cursor-pointer",
          variant === "hero"
            ? "px-4 py-2 text-xs sm:text-sm font-semibold shadow-xs"
            : "h-9 sm:h-10 px-3 text-xs font-semibold max-w-[165px] sm:max-w-[200px]",
          className
        )}
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
        <span className="truncate">{displayName}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
      </button>

      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Select city or pilgrimage place"
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <button
              type="button"
              aria-label="Close place selector"
              onClick={() => {
                if (!isFirstTimePrompt) closeModal();
              }}
              className={cn(
                "absolute inset-0 bg-black/50 backdrop-blur-[3px] transition-opacity duration-250",
                visible ? "opacity-100" : "opacity-0"
              )}
            />

            <div
              className={cn(
                "relative z-10 flex max-h-[82dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                visible
                  ? "translate-y-0 opacity-100 scale-100"
                  : "translate-y-full sm:translate-y-4 opacity-0 sm:scale-95"
              )}
            >
              {/* Header */}
              <div className="shrink-0 border-b border-[var(--border)] px-5 pt-4 pb-3.5">
                <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-lg font-bold text-[#111111]">
                      {isFirstTimePrompt
                        ? language === "hi"
                          ? "आप कहाँ जाना चाहते हैं?"
                          : "Where do you want to go?"
                        : language === "hi"
                          ? "अपना शहर चुनें"
                          : "Choose Your City"}
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      {language === "hi"
                        ? "इस शहर के मंदिर, होटल, भोजन और गाइड देखें"
                        : "Show temples, hotels, food & guides for this place"}
                    </p>
                  </div>
                  {!isFirstTimePrompt && (
                    <button
                      type="button"
                      onClick={closeModal}
                      aria-label="Close"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Hindi / English Search */}
                <div className="mt-3 flex items-center gap-2 rounded-full border border-[var(--border)] bg-[#f7f7f6] px-3.5 py-2 focus-within:border-[#111111] focus-within:bg-white transition-colors">
                  <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search city in English or हिंदी..."
                    className="w-full bg-transparent text-sm text-[#111111] placeholder:text-[var(--muted)] focus:outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="rounded-full p-0.5 text-[var(--muted)] hover:text-[#111111] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Place List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {sortedAndFiltered.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[var(--muted)]">
                    No places found matching &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  sortedAndFiltered.map((place) => {
                    const selected =
                      hasSelectedPlace &&
                      (place.id === activePlace.id ||
                        place.slug === activePlace.slug);
                    return (
                      <button
                        key={place.id}
                        type="button"
                        onClick={() => handleSelect(place)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all cursor-pointer",
                          selected
                            ? "border-[#111111] bg-[#f7f7f6]"
                            : "border-transparent hover:bg-[#f7f7f6]"
                        )}
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                          <SafeImage src={place.cover_image} alt={place.name} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-[#111111]">
                              {place.name}
                            </p>
                            {place.is_popular && (
                              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-semibold text-white">
                                <Sparkles className="h-2.5 w-2.5" />
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-[var(--muted)]">
                            {place.name_hi}
                            {place.state ? ` · ${place.state}` : ""}
                          </p>
                        </div>
                        {selected && (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
