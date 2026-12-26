import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { uploadMediaToCloudinary } from "@/lib/cloudinary-upload";
import { DEFAULT_PLACE, DEFAULT_PLACE_ID } from "@/lib/places";
import {
  CityModerator,
  Destination,
  EarlyAccessEntry,
  ItineraryPlan,
  LocalPlace,
  LocalPlaceReview,
  Place,
  PlaceClaimSubmission,
  PlaceEvent,
  SavedItem,
  Temple,
  TempleGalleryVideo,
  TempleMediaItem,
  TempleReview,
  TempleSuggestion,
  TravelGuide,
} from "@/types";

export const COLLECTIONS = {
  places: "places",
  destinations: "destinations",
  temples: "temples",
  verifiedTemples: "verifiedTemples",
  localPlaces: "localPlaces",
  travelGuides: "travelGuides",
  events: "events",
  users: "users",
} as const;

let lastReadError: string | null = null;
export function getLastFirestoreError(): string | null {
  return lastReadError;
}

export async function fetchDestinations(): Promise<Destination[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.destinations));
    lastReadError = null;
    return snap.docs.map((d) => d.data() as Destination);
  } catch (err) {
    lastReadError = err instanceof Error ? err.message : "Failed to read destinations.";
    console.error("fetchDestinations error:", err);
    return [];
  }
}

export async function fetchDestinationBySlug(
  slug: string
): Promise<Destination | null> {
  try {
    const q = query(
      collection(db, COLLECTIONS.destinations),
      where("slug", "==", slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data() as Destination;
  } catch {
    return null;
  }
}

export function formatTempleDuration(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const v = typeof obj.value === "string" ? obj.value.trim() : "";
    const note = typeof obj.note === "string" ? obj.note.trim() : "";
    if (v && note) return `${v} — ${note}`;
    return v || note || null;
  }
  return null;
}

function pickLocalizedText(val: unknown, lang: "en" | "hi" = "en"): string {
  if (typeof val === "string") return val.trim();
  if (typeof val === "object" && val !== null) {
    const obj = val as Record<string, unknown>;
    const preferred = obj[lang];
    if (typeof preferred === "string" && preferred.trim()) return preferred.trim();
    const fallback = lang === "en" ? obj.hi : obj.en;
    if (typeof fallback === "string" && fallback.trim()) return fallback.trim();
  }
  return "";
}

function extractBilingualList(val: unknown): { en: string[]; hi: string[] } {
  const en: string[] = [];
  const hi: string[] = [];
  if (Array.isArray(val)) {
    for (const item of val) {
      if (typeof item === "string" && item.trim()) {
        en.push(item.trim());
      } else if (typeof item === "object" && item !== null) {
        const obj = item as Record<string, unknown>;
        if (typeof obj.en === "string" && obj.en.trim()) en.push(obj.en.trim());
        if (typeof obj.hi === "string" && obj.hi.trim()) hi.push(obj.hi.trim());
      }
    }
  } else if (typeof val === "object" && val !== null) {
    const obj = val as Record<string, unknown>;
    if (Array.isArray(obj.en)) {
      en.push(...obj.en.map((x) => String(x || "").trim()).filter(Boolean));
    }
    if (Array.isArray(obj.hi)) {
      hi.push(...obj.hi.map((x) => String(x || "").trim()).filter(Boolean));
    }
  }
  return { en, hi };
}

export function formatTempleBestTime(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.en === "string" && obj.en.trim()) return obj.en.trim();
    const season = pickLocalizedText(obj.season, "en");
    const timeOfDay = pickLocalizedText(obj.timeOfDay, "en");
    const parts = [
      typeof obj.recommendedSeason === "string" ? obj.recommendedSeason.trim() : "",
      typeof obj.recommendedSession === "string" ? obj.recommendedSession.trim() : "",
      typeof obj.recommendedArrival === "string" ? obj.recommendedArrival.trim() : "",
      season,
      timeOfDay,
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" • ");
    if (Array.isArray(obj.months) && obj.months.length > 0) {
      return `${obj.months[0]} – ${obj.months[obj.months.length - 1]}`;
    }
    const desc = pickLocalizedText(obj.description, "en");
    if (desc) return desc;
    if (typeof obj.reason === "string" && obj.reason.trim()) return obj.reason.trim();
    const note = pickLocalizedText(obj.note, "en");
    if (note) return note;
  }
  return null;
}

export function formatTempleCrowd(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.en === "string" && obj.en.trim()) return obj.en.trim();
    const parts = [
      typeof obj.weekends === "string" ? obj.weekends.trim() : "",
      typeof obj.festivals === "string" ? obj.festivals.trim() : "",
      typeof obj.recommendation === "string" ? obj.recommendation.trim() : "",
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" ");
    if (typeof obj.status === "string" && obj.status.trim()) return obj.status.trim();
  }
  return null;
}

export function formatTempleTransportPlace(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const name =
      (typeof obj.name === "string" && obj.name.trim()) ||
      (typeof obj.nearestMajorStation === "string" && obj.nearestMajorStation.trim()) ||
      (typeof obj.nearestStation === "string" && obj.nearestStation.trim()) ||
      (typeof obj.nearestMajorBusStation === "string" && obj.nearestMajorBusStation.trim()) ||
      (typeof obj.nearestBusPoint === "string" && obj.nearestBusPoint.trim()) ||
      (typeof obj.nearestAirport === "string" && obj.nearestAirport.trim()) ||
      (Array.isArray(obj.nearestAirports) && obj.nearestAirports.length > 0
        ? obj.nearestAirports.join(" / ")
        : "");
    const code =
      (typeof obj.code === "string" && obj.code.trim()) ||
      (typeof obj.stationCode === "string" && obj.stationCode.trim()) ||
      (typeof obj.airportCode === "string" && obj.airportCode.trim()) ||
      "";
    const distance =
      typeof obj.distance === "string" && obj.distance.trim()
        ? obj.distance.trim()
        : typeof obj.approxDistance === "string" && obj.approxDistance.trim()
          ? obj.approxDistance.trim()
          : typeof obj.approxDistanceKm === "number"
            ? `${obj.approxDistanceKm} km`
            : "";
    const alt =
      (typeof obj.alternative === "string" && obj.alternative.trim()) ||
      (typeof obj.otherAirport === "string" && obj.otherAirport.trim()) ||
      "";
    const note =
      (typeof obj.note === "string" && obj.note.trim()) ||
      (typeof obj.description === "string" && obj.description.trim()) ||
      "";
    const label = [
      name ? (code ? `${name} (${code})` : name) : "",
      distance,
      alt ? `Alt: ${alt}` : "",
    ]
      .filter(Boolean)
      .join(" • ");
    return label || note || null;
  }
  return null;
}

export function formatTempleTransportList(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (typeof item === "object" && item !== null) {
        const obj = item as Record<string, unknown>;
        const type = typeof obj.type === "string" ? obj.type.trim() : "";
        const desc = typeof obj.description === "string" ? obj.description.trim() : "";
        const fare = typeof obj.fare === "string" ? obj.fare.trim() : "";
        const main = [type, desc].filter(Boolean).join(": ");
        return fare ? `${main} (${fare})` : main;
      }
      return "";
    })
    .filter(Boolean);
}

export function formatTempleFacility(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "boolean") return val ? "Available" : "Not available";
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.display === "string" && obj.display.trim()) {
      return obj.display.trim();
    }
    const prefix =
      obj.available === true
        ? "Available"
        : obj.available === false
          ? "Not available"
          : "";
    const charges = typeof obj.charges === "string" ? obj.charges.trim() : "";
    const note =
      (typeof obj.note === "string" && obj.note.trim()) ||
      (typeof obj.description === "string" && obj.description.trim()) ||
      "";
    const parts = [prefix, charges, note].filter(Boolean);
    return parts.join(" — ") || null;
  }
  return null;
}

export function formatTemplePolicy(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const parts = [
      typeof obj.requirement === "string" ? obj.requirement.trim() : "",
      typeof obj.policy === "string" ? obj.policy.trim() : "",
      typeof obj.insideTemple === "string" ? `Inside: ${obj.insideTemple.trim()}` : "",
      typeof obj.outsideTemple === "string" ? `Outside: ${obj.outsideTemple.trim()}` : "",
      typeof obj.note === "string" ? obj.note.trim() : "",
    ].filter(Boolean);
    return parts.join(" ") || null;
  }
  return null;
}

export function formatNearbyPlacesList(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (typeof item === "object" && item !== null) {
        const obj = item as Record<string, unknown>;
        const name =
          (typeof obj.name === "string" && obj.name.trim()) ||
          (typeof obj.title === "string" && obj.title.trim()) ||
          (typeof obj.place === "string" && obj.place.trim()) ||
          "";
        const dist =
          typeof obj.distance === "string" && obj.distance.trim()
            ? obj.distance.trim()
            : "";
        const type =
          typeof obj.type === "string" && obj.type.trim()
            ? obj.type.trim()
            : "";
        const note =
          typeof obj.note === "string" && obj.note.trim()
            ? obj.note.trim()
            : "";
        const parts = [name, dist || type].filter(Boolean);
        return parts.join(" • ") || note;
      }
      return "";
    })
    .filter(Boolean);
}

function inferMediaType(url: string): "image" | "video" {
  const lower = url.toLowerCase();
  if (
    /\.(mp4|webm|ogg|mov|m4v)(\?|$)/.test(lower) ||
    lower.includes("youtube.com/") ||
    lower.includes("youtu.be/") ||
    lower.includes("vimeo.com/")
  ) {
    return "video";
  }
  return "image";
}

export function formatTempleGallery(val: unknown): TempleMediaItem[] {
  if (!Array.isArray(val)) return [];
  const out: TempleMediaItem[] = [];
  for (const item of val) {
    if (typeof item === "string" && item.trim()) {
      const url = item.trim();
      out.push({ url, type: inferMediaType(url) });
    } else if (typeof item === "object" && item !== null) {
      const obj = item as Record<string, unknown>;
      const url =
        (typeof obj.url === "string" && obj.url.trim()) ||
        (typeof obj.src === "string" && obj.src.trim()) ||
        "";
      if (!url) continue;
      const type =
        obj.type === "video" || obj.type === "image"
          ? obj.type
          : inferMediaType(url);
      const caption =
        typeof obj.caption === "string" && obj.caption.trim()
          ? obj.caption.trim()
          : undefined;
      out.push({ url, type, ...(caption ? { caption } : {}) });
    }
  }
  return out;
}

function normalizeTextField(value: unknown, fallback: string): string {
  if (typeof value === "string") return value.trim() || fallback;
  if (typeof value === "number") return String(value);
  if (typeof value === "object" && value !== null) {
    const obj = value as Record<string, unknown>;
    if (typeof obj.displayText === "string" && obj.displayText.trim()) return obj.displayText.trim();
    if (typeof obj.display === "string" && obj.display.trim()) return obj.display.trim();
    if (typeof obj.en === "string" && obj.en.trim()) return obj.en.trim();
    if (typeof obj.hi === "string" && obj.hi.trim()) return obj.hi.trim();
    if (typeof obj.label === "string" && obj.label.trim()) return obj.label.trim();
    if (typeof obj.text === "string" && obj.text.trim()) return obj.text.trim();
    if (typeof obj.note === "string" && obj.note.trim()) return obj.note.trim();
    if (obj.isFree === true || obj.amount === 0) return "Free";
    if (typeof obj.amount === "number") return `₹${obj.amount}`;
  }
  return fallback;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeTempleDoc(docId: string, raw: Record<string, any>): Temple {
  const isBilingual = typeof raw.name === "object" && raw.name !== null;
  const name = isBilingual
    ? raw.name.en || raw.name.hi || docId
    : raw.name || raw.templeName || docId;
  const description =
    typeof raw.shortDescription === "object" && raw.shortDescription !== null
      ? raw.shortDescription.en || raw.shortDescription.hi || ""
      : typeof raw.shortDescription === "string" && raw.shortDescription.trim()
        ? raw.shortDescription
        : typeof raw.description === "object" && raw.description !== null
          ? raw.description.en || raw.description.hi || ""
          : raw.description || "";
  const history =
    typeof raw.historyAndSignificance === "object" && raw.historyAndSignificance !== null
      ? raw.historyAndSignificance.en || raw.historyAndSignificance.hi || description
      : typeof raw.historyAndSignificance === "string"
        ? raw.historyAndSignificance
        : typeof raw.history === "object" && raw.history !== null
          ? raw.history.en || raw.history.hi || description
          : raw.history || description;

  const destination =
    raw.destination ||
    raw.destinationArea ||
    raw.city ||
    raw.location?.city ||
    "Vrindavan";

  const rawCitySlug =
    typeof raw.place_id === "string" && raw.place_id.trim()
      ? raw.place_id.trim().toLowerCase()
      : typeof raw.placeId === "string" && raw.placeId.trim()
        ? raw.placeId.trim().toLowerCase()
        : typeof raw.city === "string" && raw.city.trim()
          ? raw.city
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
          : DEFAULT_PLACE_ID;

  const seasonalArr = Array.isArray(raw.darshan?.seasonalTimings)
    ? raw.darshan.seasonalTimings
    : [];
  const summerEntry =
    seasonalArr.find(
      (s: { season?: string }) =>
        typeof s?.season === "string" && s.season.toLowerCase().includes("summer")
    ) || seasonalArr[0];
  const summerMorning =
    summerEntry?.morning ??
    raw.darshan?.seasonalTimings?.summer?.morning ??
    raw.darshan?.seasonalSchedules?.summer?.morning;
  const summerEvening =
    summerEntry?.evening ??
    raw.darshan?.seasonalTimings?.summer?.evening ??
    raw.darshan?.seasonalSchedules?.summer?.evening;
  const morningOpen = summerMorning?.open || summerMorning?.openingTime;
  const morningClose = summerMorning?.close || summerMorning?.closingTime;
  const eveningOpen = summerEvening?.open || summerEvening?.openingTime;
  const eveningClose = summerEvening?.close || summerEvening?.closingTime;

  // Support flat seasonalDarshanTimings format (e.g. winterMorning, winterAfternoon, winterEvening)
  const flatSeasonal =
    raw.seasonalDarshanTimings && typeof raw.seasonalDarshanTimings === "object"
      ? raw.seasonalDarshanTimings
      : null;
  const flatMorning =
    flatSeasonal?.summerMorning ||
    flatSeasonal?.winterMorning ||
    flatSeasonal?.morning ||
    "";
  const flatEvening = [
    flatSeasonal?.summerAfternoon || flatSeasonal?.winterAfternoon || flatSeasonal?.afternoon,
    flatSeasonal?.summerEvening || flatSeasonal?.winterEvening || flatSeasonal?.evening,
  ]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(" | ");
  const flatWinterMorning = flatSeasonal?.winterMorning || flatMorning;
  const flatWinterEvening =
    [flatSeasonal?.winterAfternoon, flatSeasonal?.winterEvening]
      .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
      .join(" | ") || flatEvening;

  const morningTiming =
    raw.morningTiming ||
    (morningOpen && morningClose
      ? `${morningOpen} – ${morningClose}`
      : flatMorning || "Confirm locally");
  const eveningTiming =
    raw.eveningTiming ||
    (eveningOpen && eveningClose
      ? `${eveningOpen} – ${eveningClose}`
      : flatEvening || "Confirm locally");

  const parsedRules = extractBilingualList(
    Array.isArray(raw.templeRules) && raw.templeRules.length > 0
      ? raw.templeRules
      : raw.visitorPolicies?.generalRules
  );
  const parsedTips = extractBilingualList(raw.visitorTips);
  const visitorTips = parsedTips.en;

  const rawVerStatus = String(
    raw.verificationStatus ||
      (typeof raw.verification === "string" ? raw.verification : raw.verification?.status) ||
      raw.verificationMetadata?.status ||
      "verified"
  ).toLowerCase();
  const verificationStatus: Temple["verificationStatus"] =
    rawVerStatus.includes("verified") && !rawVerStatus.includes("unverified")
      ? "verified"
      : rawVerStatus === "sample"
        ? "sample"
        : "unverified";

  const scheduleNote = normalizeTextField(
    raw.darshan?.scheduleNote ?? flatSeasonal?.timingNote,
    ""
  );
  const timingsBreakdown = Array.isArray(raw.timingsBreakdown)
    ? raw.timingsBreakdown
    : seasonalArr.length > 0
      ? seasonalArr.map(
          (s: {
            season?: string;
            morning?: { open?: string; close?: string; openingTime?: string; closingTime?: string };
            evening?: { open?: string; close?: string; openingTime?: string; closingTime?: string };
          }) => {
            const mo = s.morning?.open || s.morning?.openingTime;
            const mc = s.morning?.close || s.morning?.closingTime;
            const eo = s.evening?.open || s.evening?.openingTime;
            const ec = s.evening?.close || s.evening?.closingTime;
            return {
              season: s.season || "Schedule",
              morning: mo && mc ? `${mo} – ${mc}` : morningTiming,
              evening: eo && ec ? `${eo} – ${ec}` : eveningTiming,
              note: scheduleNote,
            };
          }
        )
      : flatSeasonal
        ? [
            {
              season: "Summer",
              morning: flatSeasonal.summerMorning || morningTiming,
              evening:
                [flatSeasonal.summerAfternoon, flatSeasonal.summerEvening]
                  .filter(Boolean)
                  .join(" | ") || eveningTiming,
              note: scheduleNote,
            },
            {
              season: "Winter",
              morning: flatWinterMorning,
              evening: flatWinterEvening,
              note: scheduleNote,
            },
          ]
        : [
            {
              season: "General Schedule",
              morning: morningTiming,
              evening: eveningTiming,
              note: scheduleNote,
            },
          ];

  return {
    id: raw.id || docId,
    place_id: rawCitySlug || DEFAULT_PLACE_ID,
    slug: raw.slug || raw.id || docId,
    name,
    destination,
    description,
    history,
    image:
      raw.image ||
      raw.media?.coverImage ||
      raw.media?.coverImageUrl ||
      (raw.mandirCoverImage?.url && String(raw.mandirCoverImage.url).trim()) ||
      "/images/temples/banke-bihari.svg",
    gallery: formatTempleGallery(raw.gallery ?? raw.media?.gallery),
    morningTiming,
    eveningTiming,
    bestVisitingTime:
      formatTempleBestTime(raw.bestVisitingTime ?? raw.visitGuide?.bestVisitingTime) ||
      "Morning or Evening Aarti",
    entryFee: normalizeTextField(
      raw.entryFee ?? raw.visitorInformation?.entryFee,
      "Free"
    ),
    category: normalizeTextField(
      raw.category || raw.templeType || raw.identity?.type?.replace(/_/g, " "),
      "Krishna Temple"
    ),
    attractionCategory:
      raw.attractionCategory ||
      raw.exploreCategory ||
      (Array.isArray(raw.categories) ? raw.categories[0] : null) ||
      "Temples",
    verificationStatus,
    lastUpdated: raw.lastUpdated || null,
    timingsBreakdown,
    aartiInfo: Array.isArray(raw.aartiInfo)
      ? raw.aartiInfo
      : Array.isArray(raw.aartiAndRituals)
        ? raw.aartiAndRituals.map((a: { name?: string; time?: string; description?: string }) => ({
            name: a.name || "Aarti",
            timing: a.time || "See temple schedule",
            description: a.description || "",
          }))
        : Array.isArray(raw.aartiSchedule)
          ? raw.aartiSchedule.map((a: { name?: string; time?: string; timing?: string; description?: string }) => ({
              name: a.name || "Aarti",
              timing: a.time || a.timing || "See temple schedule",
              description: a.description || "",
            }))
          : [],
    templeRules: parsedRules.en,
    visitorTips,
    nearbyPlaces: formatNearbyPlacesList(raw.nearbyPlaces),
    distancesFromNearby: Array.isArray(raw.distancesFromNearby)
      ? raw.distancesFromNearby
      : Array.isArray(raw.distances)
        ? raw.distances.map(
            (d: { place?: string; distance?: string | null; estimatedTime?: string | null }) => ({
              place: d.place || "Nearby",
              distance: d.distance || "—",
              estimatedTime: d.estimatedTime || "Confirm locally",
            })
          )
        : [],
    mapQuery:
      raw.mapQuery ||
      raw.googleMapsQuery ||
      raw.location?.googleMapsQuery ||
      raw.location?.address ||
      `${name} ${destination}`,
    latitude:
      typeof raw.latitude === "number"
        ? raw.latitude
        : typeof raw.location?.latitude === "number"
          ? raw.location.latitude
          : null,
    longitude:
      typeof raw.longitude === "number"
        ? raw.longitude
        : typeof raw.location?.longitude === "number"
          ? raw.location.longitude
          : null,
    isPopular: raw.isPopular ?? raw.metadata?.isFeatured ?? false,
    placeType:
      raw.placeType === "temple" ||
      raw.placeType === "explore" ||
      raw.placeType === "trusted"
        ? raw.placeType
        : "temple",
    exploreCategory:
      typeof raw.exploreCategory === "string" && raw.exploreCategory.trim()
        ? raw.exploreCategory.trim()
        : undefined,
    details:
      raw.details && typeof raw.details === "object"
        ? (raw.details as Record<string, unknown>)
        : undefined,
    bestTimeOfDay:
      typeof raw.bestTimeOfDay === "string" ? raw.bestTimeOfDay : undefined,
    crowdLevel:
      typeof raw.crowdLevel === "string" ? raw.crowdLevel : undefined,
    fellowNotes: Array.isArray(raw.fellowNotes)
      ? raw.fellowNotes.map(String).filter(Boolean)
      : undefined,
    badges: Array.isArray(raw.badges)
      ? raw.badges.map(String).filter(Boolean)
      : undefined,
    verifiedBy:
      raw.verifiedBy === "team" ||
      raw.verifiedBy === "fellow" ||
      raw.verifiedBy === "none"
        ? raw.verifiedBy
        : undefined,
    visitGuide: raw.visitGuide
      ? {
          recommendedDuration: formatTempleDuration(raw.visitGuide.recommendedDuration),
          bestVisitingTime: formatTempleBestTime(raw.visitGuide.bestVisitingTime),
          crowdInformation:
            raw.visitGuide.crowdDescription && raw.visitGuide.crowdLevel
              ? `${raw.visitGuide.crowdLevel} — ${raw.visitGuide.crowdDescription}`
              : formatTempleCrowd(
                  raw.visitGuide.crowdInformation ??
                    raw.visitGuide.crowdDescription ??
                    raw.visitGuide.crowdLevel
                ),
          firstTimeVisitorGuide: Array.isArray(raw.visitGuide.firstTimeVisitorGuide)
            ? raw.visitGuide.firstTimeVisitorGuide
            : Array.isArray(raw.visitGuide.visitorTips)
              ? raw.visitGuide.visitorTips
              : [],
          familyTips: Array.isArray(raw.visitGuide.familyTips)
            ? raw.visitGuide.familyTips
            : [],
          elderlyVisitorTips: Array.isArray(raw.visitGuide.elderlyVisitorTips)
            ? raw.visitGuide.elderlyVisitorTips
            : [],
        }
      : undefined,
    howToReach: raw.howToReach
      ? {
          nearestRailwayStation: formatTempleTransportPlace(
            raw.howToReach.nearestRailwayStation ??
              raw.howToReach.byRail ??
              raw.howToReach.rail
          ),
          nearestBusStand: formatTempleTransportPlace(
            raw.howToReach.nearestBusStand ??
              raw.howToReach.byBus ??
              raw.howToReach.bus
          ),
          airport: formatTempleTransportPlace(
            raw.howToReach.airport ??
              raw.howToReach.byAir ??
              raw.howToReach.air
          ),
          localTransport:
            formatTempleTransportList(raw.howToReach.localTransport).length > 0
              ? formatTempleTransportList(raw.howToReach.localTransport)
              : typeof raw.howToReach.localTransport === "string" &&
                  raw.howToReach.localTransport.trim()
                ? [raw.howToReach.localTransport.trim()]
                : raw.howToReach.byRoad?.description
                  ? [String(raw.howToReach.byRoad.description)]
                  : [],
          parkingInformation: formatTempleFacility(
            raw.howToReach.parkingInformation ?? raw.howToReach.parking
          ),
          directionsUrl:
            typeof raw.howToReach.directionsUrl === "string"
              ? raw.howToReach.directionsUrl
              : typeof raw.location?.googleMapsUrl === "string"
                ? raw.location.googleMapsUrl
                : null,
        }
      : undefined,
    facilities: raw.facilities
      ? {
          drinkingWater: formatTempleFacility(raw.facilities.drinkingWater),
          toilets: formatTempleFacility(raw.facilities.toilets),
          footwearStorage: formatTempleFacility(
            raw.facilities.footwearStorage ??
              raw.facilities.footwearStand ??
              raw.facilities.footwear
          ),
          wheelchairAccess: formatTempleFacility(
            raw.facilities.wheelchairAccess ??
              raw.facilities.wheelchairAccessibility ??
              raw.facilities.wheelchair
          ),
          seating: formatTempleFacility(raw.facilities.seating),
          cloakroom: formatTempleFacility(raw.facilities.cloakroom),
        }
      : undefined,
    visitorPolicies: raw.visitorPolicies
      ? {
          photography: formatTemplePolicy(raw.visitorPolicies.photography),
          mobilePhones: formatTemplePolicy(raw.visitorPolicies.mobilePhones),
          dressCode: formatTemplePolicy(raw.visitorPolicies.dressCode),
          luggageRestrictions: formatTemplePolicy(
            raw.visitorPolicies.luggageRestrictions ?? raw.visitorPolicies.luggage
          ),
        }
      : undefined,
    verification:
      (raw.verification && typeof raw.verification === "object") ||
      raw.verificationMetadata
        ? {
            status:
              raw.verification?.status === "verified" ||
              raw.verification?.status === "source_checked" ||
              raw.verification?.status === "needs_review" ||
              raw.verification?.status === "sample"
                ? raw.verification.status
                : String(raw.verificationMetadata?.status || "")
                      .toLowerCase()
                      .includes("verified")
                  ? "verified"
                  : "needs_review",
            lastVerifiedAt:
              raw.verification?.lastVerifiedAt ??
              raw.verificationMetadata?.lastVerified ??
              null,
            verifiedFields: Array.isArray(raw.verification?.verifiedFields)
              ? raw.verification.verifiedFields
              : Array.isArray(raw.verificationMetadata?.verifiedFields)
                ? raw.verificationMetadata.verifiedFields
                : [],
          }
        : undefined,
    translations:
      raw.translations && typeof raw.translations === "object"
        ? raw.translations
        : isBilingual
          ? {
              hi: {
                ...(raw.name?.hi ? { name: raw.name.hi } : {}),
                ...(raw.shortDescription?.hi
                  ? { description: raw.shortDescription.hi }
                  : raw.description?.hi
                    ? { description: raw.description.hi }
                    : {}),
                ...(raw.historyAndSignificance?.hi
                  ? { history: raw.historyAndSignificance.hi }
                  : raw.history?.hi
                    ? { history: raw.history.hi }
                    : {}),
                ...(parsedRules.hi.length > 0
                  ? { templeRules: parsedRules.hi }
                  : {}),
                ...(parsedTips.hi.length > 0
                  ? { visitorTips: parsedTips.hi }
                  : {}),
              },
            }
          : undefined,
  };
}

export async function fetchTemples(): Promise<Temple[]> {
  let templesErr: unknown = null;
  const [templesSnap, verifiedSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.temples)).catch((e) => {
      templesErr = e;
      return null;
    }),
    getDocs(collection(db, COLLECTIONS.verifiedTemples)).catch(() => null),
  ]);

  if (templesErr && !verifiedSnap) {
    lastReadError =
      templesErr instanceof Error ? templesErr.message : "Failed to read temples.";
    console.error("fetchTemples error:", templesErr);
    return [];
  }

  lastReadError = null;
  const map = new Map<string, Temple>();
  if (verifiedSnap) {
    verifiedSnap.docs.forEach((d) => {
      const normalized = normalizeTempleDoc(d.id, d.data());
      map.set(normalized.id, normalized);
    });
  }
  if (templesSnap) {
    templesSnap.docs.forEach((d) => {
      const normalized = normalizeTempleDoc(d.id, d.data());
      map.set(normalized.id, normalized);
    });
  }

  return Array.from(map.values());
}

export async function fetchTempleBySlug(slug: string): Promise<Temple | null> {
  try {
    const q = query(
      collection(db, COLLECTIONS.temples),
      where("slug", "==", slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      return normalizeTempleDoc(snap.docs[0].id, snap.docs[0].data());
    }

    // Fallback: lookup directly by doc ID in temples
    const directDoc = await getDoc(doc(db, COLLECTIONS.temples, slug));
    if (directDoc.exists()) {
      return normalizeTempleDoc(directDoc.id, directDoc.data());
    }

    // Fallback: check verifiedTemples collection
    const vq = query(
      collection(db, COLLECTIONS.verifiedTemples),
      where("slug", "==", slug),
      limit(1)
    );
    const vSnap = await getDocs(vq);
    if (!vSnap.empty) {
      return normalizeTempleDoc(vSnap.docs[0].id, vSnap.docs[0].data());
    }

    const vDirect = await getDoc(doc(db, COLLECTIONS.verifiedTemples, slug));
    if (vDirect.exists()) {
      return normalizeTempleDoc(vDirect.id, vDirect.data());
    }

    return null;
  } catch (err) {
    console.error("fetchTempleBySlug error:", err);
    return null;
  }
}

export async function fetchLocalPlaces(): Promise<LocalPlace[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.localPlaces));
    return snap.docs.map((d) => ({
      ...(d.data() as LocalPlace),
      id: (d.data() as LocalPlace).id || d.id,
    }));
  } catch {
    return [];
  }
}

export async function fetchLocalPlaceById(
  id: string
): Promise<LocalPlace | null> {
  try {
    const directDoc = await getDoc(doc(db, COLLECTIONS.localPlaces, id));
    if (directDoc.exists()) {
      const data = directDoc.data() as LocalPlace;
      return { ...data, id: data.id || directDoc.id };
    }
    const q = query(
      collection(db, COLLECTIONS.localPlaces),
      where("id", "==", id),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const data = snap.docs[0].data() as LocalPlace;
      return { ...data, id: data.id || snap.docs[0].id };
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchTravelGuides(): Promise<TravelGuide[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.travelGuides));
    return snap.docs.map((d) => d.data() as TravelGuide);
  } catch {
    return [];
  }
}

export async function fetchTravelGuideBySlug(
  slug: string
): Promise<TravelGuide | null> {
  try {
    const q = query(
      collection(db, COLLECTIONS.travelGuides),
      where("slug", "==", slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data() as TravelGuide;
  } catch {
    return null;
  }
}

export interface SeedResult {
  destinations: number;
  temples: number;
  verifiedTemples: number;
  localPlaces: number;
  travelGuides: number;
}

export async function getFirestoreCollectionCounts(): Promise<SeedResult> {
  const [d, t, vt, l, g] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.destinations)),
    getDocs(collection(db, COLLECTIONS.temples)),
    getDocs(collection(db, COLLECTIONS.verifiedTemples)),
    getDocs(collection(db, COLLECTIONS.localPlaces)),
    getDocs(collection(db, COLLECTIONS.travelGuides)),
  ]);
  return {
    destinations: d.size,
    temples: t.size,
    verifiedTemples: vt.size,
    localPlaces: l.size,
    travelGuides: g.size,
  };
}

// Per-user Saved Items & Itineraries in Firestore
export async function fetchUserSavedItems(uid: string): Promise<SavedItem[]> {
  const snap = await getDocs(
    collection(db, COLLECTIONS.users, uid, "savedItems")
  );
  return snap.docs.map((d) => d.data() as SavedItem);
}

export async function upsertUserSavedItem(
  uid: string,
  item: SavedItem
): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.users, uid, "savedItems", item.id), item);
}

export async function deleteUserSavedItem(
  uid: string,
  itemId: string
): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.users, uid, "savedItems", itemId));
}

export async function fetchUserItineraries(
  uid: string
): Promise<ItineraryPlan[]> {
  const snap = await getDocs(
    collection(db, COLLECTIONS.users, uid, "itineraries")
  );
  return snap.docs.map((d) => d.data() as ItineraryPlan);
}

export async function upsertUserItinerary(
  uid: string,
  plan: ItineraryPlan
): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.users, uid, "itineraries", plan.id), plan);
}

export async function deleteUserItinerary(
  uid: string,
  planId: string
): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.users, uid, "itineraries", planId));
}

// Admin CRUD Operations
export async function upsertDestination(dest: Destination): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.destinations, dest.id), dest);
}

export async function deleteDestination(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.destinations, id));
}

export async function upsertPlace(place: Place): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.places, place.id), place);
}

export async function deletePlace(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.places, id));
}

export async function fetchPlaces(): Promise<Place[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.places));
    if (snap.empty) return [DEFAULT_PLACE];
    return snap.docs.map((d) => {
      const data = d.data() as Partial<Place>;
      return {
        id: data.id || d.id,
        name: data.name || d.id,
        name_hi: data.name_hi || data.name || d.id,
        slug: data.slug || data.id || d.id,
        state: data.state || "",
        cover_image: data.cover_image || DEFAULT_PLACE.cover_image,
        lat: typeof data.lat === "number" ? data.lat : DEFAULT_PLACE.lat,
        lng: typeof data.lng === "number" ? data.lng : DEFAULT_PLACE.lng,
        zoom: typeof data.zoom === "number" ? data.zoom : DEFAULT_PLACE.zoom,
        is_active: data.is_active !== false,
        is_popular: Boolean(data.is_popular),
        hero_images: Array.isArray(data.hero_images) ? data.hero_images : undefined,
      };
    });
  } catch {
    return [DEFAULT_PLACE];
  }
}

export async function fetchPlaceBySlug(slug: string): Promise<Place | null> {
  const normalized = slug.trim().toLowerCase();
  const places = await fetchPlaces();
  return places.find((p) => p.slug.toLowerCase() === normalized) ?? null;
}

export async function fetchEvents(placeId?: string): Promise<PlaceEvent[]> {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.events));
    const list = snap.docs.map((d) => ({
      ...(d.data() as PlaceEvent),
      id: (d.data() as PlaceEvent).id || d.id,
    }));
    if (!placeId) return list;
    const norm = placeId.trim().toLowerCase();
    return list.filter((e) => (e.place_id || DEFAULT_PLACE_ID).toLowerCase() === norm);
  } catch {
    return [];
  }
}

export async function upsertEvent(event: PlaceEvent): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.events, event.id), event);
}

export async function deleteEvent(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.events, id));
}

export interface PlaceMigrationReport {
  targetPlaceId: string;
  createdDefaultPlace: boolean;
  updatedByCollection: Record<string, string[]>;
  timestamp: string;
}

const MIGRATABLE_COLLECTIONS = [
  COLLECTIONS.destinations,
  COLLECTIONS.temples,
  COLLECTIONS.verifiedTemples,
  COLLECTIONS.localPlaces,
  COLLECTIONS.travelGuides,
] as const;

export async function exportFirestoreBackup(): Promise<Record<string, unknown>> {
  const backup: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    collections: {},
  };
  const cols = backup.collections as Record<string, Array<{ id: string; data: unknown }>>;
  for (const colName of [
    COLLECTIONS.places,
    ...MIGRATABLE_COLLECTIONS,
    COLLECTIONS.events,
  ]) {
    try {
      const snap = await getDocs(collection(db, colName));
      cols[colName] = snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    } catch {
      cols[colName] = [];
    }
  }
  return backup;
}

export async function migrateAssignPlaceId(
  targetPlaceId: string = DEFAULT_PLACE_ID
): Promise<PlaceMigrationReport> {
  const report: PlaceMigrationReport = {
    targetPlaceId,
    createdDefaultPlace: false,
    updatedByCollection: {},
    timestamp: new Date().toISOString(),
  };

  // Ensure default place document exists
  const placeRef = doc(db, COLLECTIONS.places, targetPlaceId);
  const placeSnap = await getDoc(placeRef);
  if (!placeSnap.exists()) {
    await setDoc(placeRef, { ...DEFAULT_PLACE, id: targetPlaceId, slug: targetPlaceId });
    report.createdDefaultPlace = true;
  }

  for (const colName of MIGRATABLE_COLLECTIONS) {
    const snap = await getDocs(collection(db, colName));
    const updatedIds: string[] = [];
    let batch = writeBatch(db);
    let ops = 0;

    for (const d of snap.docs) {
      const data = d.data() as { place_id?: string };
      if (!data.place_id) {
        batch.set(d.ref, { place_id: targetPlaceId }, { merge: true });
        updatedIds.push(d.id);
        ops++;
        if (ops >= 400) {
          await batch.commit();
          batch = writeBatch(db);
          ops = 0;
        }
      }
    }
    if (ops > 0) {
      await batch.commit();
    }
    report.updatedByCollection[colName] = updatedIds;
  }

  return report;
}

export async function revertPlaceIdMigration(
  report: PlaceMigrationReport
): Promise<number> {
  let revertedCount = 0;
  for (const [colName, ids] of Object.entries(report.updatedByCollection)) {
    if (!ids.length) continue;
    let batch = writeBatch(db);
    let ops = 0;
    for (const id of ids) {
      batch.update(doc(db, colName, id), { place_id: deleteField() });
      revertedCount++;
      ops++;
      if (ops >= 400) {
        await batch.commit();
        batch = writeBatch(db);
        ops = 0;
      }
    }
    if (ops > 0) {
      await batch.commit();
    }
  }
  return revertedCount;
}

export async function upsertTemple(temple: Temple): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.temples, temple.id), temple);
}

export async function patchTempleFields(
  id: string,
  patch: Record<string, unknown>
): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.temples, id), patch, { merge: true });
}

export async function deleteTemple(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.temples, id));
}

export async function upsertLocalPlace(place: LocalPlace): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.localPlaces, place.id), place);
}

export async function deleteLocalPlace(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.localPlaces, id));
}

export async function upsertTravelGuide(guide: TravelGuide): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.travelGuides, guide.id), guide);
}

export async function deleteTravelGuide(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.travelGuides, id));
}

// Public Temple Reviews & Community Info
export async function fetchTempleReviews(
  templeId: string
): Promise<TempleReview[]> {
  try {
    const q = query(
      collection(db, COLLECTIONS.temples, templeId, "reviews"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        templeId,
        authorId: String(data.authorId || ""),
        authorName: String(data.authorName || "Devotee"),
        text: String(data.text || ""),
        tag: typeof data.tag === "string" ? data.tag : undefined,
        upvoterIds: Array.isArray(data.upvoterIds) ? data.upvoterIds : [],
        downvoterIds: Array.isArray(data.downvoterIds) ? data.downvoterIds : [],
        createdAt: String(data.createdAt || ""),
      };
    });
  } catch {
    return [];
  }
}

export async function addTempleReview(
  templeId: string,
  input: { authorId: string; authorName: string; text: string; tag?: string }
): Promise<TempleReview> {
  const payload = {
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, 80) || "Devotee",
    text: input.text.trim().slice(0, 1000),
    ...(input.tag ? { tag: input.tag } : {}),
    upvoterIds: [] as string[],
    downvoterIds: [] as string[],
    createdAt: new Date().toISOString(),
  };
  const refDoc = await addDoc(
    collection(db, COLLECTIONS.temples, templeId, "reviews"),
    payload
  );
  return {
    id: refDoc.id,
    templeId,
    ...payload,
  };
}

export async function voteTempleReview(
  templeId: string,
  reviewId: string,
  uid: string,
  vote: "up" | "down",
  currentUpvoters: string[],
  currentDownvoters: string[]
): Promise<void> {
  const reviewRef = doc(db, COLLECTIONS.temples, templeId, "reviews", reviewId);
  if (vote === "up") {
    const alreadyUp = currentUpvoters.includes(uid);
    await updateDoc(reviewRef, {
      upvoterIds: alreadyUp ? arrayRemove(uid) : arrayUnion(uid),
      ...(alreadyUp ? {} : { downvoterIds: arrayRemove(uid) }),
    });
  } else {
    const alreadyDown = currentDownvoters.includes(uid);
    await updateDoc(reviewRef, {
      downvoterIds: alreadyDown ? arrayRemove(uid) : arrayUnion(uid),
      ...(alreadyDown ? {} : { upvoterIds: arrayRemove(uid) }),
    });
  }
}

export async function deleteTempleReview(
  templeId: string,
  reviewId: string
): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.temples, templeId, "reviews", reviewId));
}

export async function fetchLocalPlaceReviews(
  placeId: string
): Promise<LocalPlaceReview[]> {
  try {
    const q = query(
      collection(db, COLLECTIONS.localPlaces, placeId, "reviews"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        placeId,
        authorId: String(data.authorId || ""),
        authorName: String(data.authorName || "Devotee"),
        text: String(data.text || ""),
        tag: typeof data.tag === "string" ? data.tag : undefined,
        rating:
          typeof data.rating === "number" && data.rating >= 1 && data.rating <= 5
            ? data.rating
            : undefined,
        upvoterIds: Array.isArray(data.upvoterIds) ? data.upvoterIds : [],
        downvoterIds: Array.isArray(data.downvoterIds) ? data.downvoterIds : [],
        createdAt: String(data.createdAt || ""),
      };
    });
  } catch {
    return [];
  }
}

export async function addLocalPlaceReview(
  placeId: string,
  input: {
    authorId: string;
    authorName: string;
    text: string;
    tag?: string;
    rating?: number;
  }
): Promise<LocalPlaceReview> {
  const payload = {
    authorId: input.authorId,
    authorName: input.authorName.trim().slice(0, 80) || "Devotee",
    text: input.text.trim().slice(0, 1000),
    ...(input.tag ? { tag: input.tag } : {}),
    ...(typeof input.rating === "number" && input.rating >= 1 && input.rating <= 5
      ? { rating: Math.round(input.rating) }
      : {}),
    upvoterIds: [] as string[],
    downvoterIds: [] as string[],
    createdAt: new Date().toISOString(),
  };
  const refDoc = await addDoc(
    collection(db, COLLECTIONS.localPlaces, placeId, "reviews"),
    payload
  );
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("teerthwise:reviews-updated", { detail: { placeId } })
    );
  }
  return {
    id: refDoc.id,
    placeId,
    ...payload,
  };
}

export async function voteLocalPlaceReview(
  placeId: string,
  reviewId: string,
  uid: string,
  vote: "up" | "down",
  currentUpvoters: string[],
  currentDownvoters: string[]
): Promise<void> {
  const reviewRef = doc(db, COLLECTIONS.localPlaces, placeId, "reviews", reviewId);
  if (vote === "up") {
    const alreadyUp = currentUpvoters.includes(uid);
    await updateDoc(reviewRef, {
      upvoterIds: alreadyUp ? arrayRemove(uid) : arrayUnion(uid),
      ...(alreadyUp ? {} : { downvoterIds: arrayRemove(uid) }),
    });
  } else {
    const alreadyDown = currentDownvoters.includes(uid);
    await updateDoc(reviewRef, {
      downvoterIds: alreadyDown ? arrayRemove(uid) : arrayUnion(uid),
      ...(alreadyDown ? {} : { upvoterIds: arrayRemove(uid) }),
    });
  }
}

export interface PaginatedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * True Firestore cursor-based pagination (no composite index required).
 * Reads at most `pageSize + 1` documents per request to detect `hasMore`.
 */
export async function fetchTemplesPage(options?: {
  pageSize?: number;
  cursorId?: string | null;
}): Promise<PaginatedResult<Temple>> {
  const pageSize = options?.pageSize ?? 9;
  const cursorId = options?.cursorId ?? null;
  const colRef = collection(db, COLLECTIONS.temples);
  const q = cursorId
    ? query(colRef, orderBy(documentId()), startAfter(cursorId), limit(pageSize + 1))
    : query(colRef, orderBy(documentId()), limit(pageSize + 1));

  const snap = await getDocs(q);
  const docs = snap.docs;
  const hasMore = docs.length > pageSize;
  const slice = hasMore ? docs.slice(0, pageSize) : docs;
  const items = slice.map((d) => normalizeTempleDoc(d.id, d.data()));
  const nextCursor = hasMore ? slice[slice.length - 1]?.id ?? null : null;
  return { items, nextCursor, hasMore };
}

export async function fetchLocalPlacesPage(options?: {
  pageSize?: number;
  cursorId?: string | null;
}): Promise<PaginatedResult<LocalPlace>> {
  const pageSize = options?.pageSize ?? 9;
  const cursorId = options?.cursorId ?? null;
  const colRef = collection(db, COLLECTIONS.localPlaces);
  const q = cursorId
    ? query(colRef, orderBy(documentId()), startAfter(cursorId), limit(pageSize + 1))
    : query(colRef, orderBy(documentId()), limit(pageSize + 1));

  const snap = await getDocs(q);
  const docs = snap.docs;
  const hasMore = docs.length > pageSize;
  const slice = hasMore ? docs.slice(0, pageSize) : docs;
  const items = slice.map((d) => {
    const raw = d.data() as Record<string, unknown>;
    return {
      ...raw,
      id: String(raw.id || d.id),
    } as LocalPlace;
  });
  const nextCursor = hasMore ? slice[slice.length - 1]?.id ?? null : null;
  return { items, nextCursor, hasMore };
}

export async function deleteLocalPlaceReview(
  placeId: string,
  reviewId: string
): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.localPlaces, placeId, "reviews", reviewId));
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("teerthwise:reviews-updated", { detail: { placeId } })
    );
  }
}

async function compressImageToDataUrl(file: File, maxWidth = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadCoverImage(
  file: File,
  folder: "destinations" | "temples" | "local-places" | "guides" = "temples"
): Promise<{ url: string; viaFallback: boolean }> {
  // 1. Primary: Cloudinary signed upload (fast CDN URL)
  try {
    const result = await uploadMediaToCloudinary(file, folder);
    return { url: result.url, viaFallback: false };
  } catch (cloudErr) {
    console.warn("Cloudinary upload unavailable, trying Firebase Storage:", cloudErr);
  }

  // 2. Fallback: Firebase Storage
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return { url, viaFallback: false };
  } catch {
    // 3. Final fallback: compress image locally to Data URL
    const dataUrl = await compressImageToDataUrl(file);
    return { url: dataUrl, viaFallback: true };
  }
}

export async function clearCollection(
  colName: keyof typeof COLLECTIONS
): Promise<void> {
  const snap = await getDocs(collection(db, COLLECTIONS[colName]));
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

function mapGalleryVideoDoc(id: string, data: Record<string, unknown>): TempleGalleryVideo {
  return {
    id,
    type: "video",
    platform: data.platform === "instagram" ? "instagram" : "youtube",
    kind:
      data.kind === "reel" ||
      data.kind === "post" ||
      data.kind === "short" ||
      data.kind === "video"
        ? data.kind
        : undefined,
    title: String(data.title || "Temple Video"),
    url: String(data.url || ""),
    embedId: String(data.embedId || ""),
    thumbnailUrl:
      typeof data.thumbnailUrl === "string" && data.thumbnailUrl.trim()
        ? data.thumbnailUrl.trim()
        : null,
    caption: typeof data.caption === "string" ? data.caption : undefined,
    creatorCredit:
      typeof data.creatorCredit === "string" ? data.creatorCredit : undefined,
    aspectRatio: data.aspectRatio === "9:16" ? "9:16" : "16:9",
    displayOrder: typeof data.displayOrder === "number" ? data.displayOrder : 1,
    isPublished: Boolean(data.isPublished),
    createdAt: typeof data.createdAt === "string" ? data.createdAt : null,
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : null,
  };
}

export async function fetchPublishedTempleVideos(
  templeId: string
): Promise<TempleGalleryVideo[]> {
  try {
    const q = query(
      collection(db, COLLECTIONS.temples, templeId, "galleryVideos"),
      where("isPublished", "==", true)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapGalleryVideoDoc(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch {
    return [];
  }
}

export async function fetchAllTempleVideos(
  templeId: string
): Promise<TempleGalleryVideo[]> {
  try {
    const snap = await getDocs(
      collection(db, COLLECTIONS.temples, templeId, "galleryVideos")
    );
    return snap.docs
      .map((d) => mapGalleryVideoDoc(d.id, d.data()))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch {
    return [];
  }
}

export async function upsertTempleGalleryVideo(
  templeId: string,
  video: TempleGalleryVideo
): Promise<void> {
  await setDoc(
    doc(db, COLLECTIONS.temples, templeId, "galleryVideos", video.id),
    video
  );
}

export async function deleteTempleGalleryVideo(
  templeId: string,
  videoId: string
): Promise<void> {
  await deleteDoc(
    doc(db, COLLECTIONS.temples, templeId, "galleryVideos", videoId)
  );
}

// Early Access Waitlist
export async function submitEarlyAccessSignup(input: {
  name: string;
  email: string;
}): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const docId = email.replace(/[^a-z0-9._-]/g, "_");
  await setDoc(doc(db, "earlyAccessWaitlist", docId), {
    name: input.name.trim().slice(0, 100),
    email: email.slice(0, 160),
    createdAt: new Date().toISOString(),
  });
}

export async function fetchEarlyAccessSignups(): Promise<EarlyAccessEntry[]> {
  try {
    const q = query(
      collection(db, "earlyAccessWaitlist"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ""),
        email: String(data.email || ""),
        createdAt: String(data.createdAt || ""),
      };
    });
  } catch {
    return [];
  }
}

// ---------- Community Suggestions, Owner Claims & TeerthWise Fellows ----------

function safeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || `item-${Date.now()}`;
}

export async function submitTempleSuggestion(
  input: Omit<TempleSuggestion, "id" | "status" | "createdAt" | "reviewedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "temple_suggestions"), {
    ...input,
    status: "pending",
    createdAt: new Date().toISOString(),
    reviewedAt: null,
  });
  return ref.id;
}

export async function fetchTempleSuggestions(): Promise<TempleSuggestion[]> {
  try {
    const q = query(
      collection(db, "temple_suggestions"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<TempleSuggestion, "id">),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

export async function fetchMyTempleSuggestions(
  uid: string
): Promise<TempleSuggestion[]> {
  try {
    const q = query(
      collection(db, "temple_suggestions"),
      where("submittedByUid", "==", uid)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<TempleSuggestion, "id">),
        id: d.id,
      }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch {
    return [];
  }
}

export async function updateTempleSuggestionStatus(
  id: string,
  status: "approved" | "rejected"
): Promise<void> {
  await updateDoc(doc(db, "temple_suggestions", id), {
    status,
    reviewedAt: new Date().toISOString(),
  });
}

export async function approveTempleSuggestion(
  suggestion: TempleSuggestion
): Promise<void> {
  const now = new Date().toISOString().split("T")[0];
  if (suggestion.kind === "destination") {
    const id = `${safeSlug(suggestion.templeName)}-${suggestion.place_id}`;
    const newDest: Destination = {
      id,
      place_id: suggestion.place_id,
      slug: id,
      name: suggestion.templeName,
      tagline: suggestion.destination || suggestion.place_id,
      description:
        suggestion.rulesNote ||
        suggestion.sourceNote ||
        `${suggestion.templeName} in ${suggestion.destination || suggestion.place_id}.`,
      history: suggestion.rulesNote || "",
      image: "/images/hero-braj.svg",
      attractionCount: 0,
      bestTimeToVisit: suggestion.morningTiming || "October to March",
      nearestRailStation: suggestion.phoneLockerNote || "",
      distanceFromMathura: "",
      highlights: [],
      mapQuery: `${suggestion.templeName} ${suggestion.destination || suggestion.place_id}`,
      featuredCategories: [],
    };
    await setDoc(doc(db, COLLECTIONS.destinations, id), newDest);
    await updateTempleSuggestionStatus(suggestion.id, "approved");
    return;
  }
  if (suggestion.kind === "edit" && suggestion.templeId) {
    const patch: Record<string, unknown> = {
      lastUpdated: now,
    };
    if (suggestion.morningTiming) patch.morningTiming = suggestion.morningTiming;
    if (suggestion.eveningTiming) patch.eveningTiming = suggestion.eveningTiming;
    if (suggestion.rulesNote) {
      patch.templeRules = suggestion.rulesNote
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (suggestion.phoneLockerNote) {
      patch["visitorPolicies.mobilePhones"] = suggestion.phoneLockerNote;
      patch["facilities.cloakroom"] = suggestion.phoneLockerNote;
    }
    await updateDoc(doc(db, COLLECTIONS.temples, suggestion.templeId), patch);
  } else {
    const id = `${safeSlug(suggestion.templeName)}-${suggestion.place_id}`;
    const newTemple: Temple = {
      id,
      place_id: suggestion.place_id,
      slug: id,
      name: suggestion.templeName,
      destination: suggestion.destination || suggestion.place_id,
      description: `${suggestion.templeName} in ${suggestion.destination || suggestion.place_id}. Submitted via community suggestion.`,
      history: `${suggestion.templeName} in ${suggestion.destination || suggestion.place_id}.`,
      image: "/images/temples/banke-bihari.svg",
      morningTiming: suggestion.morningTiming || "Confirm locally",
      eveningTiming: suggestion.eveningTiming || "Confirm locally",
      bestVisitingTime: "Morning or Evening",
      entryFee: "Free",
      category: "Hindu Temple",
      attractionCategory: "Temples",
      verificationStatus: "verified",
      lastUpdated: now,
      timingsBreakdown: [
        {
          season: "Summer",
          morning: suggestion.morningTiming || "Confirm locally",
          evening: suggestion.eveningTiming || "Confirm locally",
          note: suggestion.sourceNote || "",
        },
        {
          season: "Winter",
          morning: suggestion.winterMorningTiming || suggestion.morningTiming || "Confirm locally",
          evening: suggestion.winterEveningTiming || suggestion.eveningTiming || "Confirm locally",
          note: suggestion.sourceNote || "",
        },
      ],
      aartiInfo: [],
      templeRules: suggestion.rulesNote
        ? suggestion.rulesNote.split("\n").map((s) => s.trim()).filter(Boolean)
        : [],
      visitorTips: [],
      nearbyPlaces: [],
      distancesFromNearby: [],
      mapQuery: `${suggestion.templeName} ${suggestion.destination}`,
      isPopular: false,
      visitorPolicies: suggestion.phoneLockerNote
        ? {
            photography: null,
            mobilePhones: suggestion.phoneLockerNote,
            dressCode: null,
            luggageRestrictions: null,
          }
        : undefined,
      verification: {
        status: "verified",
        lastVerifiedAt: now,
        verifiedFields: ["community_submission"],
      },
    };
    await setDoc(doc(db, COLLECTIONS.temples, id), newTemple);
  }
  await updateTempleSuggestionStatus(suggestion.id, "approved");
}

export async function submitPlaceClaim(
  input: Omit<PlaceClaimSubmission, "id" | "status" | "createdAt" | "reviewedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, "place_claims"), {
    ...input,
    status: "pending",
    createdAt: new Date().toISOString(),
    reviewedAt: null,
  });
  return ref.id;
}

export async function fetchPlaceClaims(): Promise<PlaceClaimSubmission[]> {
  try {
    const q = query(
      collection(db, "place_claims"),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<PlaceClaimSubmission, "id">),
      id: d.id,
    }));
  } catch {
    return [];
  }
}

export async function fetchMyPlaceClaims(
  uid: string
): Promise<PlaceClaimSubmission[]> {
  try {
    const q = query(
      collection(db, "place_claims"),
      where("submittedByUid", "==", uid)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        ...(d.data() as Omit<PlaceClaimSubmission, "id">),
        id: d.id,
      }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch {
    return [];
  }
}

export async function updatePlaceClaimStatus(
  id: string,
  status: "approved" | "rejected"
): Promise<void> {
  await updateDoc(doc(db, "place_claims", id), {
    status,
    reviewedAt: new Date().toISOString(),
  });
}

export async function approvePlaceClaim(
  claim: PlaceClaimSubmission
): Promise<void> {
  const now = new Date().toISOString().split("T")[0];
  const targetId =
    claim.existingPlaceId ||
    `${safeSlug(claim.businessName)}-${claim.place_id}`;

  const listing: LocalPlace = {
    id: targetId,
    place_id: claim.place_id,
    name: claim.businessName,
    category: claim.category,
    destination: claim.destination || claim.place_id,
    location: claim.address,
    description: claim.description || `${claim.category} in ${claim.destination}.`,
    image: claim.photoUrls?.[0] || "/images/local-places/sattvic-bhoj.svg",
    gallery: (claim.photoUrls || []).map((url) => ({
      url,
      type: /\.(mp4|webm|mov|m3u8)(\?|$)/i.test(url) || url.includes("/video/upload/")
        ? "video"
        : "image",
      caption: claim.businessName,
    })),
    priceRange: claim.priceRange || "Confirm directly",
    openingHours: claim.openingHours || "Confirm directly",
    contactPlaceholder: claim.whatsappNumber || "",
    rating: 0,
    verificationStatus: "verified",
    highlights: [
      ...(claim.pureVegConfirmed ? ["Pure Veg"] : []),
      ...(claim.noOnionGarlic ? ["No Onion / Garlic"] : []),
      ...(claim.roomsSummary ? [claim.roomsSummary] : []),
    ],
    mapQuery: `${claim.businessName} ${claim.address || claim.destination}`,
    trustNote: {
      verifiedAt: now,
      verifiedMethod: "Owner claim reviewed via WhatsApp / phone",
      pureVegConfirmed: claim.pureVegConfirmed,
      noOnionGarlic: claim.noOnionGarlic,
      familyRoomPolicy: claim.roomsSummary || null,
      note: null,
    },
  };

  await setDoc(doc(db, COLLECTIONS.localPlaces, targetId), listing, {
    merge: true,
  });
  await updatePlaceClaimStatus(claim.id, "approved");
}

export async function fetchCityModerators(): Promise<CityModerator[]> {
  try {
    const snap = await getDocs(collection(db, "city_moderators"));
    return snap.docs.map((d) => ({
      ...(d.data() as Omit<CityModerator, "uid">),
      uid: d.id,
    }));
  } catch {
    return [];
  }
}

export async function fetchMyCityModerator(
  uid: string
): Promise<CityModerator | null> {
  try {
    const snap = await getDoc(doc(db, "city_moderators", uid));
    if (!snap.exists()) return null;
    return {
      ...(snap.data() as Omit<CityModerator, "uid">),
      uid: snap.id,
    };
  } catch {
    return null;
  }
}

export async function upsertCityModerator(
  moderator: CityModerator
): Promise<void> {
  await setDoc(doc(db, "city_moderators", moderator.uid.trim()), {
    name: moderator.name.trim(),
    email: moderator.email.trim().toLowerCase(),
    role: "city_moderator",
    assignedCityIds: moderator.assignedCityIds,
    isActive: moderator.isActive,
    createdAt: moderator.createdAt || new Date().toISOString(),
  });
}

export async function deleteCityModerator(uid: string): Promise<void> {
  await deleteDoc(doc(db, "city_moderators", uid));
}
