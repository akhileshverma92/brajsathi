"use client";

import { useMemo, useState } from "react";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";

export interface HeroGalleryMediaItem {
  url: string;
  type?: "image" | "video";
  caption?: string;
}

interface HeroMediaGalleryProps {
  coverImage: string;
  gallery?: HeroGalleryMediaItem[];
  alt: string;
  heightClass?: string;
  className?: string;
  topOverlay?: React.ReactNode;
  badge?: React.ReactNode;
}

/**
 * Reusable Hero cover with an interactive bottom thumbnail strip.
 * When 2+ images exist, tapping any small thumbnail smoothly replaces
 * the main background image.
 */
export function HeroMediaGallery({
  coverImage,
  gallery,
  alt,
  heightClass = "h-60 sm:h-84 lg:h-[400px]",
  className,
  topOverlay,
  badge,
}: HeroMediaGalleryProps) {
  const images = useMemo(() => {
    const seen = new Set<string>();
    const list: { url: string; caption?: string }[] = [];

    const push = (url?: string, caption?: string) => {
      const clean = (url || "").trim();
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ url: clean, caption });
    };

    push(coverImage, alt);
    if (Array.isArray(gallery)) {
      for (const item of gallery) {
        if (!item?.url) continue;
        if (item.type === "video") continue;
        push(item.url, item.caption || alt);
      }
    }
    return list;
  }, [coverImage, gallery, alt]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const hasMultiple = images.length > 1;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-[var(--surface-muted)] sm:rounded-[30px] shadow-[var(--shadow-card)]",
        heightClass,
        className
      )}
    >
      {/* Main Background Images (smooth crossfade) */}
      {images.map((img, idx) => {
        const active = idx === safeIndex;
        return (
          <div
            key={img.url}
            className={cn(
              "absolute inset-0 transition-opacity duration-300 ease-out",
              active ? "opacity-100 z-0" : "opacity-0 z-0 pointer-events-none"
            )}
          >
            <SafeImage src={img.url} alt={img.caption || alt} />
          </div>
        );
      })}

      {/* Contrast Scrim */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-10",
          hasMultiple
            ? "bg-gradient-to-t from-black/60 via-black/10 to-black/25"
            : "bg-gradient-to-t from-black/45 via-black/10 to-black/25"
        )}
      />

      {/* Top Overlay Controls (Back, Share, Save) */}
      {topOverlay && (
        <div className="absolute left-4 right-4 top-4 z-20 flex items-center justify-between">
          {topOverlay}
        </div>
      )}

      {/* Optional Badge (clears above thumbnail strip when multiple images exist) */}
      {badge && (
        <div
          className={cn(
            "absolute left-4 z-20",
            hasMultiple ? "bottom-24 sm:bottom-20" : "bottom-9 sm:bottom-4"
          )}
        >
          {badge}
        </div>
      )}

      {/* Interactive Bottom Thumbnail Strip (shown only when 2+ images exist) */}
      {hasMultiple && (
        <div
          role="tablist"
          aria-label={`${alt} photos`}
          className="absolute inset-x-3 bottom-8 sm:bottom-3.5 z-20 flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar sm:inset-x-4"
        >
          {images.map((img, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View photo ${idx + 1} of ${images.length}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative h-12 w-18 sm:h-13 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 cursor-pointer ios-press",
                  active
                    ? "border-white shadow-lg scale-[1.03] opacity-100"
                    : "border-white/55 opacity-80 hover:opacity-100 hover:border-white/85"
                )}
              >
                <SafeImage src={img.url} alt={img.caption || `${alt} ${idx + 1}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
