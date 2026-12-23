"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Globe,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { deletePlace, upsertPlace } from "@/lib/firestore-data";
import { uploadMediaToCloudinary } from "@/lib/cloudinary-upload";
import { DEFAULT_PLACE } from "@/lib/places";
import { Place } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { cn } from "@/lib/utils";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface AdminPlacesManagerProps {
  places: Place[];
  onRefresh: () => Promise<void>;
}

export function AdminPlacesManager({
  places,
  onRefresh,
}: AdminPlacesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameHi, setNameHi] = useState("");
  const [slug, setSlug] = useState("");
  const [stateName, setStateName] = useState("Uttar Pradesh");
  const [coverImage, setCoverImage] = useState("");
  const [lat, setLat] = useState<string>("27.4924");
  const [lng, setLng] = useState<string>("77.6737");
  const [zoom, setZoom] = useState<string>("12");
  const [isActive, setIsActive] = useState(true);
  const [isPopular, setIsPopular] = useState(false);

  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setNameHi("");
    setSlug("");
    setStateName("Uttar Pradesh");
    setCoverImage("");
    setLat("27.4924");
    setLng("77.6737");
    setZoom("12");
    setIsActive(true);
    setIsPopular(false);
  };

  const handleEdit = (p: Place) => {
    setEditingId(p.id);
    setName(p.name);
    setNameHi(p.name_hi || "");
    setSlug(p.slug);
    setStateName(p.state || "");
    setCoverImage(p.cover_image || "");
    setLat(String(p.lat));
    setLng(String(p.lng));
    setZoom(String(p.zoom));
    setIsActive(p.is_active !== false);
    setIsPopular(Boolean(p.is_popular));
    setMessage(null);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("City name is required.");
      return;
    }
    const cleanSlug = slugify(slug.trim() || cleanName);
    if (!cleanSlug) {
      setError("Valid slug is required.");
      return;
    }
    const parsedLat = Number(lat);
    const parsedLng = Number(lng);
    const parsedZoom = Number(zoom);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLng)) {
      setError("Latitude and longitude must be valid numbers.");
      return;
    }

    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const id = editingId || cleanSlug;
      const existing = places.find((p) => p.id === id);
      const record: Place = {
        id,
        slug: cleanSlug,
        name: cleanName,
        name_hi: nameHi.trim() || cleanName,
        state: stateName.trim(),
        cover_image: coverImage.trim() || DEFAULT_PLACE.cover_image,
        lat: parsedLat,
        lng: parsedLng,
        zoom: Number.isNaN(parsedZoom) ? 12 : parsedZoom,
        is_active: isActive,
        is_popular: isPopular,
        ...(existing?.hero_images ? { hero_images: existing.hero_images } : {}),
      };
      await upsertPlace(record);
      await onRefresh();
      setMessage(
        editingId
          ? `Updated city "${cleanName}".`
          : `Added city "${cleanName}". You can now add its temples, hotels, food, and destinations.`
      );
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save city.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (p: Place) => {
    setBusy(true);
    setError(null);
    try {
      await upsertPlace({ ...p, is_active: !p.is_active });
      await onRefresh();
      setMessage(`${p.name} marked ${!p.is_active ? "active" : "hidden"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (p: Place) => {
    if (p.id === "mathura") {
      setError('Cannot delete default city "mathura".');
      return;
    }
    if (!window.confirm(`Delete city "${p.name}"? Existing records keep their place_id.`)) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await deletePlace(p.id);
      await onRefresh();
      setMessage(`Deleted city "${p.name}".`);
      if (editingId === p.id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete city.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Create / Edit City Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-5 rounded-3xl border border-[var(--border)] bg-white p-6 shadow-xs space-y-3.5 h-fit"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-[#111111]">
            {editingId ? "Edit City / Place" : "Add New City / Place"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[var(--muted)] hover:text-[#111111] cursor-pointer"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              City Name (English) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g., Ayodhya"
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              City Name (Hindi)
            </label>
            <input
              type="text"
              value={nameHi}
              onChange={(e) => setNameHi(e.target.value)}
              placeholder="e.g., अयोध्या"
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="e.g., ayodhya"
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 font-mono text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              State
            </label>
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="e.g., Uttar Pradesh"
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              Latitude
            </label>
            <input
              type="text"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              Longitude
            </label>
            <input
              type="text"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[var(--muted)]">
              Map Zoom
            </label>
            <input
              type="number"
              min={5}
              max={18}
              value={zoom}
              onChange={(e) => setZoom(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-[var(--muted)]">
            Cover Image URL (or Upload to Cloudinary)
          </label>
          <div className="mt-1 flex gap-2">
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://res.cloudinary.com/..."
              className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            <label className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "..." : "Upload"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setUploading(true);
                  setError(null);
                  try {
                    const res = await uploadMediaToCloudinary(file, "destinations");
                    setCoverImage(res.url);
                    setMessage("Cover image uploaded to Cloudinary.");
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Upload failed.");
                  } finally {
                    setUploading(false);
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#111111]"
            />
            <span>Active (visible to users)</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
              className="h-4 w-4 accent-[#111111]"
            />
            <span>Popular (shown first)</span>
          </label>
        </div>

        {message && (
          <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{message}</span>
          </p>
        )}
        {error && (
          <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{editingId ? "Update City" : "Add City"}</span>
        </button>
      </form>

      {/* City List */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#111111]">
            All Cities / Pilgrimage Places ({places.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {places.map((p) => (
            <div
              key={p.id}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white p-2 shadow-xs"
            >
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-[var(--surface-muted)]">
                <SafeImage src={p.cover_image} alt={p.name} />
                <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      p.is_active
                        ? "bg-[#111111] text-white"
                        : "bg-white/90 text-[var(--muted)]"
                    )}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                  {p.is_popular && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                      <Sparkles className="h-2.5 w-2.5" />
                      Popular
                    </span>
                  )}
                </div>
              </div>

              <div className="p-2.5">
                <p className="text-sm font-bold text-[#111111]">{p.name}</p>
                <p className="text-xs text-[var(--muted)]">
                  {p.name_hi} · {p.state}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-[var(--muted)]">
                  <Globe className="h-3 w-3" />/{p.slug}
                  <MapPin className="ml-1 h-3 w-3" />
                  {p.lat.toFixed(3)}, {p.lng.toFixed(3)}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(p)}
                    className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-full bg-[#111111] px-3 text-[11px] font-semibold text-white hover:bg-[#262626] cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleToggleActive(p)}
                    className="inline-flex h-8 items-center justify-center rounded-full border border-[var(--border)] bg-white px-3 text-[11px] font-medium text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                  >
                    {p.is_active ? "Hide" : "Activate"}
                  </button>
                  {p.id !== "mathura" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(p)}
                      aria-label={`Delete ${p.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
