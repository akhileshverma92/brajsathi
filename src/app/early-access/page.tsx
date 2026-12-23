"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareText,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "What is Braj Saarthi?",
    a: "Braj Saarthi is a calm, verified pilgrimage guide for first-time visitors and families travelling to Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
  },
  {
    q: "Is 2 days enough for Vrindavan and Mathura?",
    a: "Yes — 2 days is enough to cover Mathura (Shri Krishna Janmabhoomi and Vishram Ghat) on Day 1 and key Vrindavan temples (Banke Bihari, Prem Mandir, ISKCON, and Nidhivan) on Day 2. Add a 3rd day if you also plan to visit Barsana or do Govardhan Parikrama.",
  },
  {
    q: "Which is better to visit first: Mathura or Vrindavan?",
    a: "Most pilgrims arrive at Mathura Junction railway station first, visit Shri Krishna Janmabhoomi and Vishram Ghat in Mathura, and then continue 12–15 km to Vrindavan for afternoon and evening darshan at Banke Bihari, ISKCON, and Prem Mandir.",
  },
  {
    q: "Are mobile phones and cameras allowed inside Vrindavan temples?",
    a: "Rules vary by shrine. Major temples such as Banke Bihari and Shri Krishna Janmabhoomi restrict phones and cameras inside the sanctum, while Prem Mandir allows outdoor photography. Braj Saarthi lists verified temple rules and cloakroom notes on each temple page.",
  },
  {
    q: "When is Vrindavan less crowded, and what should I wear?",
    a: "Weekdays (Tuesday to Thursday) outside major festivals like Holi, Janmashtami, and Radhashtami are noticeably calmer, with October to March offering the most comfortable weather. Modest, comfortable clothing is recommended across all Braj temples.",
  },
  {
    q: "Where can families stay and eat in Vrindavan?",
    a: "Braj Saarthi includes curated dharamshalas, ashrams, family hotels, pure vegetarian sattvic restaurants, prasad shops, and parking points near Parikrama Marg and major ghats.",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function EarlyAccessPage() {
  const { isAdmin } = useAppContext();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setError("Please enter both your name and email address.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const resp = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(
          data.error || "Could not join the waitlist right now. Please try again."
        );
      }
      setSubmitted(true);
      setName("");
      setEmail("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not join the waitlist right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[var(--background)] text-[var(--foreground)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(FAQ_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      {/* Top Bar */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-5 pb-2 sm:px-6">
        <div className="flex items-center gap-2">
          <img
            src="/images/logo.png"
            alt="Braj Saarthi"
            className="h-8 w-8 rounded-xl object-cover shadow-xs"
          />
          <span className="text-sm font-semibold tracking-tight">
            Braj Saarthi
          </span>
        </div>


      </header>

      {/* Hero: Centered Waitlist First View */}
      <section className="relative overflow-hidden px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
        {/* Soft atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-16 mx-auto h-72 max-w-3xl rounded-full bg-gradient-to-b from-[#fde6d2]/65 via-[#fff4ea]/50 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl text-center">
          {/* App Emblem */}
          <img
            src="/images/logo.png"
            alt="Braj Saarthi"
            className="mx-auto mb-5 h-16 w-16 rounded-2xl object-cover shadow-md"
          />

          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Coming Soon · Early Access
          </p>

          <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl">
            Get early access
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            Explore Braj with confidence. Be among the first to know when Braj
            Saarthi launches for Vrindavan, Mathura, Barsana, Govardhan &amp;
            Nandgaon.
          </p>

          {/* Compact First-View Waitlist Form */}
          <div className="mx-auto mt-6 max-w-xl">
            {submitted ? (
              <div className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900 shadow-xs">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  Radhe Radhe! You&apos;re on the Early Access list. We&apos;ll
                  email you at launch.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-[var(--border)] bg-white p-2.5 shadow-[var(--shadow-card)] sm:rounded-full sm:p-2"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    id="waitlist-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    aria-label="Your Name"
                    className="w-full rounded-2xl bg-[var(--background)] px-4 py-3 text-base sm:w-44 sm:rounded-full sm:bg-transparent sm:py-2.5 sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none"
                  />
                  <div className="hidden h-5 w-px bg-[var(--border)] sm:block" />
                  <input
                    id="waitlist-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    aria-label="Email Address"
                    className="w-full flex-1 rounded-2xl bg-[var(--background)] px-4 py-3 text-base sm:rounded-full sm:bg-transparent sm:py-2.5 sm:text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-2xl sm:rounded-full bg-[var(--foreground)] px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:opacity-90 active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {submitting ? "Joining..." : "Join Early Access"}
                  </button>
                </div>
              </form>
            )}

            {error && (
              <p className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Sleek Centered App Preview Mockup */}
        <div className="relative mx-auto mt-10 max-w-md">
          <div className="relative rounded-[32px] border-[6px] border-[#1f1b18] bg-[var(--background)] p-4 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#1f1b18]/20" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Vrindavan · Temple Guide
                  </p>
                  <p className="font-serif text-lg font-bold text-[var(--foreground)]">
                    Prem Mandir
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Verified
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-[var(--border)] bg-white p-2.5">
                  <p className="text-[10px] text-[var(--muted)]">Morning Darshan</p>
                  <p className="text-xs font-semibold text-[var(--foreground)]">
                    8:30 AM – 12:00 PM
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-white p-2.5">
                  <p className="text-[10px] text-[var(--muted)]">Evening Darshan</p>
                  <p className="text-xs font-semibold text-[var(--foreground)]">
                    4:30 PM – 8:30 PM
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-white p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[var(--foreground)]">
                      Raman Reiti, Vrindavan
                    </p>
                    <p className="text-[10px] text-[var(--muted)]">
                      OpenStreetMap &amp; Nearby Temples
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 text-[10px] font-semibold text-white">
                  Map
                </span>
              </div>
            </div>
          </div>
          {/* Soft bottom fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--background)] to-transparent"
          />
        </div>
      </section>

      {/* About & Features (Below the fold) */}
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            About Braj Saarthi
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--muted)]">
            Planning your first trip to Braj? Braj Saarthi makes it easier to
            explore Vrindavan, Mathura, Barsana, Govardhan and Nandgaon — with
            temple timings, nearby places, travel information and helpful tips in
            one place.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Clock className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              Temple Timings
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Find darshan timings and aarti details.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              Maps &amp; Directions
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Find temples and nearby places with easy directions.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <MessageSquareText className="h-4.5 w-4.5" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-[var(--foreground)]">
              Real User Reviews
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Read real visitor updates and vote on helpful temple info.
            </p>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="text-center mb-6">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            Frequently asked questions
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[var(--muted)]">
            Everything you need to know before Braj Saarthi launches.
          </p>
        </div>

        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3.5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--foreground)]">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white transition-colors",
                      isOpen ? "bg-[var(--foreground)]" : "bg-[var(--foreground)]/80"
                    )}
                  >
                    {isOpen ? (
                      <X className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2.5 pr-8 text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto mt-6 max-w-5xl border-t border-[var(--border)] px-4 py-6 text-center text-xs text-[var(--muted)] sm:px-6">
        <p>© 2026 Braj Saarthi · Your Guide to Braj Bhoomi</p>
      </footer>
    </div>
  );
}
