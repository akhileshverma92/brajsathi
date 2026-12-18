import Link from "next/link";
import { Compass } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onReset?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onReset,
}: EmptyStateProps) {
  return (
    <div className="rounded-[24px] border border-[var(--border)] bg-white px-6 py-12 text-center shadow-[var(--shadow-card)]">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
        <Compass className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{description}</p>
      <div className="mt-6 flex items-center justify-center gap-3">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        )}
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
