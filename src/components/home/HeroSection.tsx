"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  MapPin,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { SearchBar } from "@/components/shared/SearchBar";
import { PeacockFeatherIcon } from "@/components/shared/PeacockFeatherIcon";
import { MandirIcon } from "@/components/shared/MandirIcon";
import { usePlace } from "@/components/shared/PlaceProvider";
import { cn } from "@/lib/utils";

const quickLinks = [
  { href: "/temples", label: "Temples", icon: MandirIcon },
  { href: "/explore", label: "Destinations", icon: MapPin },
  { href: "/braj-verified", label: "Verified Places", icon: BadgeCheck },
  { href: "/travel-guide", label: "Guides", icon: BookOpen },
];

export function HeroSection() {
  const { t, language } = useAppContext();
  const { activePlace, hasSelectedPlace } = usePlace();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slides = !hasSelectedPlace
    ? [
        {
          src: "/images/hero-teerthwise.svg",
          alt: "TeerthWise — Sacred City & Temple Guide",
          position: "object-center",
        },
      ]
    : activePlace.hero_images && activePlace.hero_images.length > 0
      ? activePlace.hero_images.map((src, idx) => ({
          src,
          alt: `${activePlace.name} highlight ${idx + 1}`,
          position: idx === 0 ? "object-[50%_32%]" : "object-[50%_22%]",
        }))
      : [
          {
            src: activePlace.cover_image || "/images/hero-teerthwise.svg",
            alt: activePlace.name,
            position: "object-center",
          },
        ];

  useEffect(() => {
    setActiveIndex(0);
  }, [activePlace.id]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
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
    <section className="mx-auto max-w-7xl -mt-14 md:mt-0 px-0 pt-0 sm:px-6 sm:pt-5 lg:px-8">
      {/* Unified Seamless Hero Card: Carousel fades smoothly into white content */}
      <div className="overflow-hidden bg-white sm:rounded-[30px] sm:border sm:border-[var(--border)] sm:shadow-[var(--shadow-card)]">
        {/* Carousel Top Area */}
        <div
          className="group relative w-full bg-[var(--surface-muted)]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-roledescription="carousel"
          aria-label={`Featured ${activePlace.name} highlights`}
        >
          <div className="relative h-[260px] sm:h-[320px] md:h-[370px] lg:h-[410px] w-full overflow-hidden">
            {slides.map((slide, idx) => {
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

            {/* Soft Multi-Stop Top Fade Blending Mobile Header Seamlessly Into Hero Image */}
            <div
              aria-hidden="true"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(245,245,244,0.88) 0%, rgba(245,245,244,0.58) 28%, rgba(245,245,244,0.28) 56%, rgba(245,245,244,0.08) 80%, rgba(245,245,244,0) 100%)",
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-36 md:hidden"
            />

            {/* Soft Bottom Fade Blending Image Seamlessly Into White Section */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 sm:h-28 bg-gradient-to-t from-white via-white/70 to-transparent"
            />

            {/* Slide Indicators */}
            {slides.length > 1 && (
              <div className="absolute bottom-9 sm:bottom-12 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 backdrop-blur-xs">
                {slides.map((slide, idx) => (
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

        {/* Content Pulled Gently Up Into the Faded Image Bottom */}
        <div className="relative z-20 -mt-6 sm:-mt-9 px-4 pt-1 pb-7 text-center text-[var(--foreground)] sm:px-10 sm:pb-11">
          <div className="mx-auto max-w-3xl">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-[46px] leading-[1.15]">
              {!hasSelectedPlace
                ? language === "hi"
                  ? "यात्रा से पहले जानें। हर तीर्थ को अनुभव करें।"
                  : "Know Before You Go. Explore Sacred Cities."
                : language === "hi"
                  ? `${activePlace.name_hi || activePlace.name} को जानें। हर पल को अनुभव करें।`
                  : `Discover ${activePlace.name}. Experience Every Moment.`}
            </h1>

            <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[var(--muted)] sm:mt-3 sm:text-base">
              {!hasSelectedPlace
                ? language === "hi"
                  ? "ऊपर से अपना शहर चुनें और मंदिर दर्शन समय, सत्यापित होटल, भोजन व यात्रा गाइड देखें।"
                  : "Choose a city from the top header to view its temples, darshan timings, verified stays, food, and travel guides."
                : t.hero.subtitle}
            </p>

            {/* Clean Search Pill (only once a city is chosen) */}
            {hasSelectedPlace && (
              <div className="mx-auto mt-4 max-w-xl sm:mt-6">
                <SearchBar variant="hero" />
              </div>
            )}

            {/* Black & White Quick Category Pills */}
            {hasSelectedPlace && (
              <div className="mt-4 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 no-scrollbar sm:mt-5 sm:justify-center">
                {quickLinks.map((item, idx) => {
                  const Icon = item.icon;
                  const isPrimary = idx === 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold active:scale-95 transition-all",
                        isPrimary
                          ? "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]"
                          : "border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Primary Solid Black Action */}
            {hasSelectedPlace && (
              <div className="mt-4 flex items-center justify-center sm:mt-5">
                <Link
                  href="/explore"
                  className="inline-flex min-h-[44px] sm:min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-8 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] active:scale-[0.99] transition-all"
                >
                  <PeacockFeatherIcon inverted className="h-4.5 w-4.5" />
                  <span>{t.hero.ctaExplore}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
