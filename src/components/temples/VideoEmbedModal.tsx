"use client";

import { useEffect } from "react";
import { User, X } from "lucide-react";
import { TempleGalleryVideo } from "@/types";
import { InstagramEmbed } from "@/components/temples/InstagramEmbed";
import { YouTubeEmbed } from "@/components/temples/YouTubeEmbed";

interface VideoEmbedModalProps {
  video: TempleGalleryVideo | null;
  onClose: () => void;
}

export function VideoEmbedModal({ video, onClose }: VideoEmbedModalProps) {
  useEffect(() => {
    if (!video) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <button
        type="button"
        aria-label="Close video player"
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-[var(--background)] p-4 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 pb-3">
          <div className="min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[var(--foreground)]">
              {video.title}
            </h2>
            {video.creatorCredit && (
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--muted)]">
                <User className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Credit: {video.creatorCredit}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {video.platform === "instagram" ? (
          <InstagramEmbed
            embedId={video.embedId}
            kind={video.kind}
            title={video.title}
            originalUrl={video.url}
          />
        ) : (
          <YouTubeEmbed
            embedId={video.embedId}
            title={video.title}
            originalUrl={video.url}
            aspectRatio={video.aspectRatio}
          />
        )}

        {video.caption && (
          <p className="mt-3 rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-xs sm:text-sm text-[var(--foreground)]/90">
            {video.caption}
          </p>
        )}
      </div>
    </div>
  );
}
