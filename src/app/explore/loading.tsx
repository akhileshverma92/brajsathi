import {
  CardGridSkeleton,
  LoadingSkeleton,
} from "@/components/shared/LoadingSkeleton";

export default function ExploreLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading explore"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <LoadingSkeleton className="h-9 w-64 rounded-full" />
          <LoadingSkeleton className="h-4 w-80 max-w-full rounded-full" />
        </div>
        <LoadingSkeleton className="h-10 w-44 rounded-full" />
      </div>
      <LoadingSkeleton className="h-12 w-full rounded-full" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <LoadingSkeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <CardGridSkeleton count={6} />
    </div>
  );
}
