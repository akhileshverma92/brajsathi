import { VideoAspectRatio, VideoPlatform } from "@/types";

export interface ParsedVideoUrl {
  platform: VideoPlatform;
  kind: "reel" | "post" | "short" | "video";
  embedId: string;
  aspectRatio: VideoAspectRatio;
  normalizedUrl: string;
}

const VALID_ID_RE = /^[A-Za-z0-9_-]{3,80}$/;

/**
 * Validates and parses public Instagram (Reel/Post) and YouTube (watch/shorts/youtu.be) URLs.
 * Returns null if the URL is malformed or from an unsupported platform/path.
 */
export function parseVideoUrl(rawUrl: string): ParsedVideoUrl | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  const segments = parsed.pathname.split("/").filter(Boolean);

  // Instagram: /reel/REEL_ID/ or /p/POST_ID/
  if (host === "instagram.com" || host === "m.instagram.com") {
    const kindSeg = segments[0]?.toLowerCase();
    const idSeg = segments[1];
    if ((kindSeg === "reel" || kindSeg === "p") && idSeg && VALID_ID_RE.test(idSeg)) {
      const kind = kindSeg === "reel" ? "reel" : "post";
      return {
        platform: "instagram",
        kind,
        embedId: idSeg,
        aspectRatio: "9:16",
        normalizedUrl: `https://www.instagram.com/${kind}/${idSeg}/`,
      };
    }
    return null;
  }

  // YouTube short link: youtu.be/VIDEO_ID
  if (host === "youtu.be") {
    const idSeg = segments[0];
    if (idSeg && VALID_ID_RE.test(idSeg)) {
      return {
        platform: "youtube",
        kind: "video",
        embedId: idSeg,
        aspectRatio: "16:9",
        normalizedUrl: `https://www.youtube.com/watch?v=${idSeg}`,
      };
    }
    return null;
  }

  // YouTube standard & Shorts: youtube.com/watch?v=ID or youtube.com/shorts/ID
  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    if (segments[0]?.toLowerCase() === "shorts" && segments[1] && VALID_ID_RE.test(segments[1])) {
      return {
        platform: "youtube",
        kind: "short",
        embedId: segments[1],
        aspectRatio: "9:16",
        normalizedUrl: `https://www.youtube.com/shorts/${segments[1]}`,
      };
    }

    if (segments[0]?.toLowerCase() === "watch") {
      const v = parsed.searchParams.get("v");
      if (v && VALID_ID_RE.test(v)) {
        return {
          platform: "youtube",
          kind: "video",
          embedId: v,
          aspectRatio: "16:9",
          normalizedUrl: `https://www.youtube.com/watch?v=${v}`,
        };
      }
    }

    if (segments[0]?.toLowerCase() === "embed" && segments[1] && VALID_ID_RE.test(segments[1])) {
      return {
        platform: "youtube",
        kind: "video",
        embedId: segments[1],
        aspectRatio: "16:9",
        normalizedUrl: `https://www.youtube.com/watch?v=${segments[1]}`,
      };
    }
  }

  return null;
}

export function getYouTubeEmbedUrl(embedId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}?rel=0`;
}

export function getYouTubeThumbnailUrl(embedId: string): string {
  return `https://i.ytimg.com/vi/${encodeURIComponent(embedId)}/hqdefault.jpg`;
}

export function getInstagramEmbedUrl(
  embedId: string,
  kind: "reel" | "post" = "reel"
): string {
  const path = kind === "post" ? "p" : "reel";
  return `https://www.instagram.com/${path}/${encodeURIComponent(embedId)}/embed/`;
}
