import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function VerifiedDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading listing details"
      className="mx-auto max-w-4xl pb-24 sm:px-6 sm:pt-6"
    >
      <LoadingSkeleton className="h-60 sm:h-80 w-full sm:rounded-[28px]" />
      <div className="-mt-6 sm:mt-5 relative z-10 rounded-t-[28px] sm:rounded-[28px] bg-white border border-[var(--border)] p-5 sm:p-8 space-y-5">
        <LoadingSkeleton className="h-6 w-28 rounded-full" />
        <LoadingSkeleton className="h-8 w-64 max-w-full rounded-full" />
        <LoadingSkeleton className="h-14 w-full rounded-2xl" />
        <LoadingSkeleton className="h-11 w-full rounded-full" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <LoadingSkeleton className="h-20 w-full rounded-2xl" />
          <LoadingSkeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
