"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CheckCircle2, ImagePlus, Loader2, LogIn, Trash2, Video, X } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { uploadMediaToCloudinary } from "@/lib/cloudinary-upload";
import { submitPlaceClaim } from "@/lib/firestore-data";
import { DEFAULT_PLACE_ID } from "@/lib/places";
import type { LocalPlaceCategory } from "@/types";

const OWNER_CATEGORIES: LocalPlaceCategory[] = [
  "Hotels & Accommodation",
  "Dharamshalas",
  "Food & Restaurants",
  "Prasad Shops",
  "Sweet Shops",
  "Parking",
  "Medical Stores",
  "Local Transport",
];

interface ClaimPlaceModalProps {
  open: boolean;
  onClose: () => void;
}

export function ClaimPlaceModal({ open, onClose }: ClaimPlaceModalProps) {
  const { user } = useAppContext();
  const { activePlace } = usePlace();

  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState<LocalPlaceCategory>("Hotels & Accommodation");
  const [destination, setDestination] = useState("");
  const [address, setAddress] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [pureVegConfirmed, setPureVegConfirmed] = useState(true);
  const [noOnionGarlic, setNoOnionGarlic] = useState(false);
  const [roomsSummary, setRoomsSummary] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrlsText, setPhotoUrlsText] = useState("");
  const [uploadedMedia, setUploadedMedia] = useState<
    { url: string; resourceType: "image" | "video" }[]
  >([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingMedia(true);
    setError(null);
    try {
      const uploaded: { url: string; resourceType: "image" | "video" }[] = [];
      for (const file of files) {
        const isVideo = file.type.startsWith("video/");
        const res = await uploadMediaToCloudinary(
          file,
          isVideo ? "videos" : "local-places"
        );
        uploaded.push({
          url: res.url,
          resourceType:
            res.resourceType === "video" || isVideo ? "video" : "image",
        });
      }
      setUploadedMedia((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Media upload failed. Please check Cloudinary settings."
      );
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const removeUploadedMedia = (url: string) => {
    setUploadedMedia((prev) => prev.filter((item) => item.url !== url));
  };

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setError(null);
    setDestination(activePlace.name || "");
  }, [open, activePlace.name]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !businessName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const pastedUrls = photoUrlsText
        .split("\n")
        .map((u) => u.trim())
        .filter((u) => u.startsWith("http://") || u.startsWith("https://"));
      const photoUrls = Array.from(
        new Set([...uploadedMedia.map((m) => m.url), ...pastedUrls])
      );

      await submitPlaceClaim({
        place_id: activePlace.id || DEFAULT_PLACE_ID,
        existingPlaceId: null,
        businessName: businessName.trim(),
        category,
        destination: destination.trim() || activePlace.name,
        address: address.trim(),
        priceRange: priceRange.trim(),
        openingHours: openingHours.trim(),
        whatsappNumber: whatsappNumber.trim(),
        pureVegConfirmed,
        noOnionGarlic,
        roomsSummary: roomsSummary.trim(),
        description: description.trim(),
        photoUrls,
        submittedByUid: user.uid,
        submittedByName: user.displayName || user.email?.split("@")[0] || "Owner",
        submittedByEmail: user.email || undefined,
      });
      setSubmitted(true);
      setBusinessName("");
      setAddress("");
      setPriceRange("");
      setOpeningHours("");
      setWhatsappNumber("");
      setRoomsSummary("");
      setDescription("");
      setPhotoUrlsText("");
      setUploadedMedia([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit your listing."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="List or Claim Your Place"
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90dvh] sm:max-h-[84dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl">
        <div className="shrink-0 border-b border-[var(--border)] bg-white px-5 pt-4 pb-3.5 relative z-10">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                List / Claim Your Place
              </h2>
              <p className="text-xs text-[var(--muted)]">
                For hotels, dharamshalas, pure veg dining &amp; prasad shops in {activePlace.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4">
          {!user ? (
            <div className="py-8 text-center space-y-4">
              <p className="text-sm font-medium text-[#111111]">
                Sign in to list or claim your business
              </p>
              <p className="text-xs text-[var(--muted)]">
                After submission, our team verifies via a quick WhatsApp / phone check before granting the {activePlace.name} Verified badge.
              </p>
              <Link
                href="/auth"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            </div>
          ) : submitted ? (
            <div className="py-8 text-center space-y-3">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#111111] text-white">
                <CheckCircle2 className="h-6 w-6" />
              </span>
              <h3 className="text-base font-semibold text-[#111111]">
                Claim submitted!
              </h3>
              <p className="text-xs text-[var(--muted)] max-w-xs mx-auto">
                Our team will verify your details via WhatsApp / phone before publishing with the {activePlace.name} Verified badge.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-6 text-xs font-semibold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Shri Radhika Dharamshala"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as LocalPlaceCategory)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    {OWNER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Area / Locality
                  </label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Full Address / Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Pricing / Range
                  </label>
                  <input
                    type="text"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    placeholder="e.g. ₹800–₹1500/night"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    value={openingHours}
                    onChange={(e) => setOpeningHours(e.target.value)}
                    placeholder="e.g. 24 hrs or 7 AM–10 PM"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 py-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pureVegConfirmed}
                    onChange={(e) => setPureVegConfirmed(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#111111]"
                  />
                  <span>Pure Veg Confirmed</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noOnionGarlic}
                    onChange={(e) => setNoOnionGarlic(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#111111]"
                  />
                  <span>No Onion / Garlic</span>
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Rooms / Facilities Summary
                </label>
                <input
                  type="text"
                  value={roomsSummary}
                  onChange={(e) => setRoomsSummary(e.target.value)}
                  placeholder="e.g. AC & Non-AC family rooms, lift, parking"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Cloudinary Photo & Video Upload */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#111111]">
                  Photos &amp; Videos (uploaded to Cloudinary)
                </label>

                <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#111111]/30 bg-[#fafaf9] px-4 py-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] transition-colors">
                  {uploadingMedia ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Uploading to Cloudinary...</span>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-4 w-4" />
                      <Video className="h-4 w-4" />
                      <span>Upload Photos / Videos</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    disabled={uploadingMedia}
                    onChange={handleMediaUpload}
                    className="sr-only"
                  />
                </label>

                {uploadedMedia.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedMedia.map((item) => (
                      <div
                        key={item.url}
                        className="relative aspect-square overflow-hidden rounded-xl border border-[var(--border)] bg-[#f2f2f0]"
                      >
                        {item.resourceType === "video" ? (
                          <video
                            src={item.url}
                            className="h-full w-full object-cover"
                            muted
                            playsInline
                          />
                        ) : (
                          <img
                            src={item.url}
                            alt="Uploaded property media"
                            className="h-full w-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => removeUploadedMedia(item.url)}
                          aria-label="Remove media"
                          className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  rows={2}
                  value={photoUrlsText}
                  onChange={(e) => setPhotoUrlsText(e.target.value)}
                  placeholder="Or paste CDN photo/video URLs (optional, one per line)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || uploadingMedia}
                className="mt-1 flex h-11 w-full items-center justify-center rounded-full bg-[#111111] text-sm font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit for Verification"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
