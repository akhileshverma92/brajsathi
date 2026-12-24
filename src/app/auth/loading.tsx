import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

export default function AuthLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading profile"
      className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-5"
    >
      <LoadingSkeleton className="h-44 w-full rounded-3xl" />
      <LoadingSkeleton className="h-28 w-full rounded-3xl" />
      <LoadingSkeleton className="h-40 w-full rounded-3xl" />
    </div>
  );
}
