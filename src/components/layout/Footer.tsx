"use client";

import Link from "next/link";
import { Globe } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { useIsClient } from "@/lib/use-is-client";

export function Footer() {
  const app = useAppContext();
  const isClient = useIsClient();
  const language = isClient ? app.language : "en";
  const { setLanguage } = app;
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-white pb-20 md:pb-10 no-print">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center" aria-label="TeerthWise">
              <img
                src="/images/teerthwise-logo-dark.png"
                alt="TeerthWise"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              City-based pilgrimage guide for temples, darshan timings, verified
              hotels, pure veg food, parking, and travel planning.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Discover
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--muted)]">
              <li>
                <Link href="/explore" className="hover:text-[var(--foreground)] transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link href="/temples" className="hover:text-[var(--foreground)] transition-colors">
                  Temple Directory
                </Link>
              </li>
              {/* Hidden for now
              <li>
                <Link href="/plan-yatra" className="hover:text-[var(--foreground)] transition-colors">
                  Smart Yatra Planner
                </Link>
              </li>
              */}
              <li>
                <Link href="/braj-verified" className="hover:text-[var(--foreground)] transition-colors">
                  Braj Verified
                </Link>
              </li>
              <li>
                <Link href="/travel-guide" className="hover:text-[var(--foreground)] transition-colors">
                  Travel Guides
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              Information
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[var(--muted)]">
              <li>
                <Link href="/info#about" className="hover:text-[var(--foreground)] transition-colors">
                  About Braj Saarthi
                </Link>
              </li>
              <li>
                <Link href="/info#disclaimer" className="hover:text-[var(--foreground)] transition-colors">
                  Travel Notice
                </Link>
              </li>
              <li>
                <Link href="/info#contact" className="hover:text-[var(--foreground)] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/info#privacy" className="hover:text-[var(--foreground)] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/info#terms" className="hover:text-[var(--foreground)] transition-colors">
                  Terms &amp; Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
            <p>© 2026 TeerthWise. City-based temple &amp; pilgrimage guide.</p>
            <span className="hidden sm:inline text-[var(--border)]">•</span>
            <p>Mathura (Braj) &amp; more sacred cities</p>
          </div>

          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            aria-label="Switch language"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>{language === "en" ? "English (EN)" : "हिन्दी (HI)"}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
