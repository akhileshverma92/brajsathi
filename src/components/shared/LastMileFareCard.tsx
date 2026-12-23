import {
  Ban,
  CarFront,
  ExternalLink,
  IndianRupee,
  ParkingSquare,
  Train,
} from "lucide-react";
import type { LastMileAccessInfo } from "@/types";
import { getGoogleMapsUrl } from "@/lib/utils";

interface LastMileFareCardProps {
  placeName: string;
  lastMile?: LastMileAccessInfo;
  nearestStation?: string | null;
  parkingNote?: string | null;
  mapQuery?: string;
}

/**
 * Structured Last-Mile Access & Fair Fare Card.
 * Never invents real-world fare figures or barricade boundaries — displays
 * Firestore values when provided, and honest local-verification guidance otherwise.
 */
export function LastMileFareCard({
  placeName,
  lastMile,
  nearestStation,
  parkingNote,
  mapQuery,
}: LastMileFareCardProps) {
  const stationText =
    lastMile?.stationExitGate ||
    nearestStation ||
    "Confirm nearest station exit gate before departure.";
  const noCarText =
    lastMile?.noCarZone ||
    lastMile?.barricadeNote ||
    "Vehicle restrictions near temple lanes vary by crowd & festival days — follow local barricades.";
  const parkingPins = lastMile?.parkingPins ?? [];
  const fareRanges = lastMile?.fareRanges ?? [];

  const fallbackParkingUrl = mapQuery
    ? getGoogleMapsUrl(`parking near ${mapQuery}`)
    : getGoogleMapsUrl(`parking near ${placeName}`);

  return (
    <section
      aria-label="Last-Mile Access and Fair Fares"
      className="rounded-3xl border border-[var(--border)] bg-white p-4 sm:p-6 shadow-[var(--shadow-card)] space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white">
            <CarFront className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-semibold tracking-tight text-[#111111]">
              Last-Mile Access &amp; Fair Fares
            </h2>
            <p className="text-[11px] text-[var(--muted)]">
              Where cars stop, parking pins &amp; local ride guidance
            </p>
          </div>
        </div>
      </div>

      {/* Station Exit Gate & No-Car Zone */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Train className="h-3.5 w-3.5 text-[#111111]" />
            <span>Station Exit Gate</span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm font-medium leading-snug text-[#111111]">
            {stationText}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <Ban className="h-3.5 w-3.5 text-[#111111]" />
            <span>No-Car / Barricade Zone</span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm font-medium leading-snug text-[#111111]">
            {noCarText}
          </p>
        </div>
      </div>

      {/* Parking Pins */}
      <div className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            <ParkingSquare className="h-3.5 w-3.5 text-[#111111]" />
            <span>Parking Pins</span>
          </span>
          {parkingPins.length === 0 && (
            <a
              href={fallbackParkingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-3 py-1 text-[11px] font-semibold text-white hover:opacity-90"
            >
              <span>Find Parking</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {parkingPins.length > 0 ? (
          <ul className="mt-2.5 divide-y divide-[var(--border)]">
            {parkingPins.map((pin) => (
              <li
                key={pin.name}
                className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-semibold text-[#111111]">
                    {pin.name}
                  </p>
                  {(pin.distance || pin.note) && (
                    <p className="text-[11px] text-[var(--muted)]">
                      {[pin.distance, pin.note].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                {pin.mapUrl && (
                  <a
                    href={pin.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111111] hover:bg-[#f2f2f0]"
                  >
                    <span>Map</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
            {parkingNote ||
              "Use designated municipal parking areas outside restricted lanes and follow local traffic staff."}
          </p>
        )}
      </div>

      {/* Fair Fare Ranges */}
      <div className="rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          <IndianRupee className="h-3.5 w-3.5 text-[#111111]" />
          <span>Shared vs. Reserved Fare Range</span>
        </div>

        {fareRanges.length > 0 ? (
          <div className="mt-2.5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  <th className="pb-1.5 pr-3 font-semibold">Mode / Route</th>
                  <th className="pb-1.5 pr-3 font-semibold">Shared</th>
                  <th className="pb-1.5 font-semibold">Reserved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {fareRanges.map((f, i) => (
                  <tr key={`${f.mode}-${i}`}>
                    <td className="py-2 pr-3 font-medium text-[#111111]">
                      {f.mode}
                      {f.route ? (
                        <span className="block text-[11px] font-normal text-[var(--muted)]">
                          {f.route}
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2 pr-3 font-semibold text-[#111111]">
                      {f.sharedFare || "—"}
                    </td>
                    <td className="py-2 font-semibold text-[#111111]">
                      {f.reservedFare || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
            Local shared auto / e-rickshaw fare ranges for {placeName} are not yet verified. Confirm the fare before boarding.
          </p>
        )}
      </div>
    </section>
  );
}
