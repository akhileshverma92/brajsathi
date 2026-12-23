"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Film,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { uploadMediaToCloudinary } from "@/lib/cloudinary-upload";
import {
  deleteTempleGalleryVideo,
  fetchAllTempleVideos,
  upsertTempleGalleryVideo,
} from "@/lib/firestore-data";
import { parseVideoUrl } from "@/lib/video-embeds";
import { Temple, TempleGalleryVideo } from "@/types";
import { InstagramEmbed } from "@/components/temples/InstagramEmbed";
import { YouTubeEmbed } from "@/components/temples/YouTubeEmbed";

interface AdminVideoFormProps {
  temples: Temple[];
}

export function AdminVideoForm({ temples }: AdminVideoFormProps) {
  const [selectedTempleId, setSelectedTempleId] = useState<string>(
    temples[0]?.id || ""
  );
  const [videos, setVideos] = useState<TempleGalleryVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [creatorCredit, setCreatorCredit] = useState("");
  const [displayOrder, setDisplayOrder] = useState<number>(1);
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [uploadingThumb, setUploadingThumb] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedTempleId && temples[0]?.id) {
      setSelectedTempleId(temples[0].id);
    }
  }, [temples, selectedTempleId]);

  const loadVideos = useCallback(async (templeId: string) => {
    if (!templeId) return;
    setLoading(true);
    try {
      const list = await fetchAllTempleVideos(templeId);
      setVideos(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTempleId) {
      loadVideos(selectedTempleId);
    }
  }, [selectedTempleId, loadVideos]);

  const parsed = parseVideoUrl(url);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setUrl("");
    setCaption("");
    setThumbnailUrl("");
    setCreatorCredit("");
    setDisplayOrder(videos.length + 1);
    setIsPublished(true);
    setShowPreview(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTempleId) {
      setError("Please select a temple first.");
      return;
    }
    if (!title.trim()) {
      setError("Video title is required.");
      return;
    }
    if (!parsed) {
      setError(
        "Unsupported or invalid URL. Use an Instagram Reel/Post or YouTube / YouTube Shorts / youtu.be URL."
      );
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const now = new Date().toISOString();
      const existing = editingId
        ? videos.find((v) => v.id === editingId)
        : undefined;
      const id =
        editingId ||
        `video-${parsed.platform}-${parsed.embedId}-${Date.now().toString().slice(-4)}`;

      const payload: TempleGalleryVideo = {
        id,
        type: "video",
        platform: parsed.platform,
        kind: parsed.kind,
        title: title.trim(),
        url: parsed.normalizedUrl,
        embedId: parsed.embedId,
        thumbnailUrl: thumbnailUrl.trim() || null,
        ...(caption.trim() ? { caption: caption.trim() } : {}),
        ...(creatorCredit.trim() ? { creatorCredit: creatorCredit.trim() } : {}),
        aspectRatio: parsed.aspectRatio,
        displayOrder: Number.isFinite(displayOrder) ? displayOrder : 1,
        isPublished,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      await upsertTempleGalleryVideo(selectedTempleId, payload);
      await loadVideos(selectedTempleId);
      resetForm();
      setMessage(`Saved "${payload.title}" to temple gallery.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save video.");
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= videos.length) return;
    const a = videos[index];
    const b = videos[target];
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await Promise.all([
        upsertTempleGalleryVideo(selectedTempleId, {
          ...a,
          displayOrder: b.displayOrder === a.displayOrder ? target + 1 : b.displayOrder,
          updatedAt: now,
        }),
        upsertTempleGalleryVideo(selectedTempleId, {
          ...b,
          displayOrder: a.displayOrder === b.displayOrder ? index + 1 : a.displayOrder,
          updatedAt: now,
        }),
      ]);
      await loadVideos(selectedTempleId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-xs space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
            Add Video to Gallery (Instagram &amp; YouTube)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Paste public Instagram Reel/Post or YouTube / Shorts URLs. Embeds are generated safely from official platform IDs.
          </p>
        </div>

        <select
          value={selectedTempleId}
          onChange={(e) => {
            setSelectedTempleId(e.target.value);
            resetForm();
          }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold"
        >
          {temples.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.destination})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-3">
          <input
            type="text"
            required
            placeholder="Video Title (e.g. Prem Mandir Evening Darshan)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />

          <div className="space-y-1.5">
            <input
              type="url"
              required
              placeholder="Instagram Reel/Post or YouTube / Shorts URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            {url.trim() && (
              <div className="flex items-center justify-between text-xs">
                {parsed ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                    {parsed.platform === "youtube" ? (
                      <Video className="h-3.5 w-3.5 text-red-600" />
                    ) : (
                      <Film className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                    Detected: {parsed.platform.toUpperCase()} ({parsed.aspectRatio})
                  </span>
                ) : (
                  <span className="text-rose-700">
                    Unsupported URL. Use instagram.com/reel/..., instagram.com/p/..., youtube.com/watch?v=..., youtube.com/shorts/..., or youtu.be/...
                  </span>
                )}

                {parsed && (
                  <button
                    type="button"
                    onClick={() => setShowPreview((v) => !v)}
                    className="font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {showPreview ? "Hide Preview" : "Preview Embed"}
                  </button>
                )}
              </div>
            )}
          </div>

          <textarea
            rows={2}
            placeholder="Caption / Description (optional)"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex gap-1.5">
              <input
                type="url"
                placeholder="Custom Thumbnail URL (optional)"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <label className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#111111] hover:bg-[var(--surface-muted)] cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingThumb ? "..." : "Upload"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingThumb}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setUploadingThumb(true);
                    setError(null);
                    try {
                      const res = await uploadMediaToCloudinary(file, "thumbnails");
                      setThumbnailUrl(res.url);
                      setMessage("Thumbnail uploaded to Cloudinary.");
                    } catch (err) {
                      setError(
                        err instanceof Error
                          ? err.message
                          : "Thumbnail upload failed."
                      );
                    } finally {
                      setUploadingThumb(false);
                    }
                  }}
                />
              </label>
            </div>
            <input
              type="text"
              placeholder="Creator / Source Credit (optional)"
              value={creatorCredit}
              onChange={(e) => setCreatorCredit(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value) || 1)}
              placeholder="Display Order"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
            <select
              value={isPublished ? "published" : "draft"}
              onChange={(e) => setIsPublished(e.target.value === "published")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          {showPreview && parsed && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3">
              {parsed.platform === "instagram" ? (
                <InstagramEmbed
                  embedId={parsed.embedId}
                  kind={parsed.kind}
                  title={title || "Instagram preview"}
                  originalUrl={parsed.normalizedUrl}
                />
              ) : (
                <YouTubeEmbed
                  embedId={parsed.embedId}
                  title={title || "YouTube preview"}
                  originalUrl={parsed.normalizedUrl}
                  aspectRatio={parsed.aspectRatio}
                />
              )}
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? "Update Video" : "Add Video to Gallery"}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Existing Videos for Selected Temple */}
        <div className="lg:col-span-6 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Gallery Videos ({videos.length})
          </h3>
          {loading ? (
            <p className="text-xs text-[var(--muted)]">Loading videos...</p>
          ) : videos.length === 0 ? (
            <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-4 text-xs text-[var(--muted)]">
              No videos added for this temple yet.
            </p>
          ) : (
            <div className="space-y-2">
              {videos.map((v, idx) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--foreground)] truncate">
                        {v.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          v.isPublished
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {v.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      #{v.displayOrder} • {v.platform} ({v.aspectRatio})
                      {v.creatorCredit ? ` • ${v.creatorCredit}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0 || saving}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Move up"
                      className="rounded-full border border-[var(--border)] bg-white p-1.5 text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === videos.length - 1 || saving}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Move down"
                      className="rounded-full border border-[var(--border)] bg-white p-1.5 text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(v.id);
                        setTitle(v.title);
                        setUrl(v.url);
                        setCaption(v.caption || "");
                        setThumbnailUrl(v.thumbnailUrl || "");
                        setCreatorCredit(v.creatorCredit || "");
                        setDisplayOrder(v.displayOrder);
                        setIsPublished(v.isPublished);
                        setShowPreview(false);
                      }}
                      aria-label="Edit video"
                      className="rounded-full border border-[var(--border)] bg-white p-1.5 text-[var(--foreground)] hover:bg-[var(--surface)] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setSaving(true);
                        try {
                          await deleteTempleGalleryVideo(selectedTempleId, v.id);
                          await loadVideos(selectedTempleId);
                        } finally {
                          setSaving(false);
                        }
                      }}
                      aria-label="Delete video"
                      className="rounded-full border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
