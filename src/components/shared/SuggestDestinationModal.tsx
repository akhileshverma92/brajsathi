"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CheckCircle2, LogIn, X } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { submitTempleSuggestion } from "@/lib/firestore-data";
import { DEFAULT_PLACE_ID } from "@/lib/places";

interface SuggestDestinationModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Lets any signed-in user suggest a missing destination/area under the active city.
 * Stored in `temple_suggestions` with `kind: "destination"` so existing rules apply.
 */
export function SuggestDestinationModal({
  open,
  onClose,
}: SuggestDestinationModalProps) {
  const { user } = useAppContext();
  const { activePlace } = usePlace();

  const [destName, setDestName] = useState("");
  const [cityArea, setCityArea] = useState("");
  const [bestTime, setBestTime] = useState("");
  const [nearestStation, setNearestStation] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setError(null);
    setDestName("");
    setCityArea(activePlace.name || "");
    setBestTime("");
    setNearestStation("");
    setDescription("");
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
    if (!user || !destName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitTempleSuggestion({
        kind: "destination",
        templeId: null,
        place_id: activePlace.id || DEFAULT_PLACE_ID,
        templeName: destName.trim(),
        destination: cityArea.trim() || activePlace.name,
        morningTiming: bestTime.trim(),
        phoneLockerNote: nearestStation.trim(),
        rulesNote: description.trim(),
        submittedByUid: user.uid,
        submittedByName:
          user.displayName || user.email?.split("@")[0] || "Traveller",
        submittedByEmail: user.email || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not submit suggestion."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Suggest a Destination"
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl">
        <div className="shrink-0 border-b border-[var(--border)] bg-white px-5 pt-4 pb-3.5">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                Suggest a Destination
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Add a sacred area or town under {activePlace.name}. Admin reviews &amp; publishes it.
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
                Sign in to suggest a destination
              </p>
              <Link
                href="/auth"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white"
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
                Thank you for contributing!
              </h3>
              <p className="text-xs text-[var(--muted)] max-w-xs mx-auto">
                Your destination suggestion is saved for admin review and editing before publishing.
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

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Destination / Area Name *
                </label>
                <input
                  type="text"
                  required
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  placeholder="e.g. Nandgaon or Ram Ki Paidi"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    City / Region
                  </label>
                  <input
                    type="text"
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Best Time to Visit
                  </label>
                  <input
                    type="text"
                    value={bestTime}
                    onChange={(e) => setBestTime(e.target.value)}
                    placeholder="e.g. Oct to March"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Nearest Railway Station / Landmark
                </label>
                <input
                  type="text"
                  value={nearestStation}
                  onChange={(e) => setNearestStation(e.target.value)}
                  placeholder="e.g. Mathura Junction (12 km)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share why pilgrims should visit this place..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#111111] text-sm font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Destination"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
