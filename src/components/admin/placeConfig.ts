import type { ExploreCategory, PlaceType } from "@/types";

export const PLACE_TYPES: { value: PlaceType; label: string; shortDesc: string }[] = [
  { value: "temple", label: "Temple", shortDesc: "Mandirs & shrines with darshan & aarti" },
  { value: "explore", label: "Explore", shortDesc: "Ghats, kunds, parikrama, markets & heritage" },
  { value: "trusted", label: "Trusted", shortDesc: "Verified stays, pure-veg dining & essentials" },
];

export const EXPLORE_CATEGORIES: { value: ExploreCategory; label: string }[] = [
  { value: "ghats", label: "Ghats & Riverfronts" },
  { value: "kunds", label: "Kunds & Sarovars" },
  { value: "parikrama", label: "Parikrama & Walks" },
  { value: "experiences", label: "Experiences & Aartis" },
  { value: "ashrams", label: "Ashrams & Peaceful Spots" },
  { value: "markets", label: "Local Markets & Craft" },
  { value: "heritage", label: "Heritage & Culture" },
  { value: "day_trips", label: "Nearby Day Trips" },
];

export type DetailsKey = "temple" | ExploreCategory | "trusted";

export const DEFAULT_DETAILS: Record<DetailsKey, Record<string, unknown>> = {
  temple: {
    deity: "",
    sampradaya: "",
    prasadAndOfferings: "",
    phoneLocker: true,
    shoeStorage: true,
  },
  ghats: {
    snanAllowed: true,
    aartiTime: "",
    boatBoardingInfo: "",
    approxBoatFare: "",
    changingRooms: false,
    verifyLocally: true,
  },
  kunds: {
    snanAllowed: false,
    waterCondition: "",
    shadeAndSeating: "",
    partOfParikrama: "",
  },
  parikrama: {
    distanceKm: "",
    approxDuration: "",
    startPoint: "",
    endPoint: "",
    barefootRule: "",
    eRickshawAvailable: false,
  },
  experiences: {
    scheduleType: "daily",
    eventTime: "",
    duration: "",
    freeViewpointTip: "",
    bookingRequired: false,
  },
  ashrams: {
    quietHours: "",
    kirtanOrSatsangTime: "",
    overnightStayAvailable: false,
    dressCode: "",
  },
  markets: {
    knownFor: "",
    openDays: "",
    peakHours: "",
    bargainingTip: "",
    scamWatch: "",
  },
  heritage: {
    idealDuration: "",
    ticketDetails: "",
    lightShowTiming: "",
    bestWayToReach: "",
  },
  day_trips: {
    distanceFromCity: "",
    idealDuration: "",
    ticketDetails: "",
    bestWayToReach: "",
  },
  trusted: {
    trustedKind: "stay",
    priceRange: "",
    pureVeg: true,
    noOnionGarlic: false,
    whatsappNumber: "",
    familyRoomPolicy: "",
  },
};

export function resolveDetailsKey(
  placeType: PlaceType,
  exploreCategory?: string
): DetailsKey {
  if (placeType === "temple") return "temple";
  if (placeType === "trusted") return "trusted";
  if (
    exploreCategory &&
    EXPLORE_CATEGORIES.some((c) => c.value === exploreCategory)
  ) {
    return exploreCategory as ExploreCategory;
  }
  return "ghats";
}
