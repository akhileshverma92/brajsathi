"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
        <AlertCircle className="h-7 w-7" />
      </div>
      <h1 className="mt-6 font-serif text-3xl font-bold text-[var(--foreground)]">
        Something went wrong
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        We encountered an unexpected issue loading this page. Please try again.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] cursor-pointer"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--foreground)]"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
