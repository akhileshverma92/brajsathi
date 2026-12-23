import type { Place } from "@/types";

export const DEFAULT_PLACE_ID = "mathura";

export const DEFAULT_PLACE: Place = {
  id: "mathura",
  name: "Mathura (Braj)",
  name_hi: "मथुरा (ब्रज)",
  slug: "mathura",
  state: "Uttar Pradesh",
  cover_image: "/images/assest/cc443be43807db01023d4b65a3b19661.jpg",
  lat: 27.4924,
  lng: 77.6737,
  zoom: 11,
  is_active: true,
  is_popular: true,
  hero_images: [
    "/images/assest/cc443be43807db01023d4b65a3b19661.jpg",
    "/images/assest/8280a9576e47fd9a8113bbcd9183b1d9.jpg",
  ],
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
