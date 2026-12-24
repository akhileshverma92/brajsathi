import {
  CardGridSkeleton,
  LoadingSkeleton,
} from "@/components/shared/LoadingSkeleton";

export default function TravelGuideLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading travel guides"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="space-y-2">
        <LoadingSkeleton className="h-9 w-64 rounded-full" />
        <LoadingSkeleton className="h-4 w-80 max-w-full rounded-full" />
      </div>
      <LoadingSkeleton className="h-24 w-full rounded-2xl" />
      <CardGridSkeleton count={6} />
    </div>
  );
}
