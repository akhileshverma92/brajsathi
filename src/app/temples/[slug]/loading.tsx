import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function TempleDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading temple details"
      className="mx-auto max-w-5xl pb-24 sm:px-6 sm:pt-6 lg:px-8"
    >
      <LoadingSkeleton className="h-64 sm:h-80 w-full sm:rounded-3xl" />
      <div className="-mt-6 sm:mt-6 relative z-10 rounded-t-[28px] sm:rounded-[28px] bg-white border border-[var(--border)] p-5 sm:p-8 space-y-6">
        <div className="space-y-2">
          <LoadingSkeleton className="h-8 w-64 max-w-full rounded-full" />
          <LoadingSkeleton className="h-4 w-36 rounded-full" />
        </div>
        <LoadingSkeleton className="h-12 w-full rounded-full" />
        <div className="flex gap-2">
          <LoadingSkeleton className="h-10 w-40 rounded-full" />
          <LoadingSkeleton className="h-10 w-24 rounded-full" />
        </div>
        <LoadingSkeleton className="h-56 w-full rounded-3xl" />
        <LoadingSkeleton className="h-32 w-full rounded-3xl" />
      </div>
    </div>
  );
}
