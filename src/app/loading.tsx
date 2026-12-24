import {
  CardGridSkeleton,
  LoadingSkeleton,
} from "@/components/shared/LoadingSkeleton";

export default function RootLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="space-y-2">
        <LoadingSkeleton className="h-8 w-52 rounded-full" />
        <LoadingSkeleton className="h-4 w-72 max-w-full rounded-full" />
      </div>
      <LoadingSkeleton className="h-44 w-full rounded-3xl" />
      <CardGridSkeleton count={3} />
    </div>
  );
}
