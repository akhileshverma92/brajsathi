"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Store,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { SearchBar } from "@/components/shared/SearchBar";
import { cn } from "@/lib/utils";

const HERO_SLIDES = [
  {
    src: "/images/assest/cc443be43807db01023d4b65a3b19661.jpg",
    alt: "Radha Naam — Premanand Ji Maharaj",
    position: "object-[50%_32%]",
  },
  {
    src: "/images/assest/8280a9576e47fd9a8113bbcd9183b1d9.jpg",
    alt: "Premanand Ji Maharaj in Vrindavan rose garden",
    position: "object-[50%_22%]",
  },
];

const quickLinks = [
  { href: "/temples", label: "Temples", icon: Building2 },
  { href: "/explore", label: "Destinations", icon: MapPin },
  { href: "/local-guide", label: "Local Guide", icon: Store },
  { href: "/travel-guide", label: "Guides", icon: BookOpen },
];

export function HeroSection() {
  const { t } = useAppContext();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isPaused || HERO_SLIDES.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    setIsPaused(false);
    if (startX === null || endX === null) return;
    const delta = startX - endX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goNext();
      else goPrev();
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-0 pt-0 sm:px-6 sm:pt-5 lg:px-8">
      {/* Full-Width Compact Carousel on Mobile, Rounded Banner on Desktop */}
      <div
        className="group relative w-full overflow-hidden bg-[#f4e4d0] sm:rounded-[30px] sm:border sm:border-[#f0d8c0] sm:shadow-[0_14px_40px_rgba(197,106,45,0.08)]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label="Featured Braj Bhoomi highlights"
      >
        <div className="relative h-[195px] sm:h-[300px] md:h-[350px] lg:h-[390px] w-full">
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <img
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                loading={idx === 0 ? "eager" : "lazy"}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out",
                  slide.position,
                  active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                )}
              />
            );
          })}

          {/* Subtle bottom gradient only for indicator readability */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-black/35 to-transparent" />

          {/* Prev / Next Arrows (Desktop hover) */}
          {HERO_SLIDES.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="hidden sm:flex absolute left-3 top-1/2 z-30 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[var(--foreground)] shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="hidden sm:flex absolute right-3 top-1/2 z-30 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[var(--foreground)] shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 hover:bg-white transition-all cursor-pointer"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </>
          )}

          {/* Slide Indicators */}
          {HERO_SLIDES.length > 1 && (
            <div className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 backdrop-blur-xs">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className={cn(
                    "h-1.5 rounded-full transition-all cursor-pointer",
                    idx === activeIndex
                      ? "w-5 bg-white"
                      : "w-1.5 bg-white/60 hover:bg-white/85"
                  )}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Light Warm Content Strip Below Carousel */}
      <div className="mx-3 mt-3 relative z-30 rounded-[24px] sm:mx-0 sm:mt-4 sm:rounded-[32px] border border-[#f0d8c0] bg-[#fff5eb] px-4 pt-5 pb-6 text-center text-[var(--foreground)] shadow-[0_10px_28px_rgba(197,106,45,0.08)] sm:px-10 sm:pt-9 sm:pb-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[46px] leading-[1.15]">
            {t.hero.headline}
          </h1>

          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[var(--muted)] sm:mt-3 sm:text-base">
            {t.hero.subtitle}
          </p>

          {/* Prominent Solid White Pill Search */}
          <div className="mx-auto mt-4 max-w-xl sm:mt-6">
            <SearchBar variant="hero" />
          </div>

          {/* Quick Category Chips */}
          <div className="mt-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-5 sm:justify-center">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] shadow-xs hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)]/50 active:scale-95 transition-all"
                >
                  <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Primary Action */}
          <div className="mt-4 flex items-center justify-center sm:mt-5">
            <Link
              href="/explore"
              className="inline-flex min-h-[42px] sm:min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
            >
              <span>{t.hero.ctaExplore}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
