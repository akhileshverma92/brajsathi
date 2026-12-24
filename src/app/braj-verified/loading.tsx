import {
  CardGridSkeleton,
  LoadingSkeleton,
} from "@/components/shared/LoadingSkeleton";

export default function VerifiedPlacesLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading verified places"
      className="mx-auto max-w-7xl px-4 pt-4 pb-24 sm:px-6 sm:pt-8 lg:px-8 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <LoadingSkeleton className="h-8 w-48 rounded-full" />
        <LoadingSkeleton className="h-8 w-24 rounded-full" />
      </div>
      <div className="flex gap-2">
        <LoadingSkeleton className="h-10 flex-1 rounded-full" />
        <LoadingSkeleton className="h-10 w-28 rounded-full" />
      </div>
      <div className="flex gap-1.5 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <LoadingSkeleton key={i} className="h-8 w-24 shrink-0 rounded-full" />
        ))}
      </div>
      <CardGridSkeleton count={6} />
    </div>
  );
}
