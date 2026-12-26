import { ChevronDown } from "lucide-react";

interface LoadMorePaginationProps {
  visibleCount: number;
  totalCount: number;
  step?: number;
  itemLabel?: string;
  onLoadMore: () => void;
}

/**
 * Clean bottom pagination control showing 9 items initially,
 * with a tactile Load More pill button revealing the next batch.
 */
export function LoadMorePagination({
  visibleCount,
  totalCount,
  step = 9,
  itemLabel = "items",
  onLoadMore,
}: LoadMorePaginationProps) {
  if (totalCount <= step && visibleCount >= totalCount) return null;

  const shown = Math.min(visibleCount, totalCount);
  const remaining = Math.max(0, totalCount - shown);

  return (
    <div className="mt-8 flex flex-col items-center justify-center gap-2.5">
      <p className="text-xs font-medium text-[var(--muted)]">
        Showing <strong className="text-[#111111]">{shown}</strong> of{" "}
        <strong className="text-[#111111]">{totalCount}</strong> {itemLabel}
      </p>

      {remaining > 0 && (
        <button
          type="button"
          onClick={onLoadMore}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs sm:text-sm font-semibold text-white shadow-sm ios-press hover:bg-[#262626] cursor-pointer"
        >
          <span>Load More ({Math.min(step, remaining)})</span>
          <ChevronDown className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
