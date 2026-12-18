import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import {
  Destination,
  ItineraryPlan,
  LocalPlace,
  SavedItem,
  Temple,
  TempleReview,
  TravelGuide,
} from "@/types";

export const COLLECTIONS = {
  destinations: "destinations",
  temples: "temples",
  verifiedTemples: "verifiedTemples",
  localPlaces: "localPlaces",
  travelGuides: "travelGuides",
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

export function formatTempleBestTime(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
    if (typeof obj.en === "string" && obj.en.trim()) return obj.en.trim();
    const parts = [
      typeof obj.recommendedSeason === "string" ? obj.recommendedSeason.trim() : "",
      typeof obj.recommendedSession === "string" ? obj.recommendedSession.trim() : "",
      typeof obj.recommendedArrival === "string" ? obj.recommendedArrival.trim() : "",
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" • ");
    if (typeof obj.reason === "string" && obj.reason.trim()) return obj.reason.trim();
    if (typeof obj.note === "string" && obj.note.trim()) return obj.note.trim();
  }
  return null;
}

export function formatTempleCrowd(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.trim() || null;
  if (typeof val === "object") {
    const obj = val as Record<string, unknown>;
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
    const name = typeof obj.name === "string" ? obj.name.trim() : "";
    const code = typeof obj.code === "string" ? obj.code.trim() : "";
    const distance = typeof obj.distance === "string" ? obj.distance.trim() : "";
    const alt = typeof obj.alternative === "string" ? obj.alternative.trim() : "";
    const note = typeof obj.note === "string" ? obj.note.trim() : "";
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
    const prefix =
      obj.available === true
        ? "Available"
        : obj.available === false
          ? "Not available"
          : "";
    const charges = typeof obj.charges === "string" ? obj.charges.trim() : "";
    const note = typeof obj.note === "string" ? obj.note.trim() : "";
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

function normalizeTextField(value: unknown, fallback: string): string {
  if (typeof value === "string") return value.trim() || fallback;
  if (typeof value === "number") return String(value);
  if (typeof value === "object" && value !== null) {
    const obj = value as Record<string, unknown>;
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
function normalizeTempleDoc(docId: string, raw: Record<string, any>): Temple {
  const isBilingual = typeof raw.name === "object" && raw.name !== null;
  const name = isBilingual ? raw.name.en || raw.name.hi || docId : raw.name || docId;
  const description =
    typeof raw.shortDescription === "object" && raw.shortDescription !== null
      ? raw.shortDescription.en || raw.shortDescription.hi || ""
      : typeof raw.description === "object" && raw.description !== null
        ? raw.description.en || raw.description.hi || ""
        : raw.description || "";
  const history =
    typeof raw.description === "object" && raw.description !== null
      ? raw.description.en || raw.description.hi || description
      : raw.history || description;

  const destination =
    raw.destination || raw.location?.city || "Vrindavan";

  const summerMorning = raw.darshan?.seasonalSchedules?.summer?.morning;
  const summerEvening = raw.darshan?.seasonalSchedules?.summer?.evening;
  const morningTiming =
    raw.morningTiming ||
    (summerMorning?.openingTime && summerMorning?.closingTime
      ? `${summerMorning.openingTime} – ${summerMorning.closingTime}`
      : "Confirm locally");
  const eveningTiming =
    raw.eveningTiming ||
    (summerEvening?.openingTime && summerEvening?.closingTime
      ? `${summerEvening.openingTime} – ${summerEvening.closingTime}`
      : "Confirm locally");

  const visitorTips: string[] = Array.isArray(raw.visitorTips)
    ? raw.visitorTips
    : Array.isArray(raw.visitorTips?.en)
      ? raw.visitorTips.en
      : [];

  return {
    id: raw.id || docId,
    slug: raw.slug || raw.id || docId,
    name,
    destination,
    description,
    history,
    image:
      raw.image ||
      raw.media?.coverImage ||
      "/images/temples/banke-bihari.svg",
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
      raw.category || raw.identity?.type?.replace(/_/g, " "),
      "Krishna Temple"
    ),
    attractionCategory: raw.attractionCategory || "Temples",
    verificationStatus: raw.verificationStatus || "verified",
    lastUpdated: raw.lastUpdated || null,
    timingsBreakdown: Array.isArray(raw.timingsBreakdown)
      ? raw.timingsBreakdown
      : [
          {
            season: "General Schedule",
            morning: morningTiming,
            evening: eveningTiming,
            note: raw.darshan?.scheduleNote || "Confirm locally before visiting.",
          },
        ],
    aartiInfo: Array.isArray(raw.aartiInfo)
      ? raw.aartiInfo
      : Array.isArray(raw.aartiAndRituals)
        ? raw.aartiAndRituals.map((a: { name?: string; time?: string; description?: string }) => ({
            name: a.name || "Aarti",
            timing: a.time || "See temple schedule",
            description: a.description || "",
          }))
        : [],
    templeRules: Array.isArray(raw.templeRules) && raw.templeRules.length > 0
      ? raw.templeRules
      : Array.isArray(raw.visitorPolicies?.generalRules)
        ? raw.visitorPolicies.generalRules
        : [],
    visitorTips,
    nearbyPlaces: formatNearbyPlacesList(raw.nearbyPlaces),
    distancesFromNearby: Array.isArray(raw.distancesFromNearby)
      ? raw.distancesFromNearby
      : [],
    mapQuery: raw.mapQuery || `${name} ${destination}`,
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
    visitGuide: raw.visitGuide
      ? {
          recommendedDuration: formatTempleDuration(raw.visitGuide.recommendedDuration),
          bestVisitingTime: formatTempleBestTime(raw.visitGuide.bestVisitingTime),
          crowdInformation: formatTempleCrowd(raw.visitGuide.crowdInformation),
          firstTimeVisitorGuide: Array.isArray(raw.visitGuide.firstTimeVisitorGuide)
            ? raw.visitGuide.firstTimeVisitorGuide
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
            raw.howToReach.nearestRailwayStation
          ),
          nearestBusStand: formatTempleTransportPlace(raw.howToReach.nearestBusStand),
          airport: formatTempleTransportPlace(raw.howToReach.airport),
          localTransport: formatTempleTransportList(raw.howToReach.localTransport),
          parkingInformation: formatTempleFacility(raw.howToReach.parkingInformation),
          directionsUrl:
            typeof raw.howToReach.directionsUrl === "string"
              ? raw.howToReach.directionsUrl
              : null,
        }
      : undefined,
    facilities: raw.facilities
      ? {
          drinkingWater: formatTempleFacility(raw.facilities.drinkingWater),
          toilets: formatTempleFacility(raw.facilities.toilets),
          footwearStorage: formatTempleFacility(raw.facilities.footwearStorage),
          wheelchairAccess: formatTempleFacility(raw.facilities.wheelchairAccess),
          seating: formatTempleFacility(raw.facilities.seating),
          cloakroom: formatTempleFacility(raw.facilities.cloakroom),
        }
      : undefined,
    visitorPolicies: raw.visitorPolicies
      ? {
          photography: formatTemplePolicy(raw.visitorPolicies.photography),
          mobilePhones: formatTemplePolicy(raw.visitorPolicies.mobilePhones),
          dressCode: formatTemplePolicy(raw.visitorPolicies.dressCode),
          luggageRestrictions: formatTemplePolicy(raw.visitorPolicies.luggageRestrictions),
        }
      : undefined,
    verification: raw.verification
      ? {
          status: raw.verification.status || "needs_review",
          lastVerifiedAt: raw.verification.lastVerifiedAt ?? null,
          verifiedFields: Array.isArray(raw.verification.verifiedFields)
            ? raw.verification.verifiedFields
            : [],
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
    return snap.docs.map((d) => d.data() as LocalPlace);
  } catch {
    return [];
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

export async function upsertTemple(temple: Temple): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.temples, temple.id), temple);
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
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storageRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return { url, viaFallback: false };
  } catch {
    // Fallback: compress image locally to Data URL so upload works even if Firebase Storage isn't enabled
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
