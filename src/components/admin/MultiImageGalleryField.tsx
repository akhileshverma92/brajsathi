"use client";

import { useState } from "react";
import { ImagePlus, Plus, Star, X } from "lucide-react";
import { uploadCoverImage } from "@/lib/firestore-data";
import { SafeImage } from "@/components/shared/SafeImage";
import type { TempleMediaItem } from "@/types";

interface MultiImageGalleryFieldProps {
  label?: string;
  folder: "destinations" | "temples" | "local-places";
  items: TempleMediaItem[];
  onChange: (next: TempleMediaItem[]) => void;
  coverUrl?: string;
  onSetCover?: (url: string) => void;
  disabled?: boolean;
}

/**
 * Reusable Admin multi-image picker supporting multiple file uploads,
 * URL pasting, thumbnail preview, remove, and optional "Set as Cover".
 */
export function MultiImageGalleryField({
  label = "Additional Gallery Images",
  folder,
  items,
  onChange,
  coverUrl,
  onSetCover,
  disabled = false,
}: MultiImageGalleryFieldProps) {
  const [urlInput, setUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleAddUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (items.some((i) => i.url === clean)) {
      setUrlInput("");
      return;
    }
    const next: TempleMediaItem[] = [...items, { url: clean, type: "image" }];
    onChange(next);
    if (!coverUrl && onSetCover) onSetCover(clean);
    setUrlInput("");
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    const added: TempleMediaItem[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setUploadStatus(`Uploading ${i + 1} of ${files.length}...`);
        const { url } = await uploadCoverImage(files[i], folder);
        added.push({ url, type: "image" });
      }
      const next = [...items, ...added];
      onChange(next);
      if (!coverUrl && onSetCover && added[0]?.url) {
        onSetCover(added[0].url);
      }
      setUploadStatus(`Added ${added.length} image${added.length > 1 ? "s" : ""}.`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Failed to upload one or more images."
      );
      setUploadStatus(null);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleRemove = (url: string) => {
    onChange(items.filter((i) => i.url !== url));
  };

  return (
    <div className="rounded-2xl border border-[#e5e5e2] bg-[#f7f7f6] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[#111111]">{label}</p>
          <p className="text-[11px] text-[#666666]">
            Upload multiple photos or paste URLs. They appear as clickable thumbnails on the detail page.
          </p>
        </div>

        <label className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-3 text-[11px] font-semibold text-white hover:bg-[#2a2a2a] cursor-pointer">
          <ImagePlus className="h-3.5 w-3.5" />
          <span>{uploading ? "Uploading..." : "Add Photos"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={disabled || uploading}
            onChange={handleFiles}
            className="hidden"
          />
        </label>
      </div>

      {/* Paste URL Input */}
      <div className="flex items-center gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Paste image URL (https://...)"
          disabled={disabled || uploading}
          className="h-9 flex-1 rounded-xl border border-[#e5e5e2] bg-white px-3 text-xs text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          disabled={disabled || uploading || !urlInput.trim()}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-[#e5e5e2] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#ecece9] disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {uploadStatus && (
        <p className="text-[11px] font-medium text-emerald-700">{uploadStatus}</p>
      )}
      {uploadError && (
        <p className="text-[11px] font-medium text-red-700">{uploadError}</p>
      )}

      {/* Preview Thumbnail Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item, idx) => {
            const isCover = Boolean(coverUrl && item.url === coverUrl);
            return (
              <div
                key={`${item.url}-${idx}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#e5e5e2] bg-white"
              >
                <SafeImage src={item.url} alt={item.caption || `Photo ${idx + 1}`} />

                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => handleRemove(item.url)}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white hover:bg-black cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>

                {onSetCover && (
                  <button
                    type="button"
                    onClick={() => onSetCover(item.url)}
                    className={
                      isCover
                        ? "absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#111111]/90 py-0.5 text-[9px] font-semibold text-white"
                        : "absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-1 rounded-lg bg-white/90 py-0.5 text-[9px] font-semibold text-[#111111] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    }
                  >
                    <Star className={isCover ? "h-2.5 w-2.5 fill-white" : "h-2.5 w-2.5"} />
                    <span>{isCover ? "Cover" : "Set Cover"}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
