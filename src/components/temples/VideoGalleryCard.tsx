"use client";

import { Film, Play, User, Video } from "lucide-react";
import { TempleGalleryVideo } from "@/types";
import { getYouTubeThumbnailUrl } from "@/lib/video-embeds";
import { cn } from "@/lib/utils";

interface VideoGalleryCardProps {
  video: TempleGalleryVideo;
  onSelect: (video: TempleGalleryVideo) => void;
}

export function VideoGalleryCard({ video, onSelect }: VideoGalleryCardProps) {
  const thumb =
    video.thumbnailUrl ||
    (video.platform === "youtube" ? getYouTubeThumbnailUrl(video.embedId) : null);

  const isVertical = video.aspectRatio === "9:16";

  return (
    <button
      type="button"
      onClick={() => onSelect(video)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-white text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
    >
      <div
        className={cn(
          "relative w-full overflow-hidden bg-[var(--surface-muted)]",
          isVertical ? "aspect-[9/16]" : "aspect-video"
        )}
      >
        {thumb ? (
          <img
            src={thumb}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#fde6d2] via-[#fff5eb] to-[#f8d7b8] p-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Film className="h-6 w-6" />
            </span>
            <span className="text-xs font-semibold text-[var(--foreground)] line-clamp-2">
              {video.title}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/20" />

        {/* Platform Badge */}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          {video.platform === "youtube" ? (
            <Video className="h-3.5 w-3.5 text-red-400" />
          ) : (
            <Film className="h-3.5 w-3.5 text-[#ffd2a6]" />
          )}
          <span>
            {video.platform === "youtube"
              ? video.kind === "short"
                ? "YouTube Short"
                : "YouTube"
              : video.kind === "post"
                ? "Instagram"
                : "Instagram Reel"}
          </span>
        </span>

        {/* Center Play Overlay */}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[var(--accent)] shadow-lg transition-transform group-hover:scale-110">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-1.5 p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold text-[var(--foreground)]">
          {video.title}
        </h3>
        {video.creatorCredit && (
          <p className="inline-flex items-center gap-1 text-xs text-[var(--muted)]">
            <User className="h-3 w-3 shrink-0 text-[var(--accent)]" />
            <span className="truncate">{video.creatorCredit}</span>
          </p>
        )}
      </div>
    </button>
  );
}
