"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { TempleGalleryVideo, TempleMediaItem } from "@/types";
import { EmptyState } from "@/components/shared/EmptyState";
import { VideoGalleryCard } from "@/components/temples/VideoGalleryCard";
import { VideoEmbedModal } from "@/components/temples/VideoEmbedModal";

interface TempleGalleryProps {
  templeName: string;
  photos: TempleMediaItem[];
  videos: TempleGalleryVideo[];
  videosLoading?: boolean;
}

export function TempleGallery({
  templeName,
  photos,
  videos,
  videosLoading = false,
}: TempleGalleryProps) {
  const [selectedVideo, setSelectedVideo] = useState<TempleGalleryVideo | null>(
    null
  );
  const [lightboxPhoto, setLightboxPhoto] = useState<TempleMediaItem | null>(
    null
  );

  const verticalVideos = videos.filter((v) => v.aspectRatio === "9:16");
  const landscapeVideos = videos.filter((v) => v.aspectRatio !== "9:16");
  const hasAnything = photos.length > 0 || videos.length > 0;

  return (
    <div className="space-y-7">
      {/* Videos Section (Instagram Reels & YouTube) */}
      {(videos.length > 0 || videosLoading) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
              Darshan Reels &amp; Videos
            </h2>
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {videos.length} {videos.length === 1 ? "video" : "videos"}
            </span>
          </div>

          {videosLoading ? (
            <p className="text-xs text-[var(--muted)]">Loading videos...</p>
          ) : (
            <div className="space-y-5">
              {verticalVideos.length > 0 && (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
                  {verticalVideos.map((video) => (
                    <VideoGalleryCard
                      key={video.id}
                      video={video}
                      onSelect={setSelectedVideo}
                    />
                  ))}
                </div>
              )}

              {landscapeVideos.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {landscapeVideos.map((video) => (
                    <VideoGalleryCard
                      key={video.id}
                      video={video}
                      onSelect={setSelectedVideo}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Photos Section */}
      {photos.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
              Temple Photos
            </h2>
            <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((item, idx) => (
              <div
                key={`${item.url}-${idx}`}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-xs"
              >
                {item.type === "video" ? (
                  <div className="aspect-video w-full bg-black">
                    <video
                      src={item.url}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(item)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)] cursor-pointer"
                  >
                    <img
                      src={item.url}
                      alt={item.caption || `${templeName} photo ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                )}
                {item.caption && (
                  <p className="px-3.5 py-2.5 text-xs font-medium text-[var(--foreground)]">
                    {item.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {!hasAnything && !videosLoading && (
        <EmptyState
          title="No gallery photos or videos yet"
          description="Photos and videos added for this temple will appear here."
        />
      )}

      {/* Video Embed Modal */}
      <VideoEmbedModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption || templeName}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close photo"
            onClick={() => setLightboxPhoto(null)}
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
          />
          <div className="relative z-10 max-w-4xl w-full overflow-hidden rounded-3xl bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[var(--foreground)] shadow-md hover:bg-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.caption || templeName}
              className="max-h-[80vh] w-full object-contain bg-black"
            />
            {lightboxPhoto.caption && (
              <p className="px-5 py-3 text-sm font-medium text-[var(--foreground)]">
                {lightboxPhoto.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
