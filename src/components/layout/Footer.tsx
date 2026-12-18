import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-white pb-20 md:pb-10 no-print">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                <Compass className="h-4 w-4" />
              </span>
              <span className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                Braj Saarthi
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              Your personal guide to Vrindavan, Mathura, Barsana, Govardhan, and
              Nandgaon. Calm, clear pilgrimage planning for first-time visitors and families.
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
                <Link href="/local-guide" className="hover:text-[var(--foreground)] transition-colors">
                  Local Guide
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

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center">
          <p>© 2026 Braj Saarthi. Always confirm live temple timings locally.</p>
          <p>Vrindavan • Mathura • Barsana • Govardhan • Nandgaon</p>
        </div>
      </div>
    </footer>
  );
}
