"use client";

import { useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/video-embeds";
import { cn } from "@/lib/utils";

interface YouTubeEmbedProps {
  embedId: string;
  title: string;
  originalUrl: string;
  aspectRatio?: "9:16" | "16:9";
}

export function YouTubeEmbed({
  embedId,
  title,
  originalUrl,
  aspectRatio = "16:9",
}: YouTubeEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = getYouTubeEmbedUrl(embedId);

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl bg-black",
          aspectRatio === "9:16"
            ? "mx-auto max-w-[360px] aspect-[9/16]"
            : "aspect-video"
        )}
      >
        {!loaded && !failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/80">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-xs">Loading YouTube player...</span>
          </div>
        )}

        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
            <p className="text-sm font-medium">
              Unable to load embedded YouTube video.
            </p>
            <a
              href={originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
            >
              <span>Watch on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className="h-full w-full border-0"
          />
        )}
      </div>

      <div className="flex justify-end">
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
        >
          <span>Watch on YouTube</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
