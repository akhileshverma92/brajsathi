import type { Destination, LocalPlace, Place, PlaceEvent, Temple } from "@/types";
import { DEFAULT_PLACE } from "@/lib/places";

/**
 * Seed template for adding a new place and its records.
 * IMPORTANT: Contains clearly marked placeholders only — replace with real verified data
 * before setting `is_active: true`.
 */
export const PLACES_SEED: Place[] = [
  DEFAULT_PLACE,
  {
    id: "placeholder-city",
    name: "[PLACEHOLDER] Test City",
    name_hi: "[उदाहरण] टेस्ट शहर",
    slug: "placeholder-city",
    state: "[PLACEHOLDER STATE]",
    cover_image: "/images/hero-braj.svg",
    lat: 26.8467,
    lng: 80.9462,
    zoom: 12,
    is_active: false,
    is_popular: false,
  },
];

export const PLACEHOLDER_DESTINATION: Destination = {
  id: "placeholder-city-main",
  place_id: "placeholder-city",
  slug: "placeholder-city-main",
  name: "[PLACEHOLDER] Main Area",
  tagline: "[PLACEHOLDER] Short tagline for this area",
  description: "[PLACEHOLDER] Replace with real description.",
  history: "[PLACEHOLDER] Replace with real history.",
  image: "/images/hero-braj.svg",
  attractionCount: 0,
  bestTimeToVisit: "[PLACEHOLDER] Best season",
  distanceFromMathura: "—",
  nearestRailStation: "[PLACEHOLDER] Nearest railway station",
  highlights: ["[PLACEHOLDER] Highlight 1"],
  featuredCategories: [],
  mapQuery: "[PLACEHOLDER] Test City, India",
};

export const PLACEHOLDER_TEMPLE: Temple = {
  id: "placeholder-city-temple-1",
  place_id: "placeholder-city",
  slug: "placeholder-city-temple-1",
  name: "[PLACEHOLDER] Sample Temple",
  destination: "[PLACEHOLDER] Main Area",
  description: "[PLACEHOLDER] Replace with real temple description.",
  history: "[PLACEHOLDER] Replace with real temple history.",
  image: "/images/hero-braj.svg",
  morningTiming: "[PLACEHOLDER] Morning timing",
  eveningTiming: "[PLACEHOLDER] Evening timing",
  bestVisitingTime: "[PLACEHOLDER] Best visiting time",
  entryFee: "[PLACEHOLDER] Entry fee",
  category: "[PLACEHOLDER] Temple category",
  attractionCategory: "Temples",
  verificationStatus: "unverified",
  lastUpdated: null,
  timingsBreakdown: [],
  aartiInfo: [],
  templeRules: [],
  visitorTips: [],
  nearbyPlaces: [],
  distancesFromNearby: [],
  mapQuery: "[PLACEHOLDER] Sample Temple",
};

export const PLACEHOLDER_LOCAL_PLACE: LocalPlace = {
  id: "placeholder-city-hotel-1",
  place_id: "placeholder-city",
  name: "[PLACEHOLDER] Sample Verified Stay / Food",
  category: "Hotels & Accommodation",
  destination: "[PLACEHOLDER] Main Area",
  location: "[PLACEHOLDER] Address",
  description: "[PLACEHOLDER] Replace with real verified details.",
  image: "/images/hero-braj.svg",
  priceRange: "[PLACEHOLDER] Price range",
  openingHours: "[PLACEHOLDER] Opening hours",
  contactPlaceholder: "[PLACEHOLDER] Contact number",
  rating: 0,
  verificationStatus: "unverified",
  highlights: [],
  mapQuery: "[PLACEHOLDER] Sample Hotel",
};

export const PLACEHOLDER_EVENT: PlaceEvent = {
  id: "placeholder-city-event-1",
  place_id: "placeholder-city",
  title: "[PLACEHOLDER] Sample Festival / Event",
  description: "[PLACEHOLDER] Replace with real event details.",
  date: "[PLACEHOLDER] YYYY-MM-DD",
  location: "[PLACEHOLDER] Venue",
};
