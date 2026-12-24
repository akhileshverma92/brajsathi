import {
  CardGridSkeleton,
  LoadingSkeleton,
} from "@/components/shared/LoadingSkeleton";

export default function TemplesLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading temples"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <LoadingSkeleton className="mb-6 h-4 w-32 rounded-full" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="hidden lg:block space-y-4">
          <LoadingSkeleton className="h-72 w-full rounded-3xl" />
        </div>
        <div className="lg:col-span-3 space-y-4">
          <LoadingSkeleton className="h-12 w-full rounded-full" />
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => (
              <LoadingSkeleton key={i} className="h-8 w-24 shrink-0 rounded-full" />
            ))}
          </div>
          <CardGridSkeleton count={4} />
        </div>
      </div>
    </div>
  );
}
