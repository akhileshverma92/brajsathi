"use client";

import { useState } from "react";
import Link from "next/link";
import { Globe } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { SuggestTempleModal } from "@/components/shared/SuggestTempleModal";
import { SuggestDestinationModal } from "@/components/shared/SuggestDestinationModal";
import { ClaimPlaceModal } from "@/components/shared/ClaimPlaceModal";
import { useIsClient } from "@/lib/use-is-client";

export function Footer() {
  const app = useAppContext();
  const isClient = useIsClient();
  const language = isClient ? app.language : "en";
  const { setLanguage } = app;
  const [suggestTempleOpen, setSuggestTempleOpen] = useState(false);
  const [suggestDestOpen, setSuggestDestOpen] = useState(false);
  const [claimPlaceOpen, setClaimPlaceOpen] = useState(false);
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-white pb-28 md:pb-10 no-print">
      <div className="mx-auto max-w-7xl px-5 py-9 sm:py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand + Quick Contribute Pills */}
          <div className="md:col-span-5 space-y-4">
            <div>
              <Link href="/" className="inline-flex items-center" aria-label="TeerthWise">
                <img
                  src="/images/teerthwise-logo-dark.png"
                  alt="TeerthWise"
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </Link>
              <p className="mt-2.5 max-w-sm text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                City-based pilgrimage guide for temples, darshan timings, verified
                stays, pure veg food &amp; travel planning.
              </p>
            </div>

            {/* Compact Contribute Action Pills */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Contribute
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSuggestTempleOpen(true)}
                  className="inline-flex h-9 items-center rounded-full bg-[#111111] px-3.5 text-xs font-semibold text-white hover:bg-[#262626] active:scale-95 transition-all cursor-pointer"
                >
                  + Suggest Temple
                </button>
                <button
                  type="button"
                  onClick={() => setSuggestDestOpen(true)}
                  className="inline-flex h-9 items-center rounded-full border border-[var(--border)] bg-[#fafaf9] px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                >
                  + Destination
                </button>
                <button
                  type="button"
                  onClick={() => setClaimPlaceOpen(true)}
                  className="inline-flex h-9 items-center rounded-full border border-[var(--border)] bg-[#fafaf9] px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                >
                  List Property
                </button>
              </div>
            </div>
          </div>

          {/* 2-Column Compact Link Grid on Mobile */}
          <div className="grid grid-cols-2 gap-6 sm:gap-8 md:col-span-7 md:grid-cols-2 md:justify-self-end md:gap-16">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
                Discover
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-[var(--muted)]">
                <li>
                  <Link href="/explore" className="hover:text-[#111111] transition-colors">
                    Explore
                  </Link>
                </li>
                <li>
                  <Link href="/temples" className="hover:text-[#111111] transition-colors">
                    Temples
                  </Link>
                </li>
                <li>
                  <Link href="/braj-verified" className="hover:text-[#111111] transition-colors">
                    Verified Places
                  </Link>
                </li>
                <li>
                  <Link href="/travel-guide" className="hover:text-[#111111] transition-colors">
                    Travel Guides
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
                Information
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs sm:text-sm text-[var(--muted)]">
                <li>
                  <Link href="/info#about" className="hover:text-[#111111] transition-colors">
                    About TeerthWise
                  </Link>
                </li>
                <li>
                  <Link href="/info#disclaimer" className="hover:text-[#111111] transition-colors">
                    Travel Notice
                  </Link>
                </li>
                <li>
                  <Link href="/info#contact" className="hover:text-[#111111] transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/info#privacy" className="hover:text-[#111111] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/info#terms" className="hover:text-[#111111] transition-colors">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Language Row */}
        <div className="mt-8 flex flex-col-reverse items-start justify-between gap-4 border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)] sm:mt-10 sm:flex-row sm:items-center">
          <p>© 2026 TeerthWise · Know before you go.</p>

          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            aria-label="Switch language"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#fafaf9] px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>{language === "en" ? "English (EN)" : "हिन्दी (HI)"}</span>
          </button>
        </div>
      </div>

      <SuggestTempleModal
        open={suggestTempleOpen}
        onClose={() => setSuggestTempleOpen(false)}
      />
      <SuggestDestinationModal
        open={suggestDestOpen}
        onClose={() => setSuggestDestOpen(false)}
      />
      <ClaimPlaceModal
        open={claimPlaceOpen}
        onClose={() => setClaimPlaceOpen(false)}
      />
    </footer>
  );
}
