"use client";

import Link from "next/link";
import { ArrowRight, Building2, CalendarRange, Compass, MapPin, Store, BookOpen } from "lucide-react";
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
    <section className="border-b border-[var(--border)] bg-[var(--background)]">
      <div className="mx-auto max-w-4xl px-5 pt-8 pb-10 text-center sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-medium text-[var(--accent)]">
          <Compass className="h-3.5 w-3.5 shrink-0" />
          <span>Your Personal Guide to Braj</span>
        </span>

        <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-5xl">
          {t.hero.headline}
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:mt-4 sm:text-base">
          {t.hero.subtitle}
        </p>

        {/* Prominent Rounded Search */}
        <div className="mx-auto mt-6 max-w-xl sm:mt-8">
          <SearchBar variant="hero" />
        </div>

        {/* Quick Category Chips on Mobile & Desktop */}
        <div className="mt-5 flex flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1 no-scrollbar sm:justify-center">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-medium text-[var(--foreground)] shadow-xs hover:bg-[var(--surface-muted)] active:scale-95 transition-all"
              >
                <Icon className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Primary & Secondary Actions */}
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-7 sm:flex-row">
          <Link
            href="/explore"
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 py-3 text-sm font-medium text-white hover:bg-[var(--primary-hover)] active:scale-[0.99] transition-all"
          >
            <span>{t.hero.ctaExplore}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          {/* Plan Your Yatra CTA hidden for now
          <Link
            href="/plan-yatra"
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white px-7 py-3 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:scale-[0.99] transition-all"
          >
            <CalendarRange className="h-4 w-4 text-[var(--accent)]" />
            <span>{t.hero.ctaPlan}</span>
          </Link>
          */}
        </div>
      </div>
    </section>
  );
}
