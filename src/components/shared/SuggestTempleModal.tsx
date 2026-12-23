"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CheckCircle2, LogIn, X } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { submitTempleSuggestion } from "@/lib/firestore-data";
import { DEFAULT_PLACE_ID } from "@/lib/places";
import type { Temple } from "@/types";

interface SuggestTempleModalProps {
  open: boolean;
  onClose: () => void;
  existingTemple?: Temple | null;
}

export function SuggestTempleModal({
  open,
  onClose,
  existingTemple,
}: SuggestTempleModalProps) {
  const { user } = useAppContext();
  const { activePlace } = usePlace();
  const isEdit = Boolean(existingTemple);

  const [templeName, setTempleName] = useState("");
  const [destination, setDestination] = useState("");
  const [morningTiming, setMorningTiming] = useState("");
  const [eveningTiming, setEveningTiming] = useState("");
  const [winterMorningTiming, setWinterMorningTiming] = useState("");
  const [winterEveningTiming, setWinterEveningTiming] = useState("");
  const [rulesNote, setRulesNote] = useState("");
  const [phoneLockerNote, setPhoneLockerNote] = useState("");
  const [sourceNote, setSourceNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setError(null);
    if (existingTemple) {
      setTempleName(existingTemple.name || "");
      setDestination(existingTemple.destination || activePlace.name);
      setMorningTiming(existingTemple.morningTiming || "");
      setEveningTiming(existingTemple.eveningTiming || "");
      setWinterMorningTiming(existingTemple.timingsBreakdown?.[1]?.morning || "");
      setWinterEveningTiming(existingTemple.timingsBreakdown?.[1]?.evening || "");
      setRulesNote((existingTemple.templeRules || []).join("\n"));
      setPhoneLockerNote(
        existingTemple.visitorPolicies?.mobilePhones ||
          existingTemple.facilities?.cloakroom ||
          ""
      );
      setSourceNote("");
    } else {
      setTempleName("");
      setDestination(activePlace.name || "");
      setMorningTiming("");
      setEveningTiming("");
      setWinterMorningTiming("");
      setWinterEveningTiming("");
      setRulesNote("");
      setPhoneLockerNote("");
      setSourceNote("");
    }
  }, [open, existingTemple, activePlace.name]);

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
    if (!user || !templeName.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitTempleSuggestion({
        kind: isEdit ? "edit" : "new",
        templeId: existingTemple?.id ?? null,
        place_id: existingTemple?.place_id || activePlace.id || DEFAULT_PLACE_ID,
        templeName: templeName.trim(),
        destination: destination.trim() || activePlace.name,
        morningTiming: morningTiming.trim(),
        eveningTiming: eveningTiming.trim(),
        winterMorningTiming: winterMorningTiming.trim(),
        winterEveningTiming: winterEveningTiming.trim(),
        rulesNote: rulesNote.trim(),
        phoneLockerNote: phoneLockerNote.trim(),
        sourceNote: sourceNote.trim(),
        originalSnapshot: existingTemple
          ? {
              templeName: existingTemple.name,
              morningTiming: existingTemple.morningTiming,
              eveningTiming: existingTemple.eveningTiming,
              winterMorningTiming: existingTemple.timingsBreakdown?.[1]?.morning || "",
              winterEveningTiming: existingTemple.timingsBreakdown?.[1]?.evening || "",
              rulesNote: (existingTemple.templeRules || []).join("\n"),
              phoneLockerNote:
                existingTemple.visitorPolicies?.mobilePhones ||
                existingTemple.facilities?.cloakroom ||
                "",
            }
          : undefined,
        submittedByUid: user.uid,
        submittedByName: user.displayName || user.email?.split("@")[0] || "Devotee",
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
      aria-label={isEdit ? "Suggest an Edit" : "Suggest a Temple"}
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center overflow-hidden p-0 sm:p-6"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90dvh] sm:max-h-[84dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl">
        <div className="shrink-0 border-b border-[var(--border)] px-5 pt-4 pb-3.5">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#111111]">
                {isEdit ? "Suggest an Edit" : "Suggest a Missing Temple"}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {isEdit
                  ? "Pre-filled with current info — update only what changed."
                  : `Help keep ${activePlace.name} accurate for everyone.`}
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
                Sign in to suggest a temple or timing update
              </p>
              <p className="text-xs text-[var(--muted)]">
                We ask for sign-in to keep suggestions trustworthy and spam-free.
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
                Thank you for helping!
              </h3>
              <p className="text-xs text-[var(--muted)] max-w-xs mx-auto">
                Your suggestion is pending review by our admin or city fellow.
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
                  Temple Name *
                </label>
                <input
                  type="text"
                  required
                  value={templeName}
                  onChange={(e) => setTempleName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Area / Locality
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Summer Morning
                  </label>
                  <input
                    type="text"
                    value={morningTiming}
                    onChange={(e) => setMorningTiming(e.target.value)}
                    placeholder="e.g. 7:45 AM – 12:00 PM"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Summer Evening
                  </label>
                  <input
                    type="text"
                    value={eveningTiming}
                    onChange={(e) => setEveningTiming(e.target.value)}
                    placeholder="e.g. 5:30 PM – 9:30 PM"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Winter Morning
                  </label>
                  <input
                    type="text"
                    value={winterMorningTiming}
                    onChange={(e) => setWinterMorningTiming(e.target.value)}
                    placeholder="e.g. 8:45 AM – 1:00 PM"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#111111]">
                    Winter Evening
                  </label>
                  <input
                    type="text"
                    value={winterEveningTiming}
                    onChange={(e) => setWinterEveningTiming(e.target.value)}
                    placeholder="e.g. 4:30 PM – 8:30 PM"
                    className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Phone / Locker / Cloakroom Rule
                </label>
                <input
                  type="text"
                  value={phoneLockerNote}
                  onChange={(e) => setPhoneLockerNote(e.target.value)}
                  placeholder="e.g. Phones not allowed inside; free locker near Gate 2"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Rules Update (one per line)
                </label>
                <textarea
                  rows={2}
                  value={rulesNote}
                  onChange={(e) => setRulesNote(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#111111]">
                  Source / Visit Date (optional)
                </label>
                <input
                  type="text"
                  value={sourceNote}
                  onChange={(e) => setSourceNote(e.target.value)}
                  placeholder="e.g. Saw new timing board on 20 Dec 2026"
                  className="w-full rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3.5 py-2 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 flex h-11 w-full items-center justify-center rounded-full bg-[#111111] text-sm font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? "Submitting..."
                  : isEdit
                    ? "Submit Edit Suggestion"
                    : "Submit Missing Temple"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
