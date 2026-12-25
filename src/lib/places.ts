import type { Place } from "@/types";

export const DEFAULT_PLACE_ID = "mathura";

export const DEFAULT_PLACE: Place = {
  id: "mathura",
  name: "Mathura",
  name_hi: "मथुरा",
  slug: "mathura",
  state: "Uttar Pradesh",
  cover_image: "/images/hero-teerthwise.svg",
  lat: 27.4924,
  lng: 77.6737,
  zoom: 11,
  is_active: true,
  is_popular: true,
};

/**
 * Matches a record's `place_id` against the active place.
 * Legacy records without `place_id` are treated as belonging to DEFAULT_PLACE_ID ("mathura").
 */
export function matchesPlaceId(
  recordPlaceId: string | undefined | null,
  activePlaceId: string
): boolean {
  const normalized = (recordPlaceId || DEFAULT_PLACE_ID).trim().toLowerCase();
  return normalized === activePlaceId.trim().toLowerCase();
}
