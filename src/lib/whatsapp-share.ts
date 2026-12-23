import type { ItineraryPlan, Temple } from "@/types";
import { getGoogleMapsUrl } from "@/lib/utils";

const DEFAULT_SITE_URL = "https://vrindavanchale-7969a.web.app";

export function getPublicSiteUrl(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/$/, "");
  }
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || DEFAULT_SITE_URL
  );
}

/**
 * Strips broken Markdown tokens (**bold**, ## headings, [label](url))
 * and collapses extra blank lines so WhatsApp renders clean text.
 */
function cleanLine(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1: $2")
    .replace(/[*_`#>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildTempleWhatsAppText(temple: Temple): string {
  const siteUrl = getPublicSiteUrl();
  const deepLink = `${siteUrl}/temples/${temple.slug}`;
  const parkingPin =
    temple.lastMileAccess?.parkingPins?.[0]?.mapUrl ||
    getGoogleMapsUrl(`parking near ${temple.mapQuery || temple.name}`);
  const rules = (temple.templeRules || [])
    .map(cleanLine)
    .filter(Boolean)
    .slice(0, 3);

  const lines: string[] = [
    `*${cleanLine(temple.name)}*`,
    `Area: ${cleanLine(temple.destination)}`,
    "",
    "*Darshan Timings*",
    `Morning: ${cleanLine(temple.morningTiming)}`,
    `Evening: ${cleanLine(temple.eveningTiming)}`,
    `Entry: ${cleanLine(temple.entryFee || "Free")}`,
  ];

  if (temple.verification?.lastVerifiedAt) {
    lines.push(`Last checked: ${cleanLine(temple.verification.lastVerifiedAt)}`);
  }

  if (rules.length > 0) {
    lines.push("", "*Key Rules*");
    rules.forEach((rule) => lines.push(`- ${rule}`));
  }

  lines.push(
    "",
    `*Parking / Directions:* ${parkingPin}`,
    `*Full Details on TeerthWise:* ${deepLink}`
  );

  return lines.join("\n");
}

export function buildItineraryWhatsAppText(plan: ItineraryPlan): string {
  const siteUrl = getPublicSiteUrl();
  const lines: string[] = [
    `*${cleanLine(plan.title)}*`,
    `${plan.duration} Day(s) · ${cleanLine(plan.travellerType)} · ${cleanLine(plan.transport)}`,
    `Estimated Budget: ${cleanLine(plan.estimatedBudgetRange)}`,
  ];

  plan.days.forEach((day) => {
    lines.push(
      "",
      `*Day ${day.day}: ${cleanLine(day.title)}* (${cleanLine(day.focusDestination)})`
    );
    day.stops.forEach((stop) => {
      const time = cleanLine(stop.timeSlot);
      const title = cleanLine(stop.title);
      const note = stop.darshanTimings
        ? ` | Hours: ${cleanLine(stop.darshanTimings)}`
        : "";
      lines.push(`- ${time}: ${title}${note}`);
    });
    if (day.foodSuggestion) {
      lines.push(`Food: ${cleanLine(day.foodSuggestion)}`);
    }
  });

  lines.push("", `*Plan your yatra on TeerthWise:* ${siteUrl}/plan-yatra`);
  return lines.join("\n");
}

export function getWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyShareText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== "undefined") {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}
