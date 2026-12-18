import { cn } from "@/lib/utils";

export function LoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-[var(--surface-muted)]",
        className
      )}
    />
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-4"
        >
          <LoadingSkeleton className="mb-4 h-44 w-full" />
          <LoadingSkeleton className="mb-2 h-5 w-2/3" />
          <LoadingSkeleton className="mb-4 h-4 w-1/2" />
          <LoadingSkeleton className="h-9 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}
