"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Droplets,
  ExternalLink,
  HelpCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { usePlace } from "@/components/shared/PlaceProvider";
import { getCityEssentials } from "@/data/city-essentials";

interface CityEssentialsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CityEssentialsDrawer({
  open,
  onClose,
}: CityEssentialsDrawerProps) {
  const { activePlace } = usePlace();
  const essentials = getCityEssentials(activePlace);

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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activePlace.name} Essentials, Helplines and Scam Alerts`}
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
    >
      <button
        type="button"
        aria-label="Close essentials drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[86dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl">
        {/* Header */}
        <div className="shrink-0 border-b border-[var(--border)] px-5 pt-4 pb-3.5">
          <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#d4d4d0] sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                {activePlace.name} Essentials
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Helplines, lost-and-found, free water, tout alerts &amp; official portals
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Emergency & Tourist Helplines */}
          {essentials.helplines && essentials.helplines.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <Phone className="h-3.5 w-3.5 text-[#111111]" />
                <span>Helplines</span>
              </h3>
              <div className="space-y-2">
                {essentials.helplines.map((h) => (
                  <a
                    key={`${h.label}-${h.number}`}
                    href={`tel:${h.number.replace(/[^0-9+]/g, "")}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-4 py-3 hover:bg-[#f2f2f0] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                        {h.label}
                      </p>
                      {h.note && (
                        <p className="text-[11px] text-[var(--muted)]">{h.note}</p>
                      )}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white">
                      <Phone className="h-3 w-3" />
                      <span>{h.number}</span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Scam & Tout Alerts */}
          {essentials.toutWarnings && essentials.toutWarnings.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <AlertTriangle className="h-3.5 w-3.5 text-[#111111]" />
                <span>Scam &amp; Tout Alerts</span>
              </h3>
              <ul className="space-y-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5">
                {essentials.toutWarnings.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2 text-xs sm:text-sm leading-snug text-[#111111]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Official Booking Portals */}
          {essentials.officialPortals && essentials.officialPortals.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
                <span>Official Portals Only</span>
              </h3>
              <div className="space-y-2">
                {essentials.officialPortals.map((portal) => (
                  <a
                    key={portal.url}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white px-4 py-3 hover:bg-[#f7f7f6] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                        {portal.label}
                      </p>
                      {portal.note && (
                        <p className="text-[11px] text-[var(--muted)]">{portal.note}</p>
                      )}
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#111111]" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Lost & Found */}
          {essentials.lostAndFound && essentials.lostAndFound.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                <HelpCircle className="h-3.5 w-3.5 text-[#111111]" />
                <span>Lost &amp; Found Desks</span>
              </h3>
              <div className="space-y-2">
                {essentials.lostAndFound.map((desk) => (
                  <div
                    key={desk.name}
                    className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5"
                  >
                    <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                      {desk.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {desk.location}
                    </p>
                    {desk.note && (
                      <p className="mt-1 text-[11px] text-[var(--muted)]">
                        {desk.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Free Water & Annakshetra */}
          {essentials.freeWaterAndAnnakshetra &&
            essentials.freeWaterAndAnnakshetra.length > 0 && (
              <section>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  <Droplets className="h-3.5 w-3.5 text-[#111111]" />
                  <span>Free Water &amp; Annakshetra</span>
                </h3>
                <div className="space-y-2">
                  {essentials.freeWaterAndAnnakshetra.map((point) => (
                    <div
                      key={point.name}
                      className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5"
                    >
                      <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                        {point.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--muted)]">
                        {point.location}
                      </p>
                      {point.note && (
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {point.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
        </div>
      </div>
    </div>,
    document.body
  );
}
