import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="mt-6 font-serif text-3xl font-bold text-[var(--foreground)]">
        Page Not Found
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        The temple, destination, or guide you are looking for could not be found. Let&apos;s
        get you back on the Braj path.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors"
        >
          Back to Home
        </Link>
        <Link
          href="/explore"
          className="rounded-full border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors"
        >
          Explore Braj
        </Link>
      </div>
    </div>
  );
}
