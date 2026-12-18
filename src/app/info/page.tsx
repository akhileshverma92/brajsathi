import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Info, Mail, ShieldCheck, FileText, AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "About, Contact & Travel Disclaimer",
  description:
    "About Braj Saarthi, contact details, privacy policy, terms of use, and important illustrative-data disclaimer.",
};

export default function InfoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Information & Policies" }]} />

      <h1 className="font-serif text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
        About Braj Saarthi &amp; Important Information
      </h1>
      <p className="mt-3 text-base text-[var(--muted)]">
        Your Personal Guide to Braj — designed to help first-time visitors navigate
        Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon with clarity.
      </p>

      <div className="mt-8 space-y-6">
        <section id="about" className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <Info className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
              About Braj Saarthi
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Braj Saarthi is a mobile-first pilgrimage travel companion built for
            families, solo travellers, and senior citizens visiting Braj Bhoomi for
            the first time. It brings together destination overviews, sample temple
            timings, local essentials, and a deterministic Yatra Planner in one calm,
            easy-to-read interface.
          </p>
        </section>

        <section id="disclaimer" className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6">
          <div className="flex items-center gap-2.5 text-amber-800">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-amber-950">
              Disclaimer &amp; Illustrative Data Notice
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-amber-900">
            This version of Braj Saarthi is an MVP powered by static sample datasets.
            All temple darshan timings, aarti windows, price ranges, ratings, and
            contact details are illustrative placeholders. Temple schedules in Braj
            shift seasonally and during festivals such as Holi, Janmashtami, and
            Ekadashi—always confirm live timings locally before visiting.
          </p>
        </section>

        <section id="contact" className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <Mail className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
              Contact
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            For feedback, corrections, or suggestions on Braj Saarthi, reach out via
            our sample contact placeholder: <strong>hello@brajsaarthi.example</strong>.
            No bookings or payments are processed through this platform.
          </p>
        </section>

        <section id="privacy" className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
              Privacy Policy
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Braj Saarthi does not require user accounts, logins, or personal data
            submission. Your saved places, language preference, and custom
            itineraries are stored locally in your browser&apos;s{" "}
            <code>localStorage</code> and never leave your device.
          </p>
        </section>

        <section id="terms" className="rounded-2xl border border-[var(--border)] bg-white p-6">
          <div className="flex items-center gap-2.5 text-[var(--primary)]">
            <FileText className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-[var(--foreground)]">
              Terms of Use
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Information provided on Braj Saarthi is for general trip-planning
            guidance only. Travellers are advised to exercise normal street safety,
            verify local transport fares before boarding, and follow official temple
            trust guidelines on-site.
          </p>
        </section>
      </div>
    </div>
  );
}
