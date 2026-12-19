"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Compass,
  MapPin,
  Store,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { SearchBar } from "@/components/shared/SearchBar";

const quickLinks = [
  { href: "/temples", label: "Temples", icon: Building2 },
  { href: "/explore", label: "Destinations", icon: MapPin },
  { href: "/local-guide", label: "Local Guide", icon: Store },
  { href: "/travel-guide", label: "Guides", icon: BookOpen },
];

export function HeroSection() {
  const { t } = useAppContext();

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
      <div className="relative rounded-[30px] sm:rounded-[36px] border border-[#f0d8c0] bg-[#fff5eb] px-5 pt-9 pb-10 text-center text-[var(--foreground)] shadow-[0_14px_40px_rgba(197,106,45,0.08)] sm:px-10 sm:pt-14 sm:pb-14">
        <div className="mx-auto max-w-3xl">


          <h1 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-[54px] leading-[1.12]">
            {t.hero.headline}
          </h1>

          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            {t.hero.subtitle}
          </p>

          {/* Prominent Solid White Pill Search */}
          <div className="mx-auto mt-7 max-w-xl">
            <SearchBar variant="hero" />
          </div>

          {/* Quick Category Chips */}
          <div className="mt-5 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 no-scrollbar sm:justify-center">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--foreground)] shadow-xs hover:border-[var(--accent)]/40 hover:bg-[var(--accent-soft)]/50 active:scale-95 transition-all"
                >
                  <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Primary Action */}
          <div className="mt-6 flex items-center justify-center">
            <Link
              href="/explore"
              className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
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
