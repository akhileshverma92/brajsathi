"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { getInstagramEmbedUrl } from "@/lib/video-embeds";

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process?: () => void;
      };
    };
  }
}

interface InstagramEmbedProps {
  embedId: string;
  kind?: "reel" | "post" | "short" | "video";
  title: string;
  originalUrl: string;
}

export function InstagramEmbed({
  embedId,
  kind = "reel",
  title,
  originalUrl,
}: InstagramEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const igKind = kind === "post" ? "post" : "reel";
  const src = getInstagramEmbedUrl(embedId, igKind);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const scriptId = "instagram-embed-script";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

    if (existing) {
      window.instgrm?.Embeds?.process?.();
      return;
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = () => {
      window.instgrm?.Embeds?.process?.();
    };
    document.body.appendChild(script);
  }, [embedId, igKind]);

  return (
    <div className="space-y-3">
      <div className="relative mx-auto w-full max-w-[380px] aspect-[9/16] overflow-hidden rounded-2xl border border-[var(--border)] bg-white">
        {!loaded && !failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--background)] text-[var(--muted)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
            <span className="text-xs">Loading Instagram embed...</span>
          </div>
        )}

        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--background)] p-5 text-center">
            <p className="text-sm font-medium text-[var(--foreground)]">
              This Instagram video could not be embedded.
            </p>
            <a
              href={originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
            >
              <span>Watch on Instagram</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            allowFullScreen
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className="h-full w-full border-0 bg-white"
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span>If the embed is restricted by Instagram, open it directly:</span>
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 font-semibold text-[var(--accent)] hover:bg-[var(--surface-muted)]"
        >
          <span>Watch on Instagram</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
