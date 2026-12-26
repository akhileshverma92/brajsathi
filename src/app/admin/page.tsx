"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Database,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  Edit3,
  ImagePlus,
  Video,
  X,
} from "lucide-react";
import { AdminModal } from "@/components/admin/AdminModal";
import {
  DEFAULT_DETAILS,
  EXPLORE_CATEGORIES,
  PLACE_TYPES,
  resolveDetailsKey,
} from "@/components/admin/placeConfig";
import { DynamicPlaceDetailsFields } from "@/components/admin/DynamicPlaceDetailsFields";
import { MultiImageGalleryField } from "@/components/admin/MultiImageGalleryField";
import { MandirIcon } from "@/components/shared/MandirIcon";
import { SafeImage } from "@/components/shared/SafeImage";
import { MarkdownContent } from "@/components/shared/MarkdownContent";
import { JsonAutofillBox } from "@/components/admin/JsonAutofillBox";
import { BulkTempleUpdateBox } from "@/components/admin/BulkTempleUpdateBox";
import { PlaceMigrationBox } from "@/components/admin/PlaceMigrationBox";
import { AdminPlacesManager } from "@/components/admin/AdminPlacesManager";
import { AdminSubmissionsTab } from "@/components/admin/AdminSubmissionsTab";
import { DEFAULT_PLACE_ID, matchesPlaceId } from "@/lib/places";
import { AdminVideoForm } from "@/components/admin/AdminVideoForm";
import {
  compactTranslations,
  TranslationsEditor,
} from "@/components/admin/TranslationsEditor";
import {
  guideSectionsToMarkdown,
  parseMarkdownToGuide,
} from "@/lib/markdown-guide";
import {
  deleteDestination,
  deleteLocalPlace,
  deleteTemple,
  deleteTravelGuide,
  fetchDestinations,
  fetchEarlyAccessSignups,
  fetchLocalPlaces,
  fetchPlaces,
  fetchTemples,
  fetchTravelGuides,
  formatTempleGallery,
  getFirestoreCollectionCounts,
  normalizeTempleDoc,
  upsertDestination,
  upsertLocalPlace,
  upsertTemple,
  upsertTravelGuide,
  uploadCoverImage,
  type SeedResult,
} from "@/lib/firestore-data";
import { useAppContext } from "@/components/shared/AppProviders";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import {
  Destination,
  DestinationName,
  EarlyAccessEntry,
  ExploreCategory,
  LocalPlace,
  LocalPlaceCategory,
  Place,
  PlaceType,
  Temple,
  TempleMediaItem,
  TranslationsMap,
  TravelGuide,
} from "@/types";
import { cn } from "@/lib/utils";

type AdminTab =
  | "overview"
  | "places"
  | "destinations"
  | "temples"
  | "local-guide"
  | "travel-guides"
  | "community";

const DESTINATIONS: DestinationName[] = [
  "Vrindavan",
  "Mathura",
  "Barsana",
  "Govardhan",
  "Nandgaon",
];

const LOCAL_CATEGORIES: LocalPlaceCategory[] = [
  "Food & Restaurants",
  "Prasad Shops",
  "Sweet Shops",
  "Hotels & Accommodation",
  "Dharamshalas",
  "Parking",
  "Medical Stores",
  "Public Facilities",
  "Local Transport",
];

const TEMPLE_IMAGE_PRESETS = [
  { label: "Banke Bihari Style", value: "/images/temples/banke-bihari.svg" },
  { label: "Prem Mandir Marble", value: "/images/temples/prem-mandir.svg" },
  { label: "ISKCON Style", value: "/images/temples/iskcon.svg" },
  { label: "Radha Raman Heritage", value: "/images/temples/radha-raman.svg" },
  { label: "Barsana Hilltop", value: "/images/temples/radha-rani.svg" },
  { label: "Mathura Ghat Shrine", value: "/images/temples/dwarkadhish.svg" },
  { label: "Rangji Gopuram", value: "/images/temples/rangji.svg" },
  { label: "Nidhivan Sacred Grove", value: "/images/temples/nidhivan.svg" },
];

function safeStr(val: unknown, fallback = ""): string {
  if (val === null || val === undefined) return fallback;
  return String(val).trim();
}

function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `item-${Date.now()}`;
}

function formatFirestoreError(err: unknown, fallback: string): string {
  const msg = err instanceof Error ? err.message : fallback;
  if (msg.includes("permission-denied") || msg.includes("Missing or insufficient permissions")) {
    return "Permission denied by Firestore Rules. Open Firebase Console → Firestore Database → Rules, paste firestore.rules, and click Publish.";
  }
  return msg;
}

export default function AdminDashboardPage() {
  const { user, isAdmin, authLoading } = useAppContext();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [listSearch, setListSearch] = useState("");
  const [destModalOpen, setDestModalOpen] = useState(false);
  const [templeModalOpen, setTempleModalOpen] = useState(false);
  const [localModalOpen, setLocalModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [counts, setCounts] = useState<SeedResult | null>(null);
  const [placesList, setPlacesList] = useState<Place[]>([]);
  const [selectedCityFilter, setSelectedCityFilter] = useState<string>("all");
  const [destinationsList, setDestinationsList] = useState<Destination[]>([]);
  const [templesList, setTemplesList] = useState<Temple[]>([]);
  const [localList, setLocalList] = useState<LocalPlace[]>([]);
  const [guidesList, setGuidesList] = useState<TravelGuide[]>([]);
  const [waitlist, setWaitlist] = useState<EarlyAccessEntry[]>([]);

  // Destination Form State
  const [editingDestId, setEditingDestId] = useState<string | null>(null);
  const [dPlaceId, setDPlaceId] = useState<string>(DEFAULT_PLACE_ID);
  const [dName, setDName] = useState<DestinationName>("Vrindavan");
  const [dTagline, setDTagline] = useState("");
  const [dDesc, setDDesc] = useState("");
  const [dHistory, setDHistory] = useState("");
  const [dImage, setDImage] = useState("/images/destinations/vrindavan.svg");
  const [dGallery, setDGallery] = useState<TempleMediaItem[]>([]);
  const [dBestTime, setDBestTime] = useState("October to March");
  const [dRail, setDRail] = useState("Mathura Junction");
  const [dDist, setDDist] = useState("14 km");
  const [dHighlights, setDHighlights] = useState("");
  const [dTranslations, setDTranslations] = useState<TranslationsMap>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Temple Form State (Full Detailed Info)
  const [editingTempleId, setEditingTempleId] = useState<string | null>(null);
  const [placeTypeFilter, setPlaceTypeFilter] = useState<"all" | PlaceType>("all");
  const [tPlaceType, setTPlaceType] = useState<PlaceType>("temple");
  const [tExploreCategory, setTExploreCategory] = useState<ExploreCategory>("ghats");
  const [tDetails, setTDetails] = useState<Record<string, unknown>>({ ...DEFAULT_DETAILS.temple });
  const [tDetailsCache, setTDetailsCache] = useState<Record<string, Record<string, unknown>>>({});
  const [tFellowNotesLines, setTFellowNotesLines] = useState("");
  const [tVerifiedBy, setTVerifiedBy] = useState<"team" | "fellow" | "none">("none");
  const [tBestTimeOfDay, setTBestTimeOfDay] = useState<string>("morning");
  const [tName, setTName] = useState("");
  const [tDest, setTDest] = useState<DestinationName>("Vrindavan");
  const [tPlaceId, setTPlaceId] = useState<string>(DEFAULT_PLACE_ID);
  const [tCat, setTCat] = useState("Krishna Temple");
  const [tAttractionCat, setTAttractionCat] =
    useState<Temple["attractionCategory"]>("Temples");
  const [tVerification, setTVerification] =
    useState<Temple["verificationStatus"]>("verified");
  const [tIsPopular, setTIsPopular] = useState(true);
  const [tImage, setTImage] = useState("/images/temples/banke-bihari.svg");
  const [tMapQuery, setTMapQuery] = useState("");
  const [tLat, setTLat] = useState("");
  const [tLng, setTLng] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tHistory, setTHistory] = useState("");
  const [tMorning, setTMorning] = useState("7:30 AM – 12:00 PM");
  const [tEvening, setTEvening] = useState("4:30 PM – 8:30 PM");
  const [tWinterMorning, setTWinterMorning] = useState("8:30 AM – 1:00 PM");
  const [tWinterEvening, setTWinterEvening] = useState("4:00 PM – 8:00 PM");
  const [tTimingNote, setTTimingNote] = useState(
    "Timings shift seasonally and on festival days. Confirm locally."
  );
  const [tBestTime, setTBestTime] = useState("Weekday mornings or evening aarti");
  const [tFee, setTFee] = useState("Free");
  const [tAartiLines, setTAartiLines] = useState(
    "Mangala Aarti | 5:30 AM | Early morning darshan\nSandhya Aarti | 7:00 PM | Evening lamps and kirtan"
  );
  const [tRulesLines, setTRulesLines] = useState(
    "Dress modestly and respectfully.\nRemove footwear at designated stands outside.\nFollow temple photography and mobile guidelines."
  );
  const [tTipsLines, setTTipsLines] = useState(
    "Arrive 20–30 minutes early on weekends and Ekadashi.\nKeep spectacles and phones secure in crowded lanes."
  );
  const [tNearby, setTNearby] = useState("");
  const [tDistancesLines, setTDistancesLines] = useState(
    "Mathura Junction | 14 km | 35 min by auto/cab"
  );
  // Visit Guide
  const [tRecommendedDuration, setTRecommendedDuration] = useState("");
  const [tCrowdInfo, setTCrowdInfo] = useState("");
  const [tFirstTimeGuideLines, setTFirstTimeGuideLines] = useState("");
  const [tFamilyTipsLines, setTFamilyTipsLines] = useState("");
  const [tElderlyTipsLines, setTElderlyTipsLines] = useState("");
  // How to Reach
  const [tNearestRail, setTNearestRail] = useState("");
  const [tNearestBus, setTNearestBus] = useState("");
  const [tAirport, setTAirport] = useState("");
  const [tLocalTransportLines, setTLocalTransportLines] = useState("");
  const [tParkingInfo, setTParkingInfo] = useState("");
  const [tDirectionsUrl, setTDirectionsUrl] = useState("");
  // Facilities
  const [tDrinkingWater, setTDrinkingWater] = useState("");
  const [tToilets, setTToilets] = useState("");
  const [tFootwearStorage, setTFootwearStorage] = useState("");
  const [tWheelchairAccess, setTWheelchairAccess] = useState("");
  const [tSeating, setTSeating] = useState("");
  const [tCloakroom, setTCloakroom] = useState("");
  // Visitor Policies
  const [tPhotography, setTPhotography] = useState("");
  const [tMobilePhones, setTMobilePhones] = useState("");
  const [tDressCode, setTDressCode] = useState("");
  const [tLuggageRestrictions, setTLuggageRestrictions] = useState("");
  // Verification Details
  const [tVerificationDetailStatus, setTVerificationDetailStatus] = useState("needs_review");
  const [tLastVerifiedAt, setTLastVerifiedAt] = useState("");
  const [tVerifiedFields, setTVerifiedFields] = useState("");
  const [tGalleryLines, setTGalleryLines] = useState("");
  const [tTranslations, setTTranslations] = useState<TranslationsMap>({});

  // Local Place / Shop Form State
  const [editingLocalId, setEditingLocalId] = useState<string | null>(null);
  const [lName, setLName] = useState("");
  const [lCat, setLCat] = useState<LocalPlaceCategory>("Prasad Shops");
  const [lDest, setLDest] = useState<DestinationName>("Vrindavan");
  const [lPlaceId, setLPlaceId] = useState<string>(DEFAULT_PLACE_ID);
  const [lLocation, setLLocation] = useState("");
  const [lDesc, setLDesc] = useState("");
  const [lPrice, setLPrice] = useState("₹100 – ₹400");
  const [lHours, setLHours] = useState("7:00 AM – 9:30 PM");
  const [lContact, setLContact] = useState("+91 00000 00000");
  const [lLat, setLLat] = useState("");
  const [lLng, setLLng] = useState("");
  const [lImage, setLImage] = useState("/images/local-places/prasad.svg");
  const [lGallery, setLGallery] = useState<TempleMediaItem[]>([]);
  const [lTranslations, setLTranslations] = useState<TranslationsMap>({});

  // Travel Guide Form State
  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [gTitle, setGTitle] = useState("");
  const [gSubtitle, setGSubtitle] = useState("");
  const [gCat, setGCat] = useState<TravelGuide["category"]>("Planning");
  const [gSummary, setGSummary] = useState("");
  const [gBody, setGBody] = useState("");
  const [gPreview, setGPreview] = useState(false);
  const [gTranslations, setGTranslations] = useState<TranslationsMap>({});

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setBusy(true);
    setError(null);
    try {
      const [c, p, d, t, l, g, w] = await Promise.all([
        getFirestoreCollectionCounts(),
        fetchPlaces(),
        fetchDestinations(),
        fetchTemples(),
        fetchLocalPlaces(),
        fetchTravelGuides(),
        fetchEarlyAccessSignups(),
      ]);
      setCounts(c);
      setPlacesList(p);
      setDestinationsList(d);
      setTemplesList(t);
      setLocalList(l);
      setGuidesList(g);
      setWaitlist(w);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load Firestore data.");
    } finally {
      setBusy(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAll();
    }
  }, [isAdmin, loadAll]);

  // Strict gate: never expose admin UI to normal or unauthenticated users
  if (authLoading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-[var(--muted)]">
        Loading...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--muted)]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-2xl font-bold text-[var(--foreground)]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          This page is restricted to authorized administrators.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go Home
          </Link>
          {!user && (
            <Link
              href="/auth"
              className="rounded-full border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--foreground)]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    );
  }

  const handleSaveDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const effectivePlaceId = dPlaceId || DEFAULT_PLACE_ID;
      const destSlug = dName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const id = editingDestId || `${effectivePlaceId}-${destSlug}`;
      const payload: Destination = {
        id,
        place_id: effectivePlaceId,
        slug: destSlug,
        name: dName,
        tagline: dTagline.trim() || `Explore ${dName}`,
        description: dDesc.trim() || `Sacred town of ${dName} in Braj Bhoomi.`,
        history: dHistory.trim() || dDesc.trim() || `${dName} in Braj.`,
        image: dImage.trim() || "/images/destinations/vrindavan.svg",
        ...(dGallery.length > 0 ? { gallery: dGallery } : {}),
        attractionCount: templesList.filter((t) => t.destination === dName).length,
        bestTimeToVisit: dBestTime.trim() || "October to March",
        nearestRailStation: dRail.trim() || "Mathura Junction",
        distanceFromMathura: dDist.trim() || "14 km",
        highlights: dHighlights
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        mapQuery: `${dName} Uttar Pradesh`,
        featuredCategories: ["Temples", "Ghats", "Spiritual Attractions"],
        ...(compactTranslations(dTranslations)
          ? { translations: compactTranslations(dTranslations) }
          : {}),
      };
      await upsertDestination(payload);
      setEditingDestId(null);
      setDTagline("");
      setDDesc("");
      setDHistory("");
      setDHighlights("");
      setDGallery([]);
      setDTranslations({});
      setDestModalOpen(false);
      await loadAll();
      setMessage(`Saved destination "${payload.name}" to Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save destination.");
    } finally {
      setBusy(false);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const parseTempleFromJson = (raw: Record<string, any>): Temple => {
    const rawName =
      typeof raw.name === "object" && raw.name !== null
        ? raw.name.en || raw.name.hi || "Temple"
        : String(raw.name || raw.templeName || "Temple");
    const normalized = normalizeTempleDoc(
      String(raw.id || slugify(rawName)),
      raw
    );
    // Match city / place_id against configured places (by id, slug, EN name, or HI name)
    const cityCandidate = String(
      raw.place_id || raw.placeId || raw.city || raw.location?.city || ""
    )
      .trim()
      .toLowerCase();
    const matchedPlace = cityCandidate
      ? placesList.find(
          (p) =>
            p.id.toLowerCase() === cityCandidate ||
            p.slug.toLowerCase() === cityCandidate ||
            p.name.toLowerCase() === cityCandidate ||
            (p.name_hi && p.name_hi.toLowerCase() === cityCandidate)
        )
      : undefined;
    const resolvedPlaceId =
      matchedPlace?.id ||
      (cityCandidate ? slugify(cityCandidate) : "") ||
      normalized.place_id ||
      DEFAULT_PLACE_ID;

    const destination: DestinationName =
      String(
        raw.destination ||
          raw.destinationArea ||
          normalized.destination ||
          raw.city ||
          "Vrindavan"
      ).trim() || "Vrindavan";

    return {
      ...normalized,
      place_id: resolvedPlaceId,
      destination,
      lastUpdated: new Date().toISOString().split("T")[0],
    };
  };

  const handleModalTypeChange = (nextType: PlaceType) => {
    const prevKey = resolveDetailsKey(tPlaceType, tExploreCategory);
    const nextKey = resolveDetailsKey(nextType, tExploreCategory);
    const nextCache = { ...tDetailsCache, [prevKey]: tDetails };
    setTDetailsCache(nextCache);
    setTPlaceType(nextType);
    setTDetails({ ...DEFAULT_DETAILS[nextKey], ...(nextCache[nextKey] || {}) });
  };

  const handleModalExploreCategoryChange = (nextCat: ExploreCategory) => {
    const prevKey = resolveDetailsKey(tPlaceType, tExploreCategory);
    const nextCache = { ...tDetailsCache, [prevKey]: tDetails };
    setTDetailsCache(nextCache);
    setTExploreCategory(nextCat);
    setTDetails({ ...DEFAULT_DETAILS[nextCat], ...(nextCache[nextCat] || {}) });
  };

  const loadTempleIntoForm = (t: Temple, idOverride?: string | null) => {
    setEditingTempleId(idOverride !== undefined ? idOverride : t.id);
    const loadedType: PlaceType =
      t.placeType === "explore" || t.placeType === "trusted"
        ? t.placeType
        : "temple";
    const loadedCat: ExploreCategory = EXPLORE_CATEGORIES.some(
      (c) => c.value === t.exploreCategory
    )
      ? (t.exploreCategory as ExploreCategory)
      : "ghats";
    const key = resolveDetailsKey(loadedType, loadedCat);
    const mergedDetails = { ...DEFAULT_DETAILS[key], ...(t.details || {}) };
    setTPlaceType(loadedType);
    setTExploreCategory(loadedCat);
    setTDetails(mergedDetails);
    setTDetailsCache({ [key]: mergedDetails });
    setTFellowNotesLines((t.fellowNotes || []).join("\n"));
    setTVerifiedBy(t.verifiedBy || "none");
    setTBestTimeOfDay(t.bestTimeOfDay || "morning");
    setTName(t.name);
    setTPlaceId(t.place_id || DEFAULT_PLACE_ID);
    setTDest(t.destination);
    setTCat(t.category);
    setTAttractionCat(t.attractionCategory);
    setTVerification(t.verificationStatus);
    setTIsPopular(Boolean(t.isPopular));
    setTImage(t.image);
    setTMapQuery(t.mapQuery);
    setTLat(typeof t.latitude === "number" ? String(t.latitude) : "");
    setTLng(typeof t.longitude === "number" ? String(t.longitude) : "");
    setTDesc(t.description);
    setTHistory(t.history);
    setTMorning(t.morningTiming);
    setTEvening(t.eveningTiming);
    setTWinterMorning(t.timingsBreakdown?.[1]?.morning || "");
    setTWinterEvening(t.timingsBreakdown?.[1]?.evening || "");
    setTTimingNote(String(t.timingsBreakdown?.[0]?.note || ""));
    setTBestTime(String(t.bestVisitingTime || "Morning or Evening Aarti"));
    setTFee(String(t.entryFee ?? "Free"));
    setTAartiLines(
      (t.aartiInfo || [])
        .map((a) => `${a.name} | ${a.timing} | ${a.description}`)
        .join("\n")
    );
    setTRulesLines((t.templeRules || []).join("\n"));
    setTTipsLines((t.visitorTips || []).join("\n"));
    setTNearby((t.nearbyPlaces || []).join(", "));
    setTDistancesLines(
      (t.distancesFromNearby || [])
        .map((d) => `${d.place} | ${d.distance} | ${d.estimatedTime}`)
        .join("\n")
    );
    // Visit Guide
    setTRecommendedDuration(t.visitGuide?.recommendedDuration || "");
    setTCrowdInfo(t.visitGuide?.crowdInformation || "");
    setTFirstTimeGuideLines((t.visitGuide?.firstTimeVisitorGuide || []).join("\n"));
    setTFamilyTipsLines((t.visitGuide?.familyTips || []).join("\n"));
    setTElderlyTipsLines((t.visitGuide?.elderlyVisitorTips || []).join("\n"));
    // How to Reach
    setTNearestRail(t.howToReach?.nearestRailwayStation || "");
    setTNearestBus(t.howToReach?.nearestBusStand || "");
    setTAirport(t.howToReach?.airport || "");
    setTLocalTransportLines((t.howToReach?.localTransport || []).join("\n"));
    setTParkingInfo(t.howToReach?.parkingInformation || "");
    setTDirectionsUrl(t.howToReach?.directionsUrl || "");
    // Facilities
    setTDrinkingWater(t.facilities?.drinkingWater || "");
    setTToilets(t.facilities?.toilets || "");
    setTFootwearStorage(t.facilities?.footwearStorage || "");
    setTWheelchairAccess(t.facilities?.wheelchairAccess || "");
    setTSeating(t.facilities?.seating || "");
    setTCloakroom(t.facilities?.cloakroom || "");
    // Visitor Policies
    setTPhotography(t.visitorPolicies?.photography || "");
    setTMobilePhones(t.visitorPolicies?.mobilePhones || "");
    setTDressCode(t.visitorPolicies?.dressCode || "");
    setTLuggageRestrictions(t.visitorPolicies?.luggageRestrictions || "");
    // Verification
    setTVerificationDetailStatus(t.verification?.status || "needs_review");
    setTLastVerifiedAt(t.verification?.lastVerifiedAt || "");
    setTVerifiedFields((t.verification?.verifiedFields || []).join(", "));
    setTGalleryLines(
      (t.gallery || [])
        .map((g) => [g.url, g.type, g.caption].filter(Boolean).join(" | "))
        .join("\n")
    );
    setTTranslations(t.translations || {});
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const autofillTempleForm = (raw: Record<string, any>) => {
    const t = parseTempleFromJson(raw);
    loadTempleIntoForm(t, raw.id ? String(raw.id) : null);
    setMessage(`Autofilled temple form for "${t.name}". Review and click Save Temple.`);
  };

  const resetTempleForm = (initialType: PlaceType = "temple") => {
    const key = resolveDetailsKey(initialType, "ghats");
    setEditingTempleId(null);
    setTPlaceType(initialType);
    setTExploreCategory("ghats");
    setTDetails({ ...DEFAULT_DETAILS[key] });
    setTDetailsCache({});
    setTFellowNotesLines("");
    setTVerifiedBy("none");
    setTBestTimeOfDay("morning");
    setTPlaceId(
      selectedCityFilter === "all" ? DEFAULT_PLACE_ID : selectedCityFilter
    );
    setTName("");
    setTDest("Vrindavan");
    setTCat("Krishna Temple");
    setTAttractionCat("Temples");
    setTVerification("verified");
    setTIsPopular(true);
    setTImage("/images/temples/banke-bihari.svg");
    setTMapQuery("");
    setTLat("");
    setTLng("");
    setTDesc("");
    setTHistory("");
    setTMorning("7:30 AM – 12:00 PM");
    setTEvening("4:30 PM – 8:30 PM");
    setTWinterMorning("8:30 AM – 1:00 PM");
    setTWinterEvening("4:00 PM – 8:00 PM");
    setTTimingNote("Timings shift seasonally and on festival days. Confirm locally.");
    setTBestTime("Weekday mornings or evening aarti");
    setTFee("Free");
    setTAartiLines(
      "Mangala Aarti | 5:30 AM | Early morning darshan\nSandhya Aarti | 7:00 PM | Evening lamps and kirtan"
    );
    setTRulesLines(
      "Dress modestly and respectfully.\nRemove footwear at designated stands outside.\nFollow temple photography and mobile guidelines."
    );
    setTTipsLines(
      "Arrive 20–30 minutes early on weekends and Ekadashi.\nKeep spectacles and phones secure in crowded lanes."
    );
    setTNearby("");
    setTDistancesLines("Mathura Junction | 14 km | 35 min by auto/cab");
    setTRecommendedDuration("");
    setTCrowdInfo("");
    setTFirstTimeGuideLines("");
    setTFamilyTipsLines("");
    setTElderlyTipsLines("");
    setTNearestRail("");
    setTNearestBus("");
    setTAirport("");
    setTLocalTransportLines("");
    setTParkingInfo("");
    setTDirectionsUrl("");
    setTDrinkingWater("");
    setTToilets("");
    setTFootwearStorage("");
    setTWheelchairAccess("");
    setTSeating("");
    setTCloakroom("");
    setTPhotography("");
    setTMobilePhones("");
    setTDressCode("");
    setTLuggageRestrictions("");
    setTVerificationDetailStatus("needs_review");
    setTLastVerifiedAt("");
    setTVerifiedFields("");
    setTGalleryLines("");
    setTTranslations({});
  };

  const handleSaveTemple = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim()) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const id = editingTempleId || slugify(tName);

      const parsedAarti = tAartiLines
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, timing, description] = line.split("|").map((s) => s.trim());
          return {
            name: name || "Aarti",
            timing: timing || "See notice board",
            description: description || "Traditional temple worship.",
          };
        });

      const parsedRules = tRulesLines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const parsedTips = tTipsLines
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const parsedNearby = tNearby
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);

      const parsedDistances = tDistancesLines
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [place, distance, estimatedTime] = line.split("|").map((s) => s.trim());
          return {
            place: place || "Nearby Hub",
            distance: distance || "—",
            estimatedTime: estimatedTime || "By local transport",
          };
        });

      const parsedGallery = formatTempleGallery(
        tGalleryLines
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [url, typeRaw, caption] = line.split("|").map((s) => s.trim());
            const type =
              typeRaw === "video" || typeRaw === "image" ? typeRaw : undefined;
            return { url, ...(type ? { type } : {}), ...(caption ? { caption } : {}) };
          })
      );

      const payload: Temple = {
        id,
        slug: slugify(safeStr(tName, "temple")),
        name: safeStr(tName, "Temple"),
        place_id: tPlaceId || DEFAULT_PLACE_ID,
        placeType: tPlaceType,
        ...(tPlaceType === "explore" ? { exploreCategory: tExploreCategory } : {}),
        details: tDetails,
        bestTimeOfDay: tBestTimeOfDay,
        fellowNotes: tFellowNotesLines
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        verifiedBy: tVerifiedBy,
        destination: tDest,
        description: safeStr(tDesc) || `${safeStr(tName)} in ${tDest}.`,
        history:
          safeStr(tHistory) ||
          safeStr(tDesc) ||
          `${safeStr(tName)} is a sacred shrine in ${tDest}.`,
        image: safeStr(tImage, "/images/temples/banke-bihari.svg"),
        gallery: parsedGallery,
        morningTiming: safeStr(tMorning, "Confirm locally"),
        eveningTiming: safeStr(tEvening, "Confirm locally"),
        bestVisitingTime: safeStr(tBestTime, "Morning or Evening Aarti"),
        entryFee: safeStr(tFee, "Free"),
        category: safeStr(tCat, "Krishna Temple"),
        attractionCategory: tAttractionCat,
        verificationStatus: tVerification,
        lastUpdated: new Date().toISOString().split("T")[0],
        timingsBreakdown: [
          {
            season: "Summer Schedule",
            morning: safeStr(tMorning, "Confirm locally"),
            evening: safeStr(tEvening, "Confirm locally"),
            note: safeStr(tTimingNote, "Confirm locally."),
          },
          ...(safeStr(tWinterMorning) || safeStr(tWinterEvening)
            ? [
                {
                  season: "Winter Schedule",
                  morning: safeStr(tWinterMorning, "Confirm locally"),
                  evening: safeStr(tWinterEvening, "Confirm locally"),
                  note: safeStr(tTimingNote, "Confirm locally."),
                },
              ]
            : []),
        ],
        aartiInfo: parsedAarti,
        templeRules: parsedRules,
        visitorTips: parsedTips,
        nearbyPlaces: parsedNearby,
        distancesFromNearby: parsedDistances,
        mapQuery: safeStr(tMapQuery) || `${safeStr(tName)} ${tDest}`,
        latitude:
          safeStr(tLat) && Number.isFinite(Number(tLat)) ? Number(tLat) : null,
        longitude:
          safeStr(tLng) && Number.isFinite(Number(tLng)) ? Number(tLng) : null,
        isPopular: tIsPopular,
        visitGuide: {
          recommendedDuration: safeStr(tRecommendedDuration) || null,
          bestVisitingTime: safeStr(tBestTime) || null,
          crowdInformation: safeStr(tCrowdInfo) || null,
          firstTimeVisitorGuide: tFirstTimeGuideLines
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          familyTips: tFamilyTipsLines
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          elderlyVisitorTips: tElderlyTipsLines
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
        },
        howToReach: {
          nearestRailwayStation: safeStr(tNearestRail) || null,
          nearestBusStand: safeStr(tNearestBus) || null,
          airport: safeStr(tAirport) || null,
          localTransport: tLocalTransportLines
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          parkingInformation: safeStr(tParkingInfo) || null,
          directionsUrl: safeStr(tDirectionsUrl) || null,
        },
        facilities: {
          drinkingWater: safeStr(tDrinkingWater) || null,
          toilets: safeStr(tToilets) || null,
          footwearStorage: safeStr(tFootwearStorage) || null,
          wheelchairAccess: safeStr(tWheelchairAccess) || null,
          seating: safeStr(tSeating) || null,
          cloakroom: safeStr(tCloakroom) || null,
        },
        visitorPolicies: {
          photography: safeStr(tPhotography) || null,
          mobilePhones: safeStr(tMobilePhones) || null,
          dressCode: safeStr(tDressCode) || null,
          luggageRestrictions: safeStr(tLuggageRestrictions) || null,
        },
        verification: {
          status: safeStr(tVerificationDetailStatus, "needs_review"),
          lastVerifiedAt: safeStr(tLastVerifiedAt) || null,
          verifiedFields: tVerifiedFields
            .split(",")
            .map((l) => l.trim())
            .filter(Boolean),
        },
        ...(compactTranslations(tTranslations)
          ? { translations: compactTranslations(tTranslations) }
          : {}),
      };
      await upsertTemple(payload);
      resetTempleForm();
      setTempleModalOpen(false);
      await loadAll();
      setMessage(`Saved detailed temple "${payload.name}" to Firestore.`);
    } catch (err) {
      setError(formatFirestoreError(err, "Failed to save temple."));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lName.trim()) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const id = editingLocalId || `${slugify(lName)}-${Date.now().toString().slice(-4)}`;
      const payload: LocalPlace = {
        id,
        place_id: lPlaceId || DEFAULT_PLACE_ID,
        name: lName.trim(),
        category: lCat,
        destination: lDest,
        location: lLocation.trim() || `${lDest}, Uttar Pradesh`,
        description: lDesc.trim() || `${lCat} in ${lDest}.`,
        image:
          lImage.trim() ||
          (lCat === "Food & Restaurants"
            ? "/images/local-places/food.svg"
            : lCat === "Prasad Shops" || lCat === "Sweet Shops"
              ? "/images/local-places/prasad.svg"
              : lCat === "Hotels & Accommodation" || lCat === "Dharamshalas"
                ? "/images/local-places/stay.svg"
                : "/images/local-places/utility.svg"),
        priceRange: lPrice,
        openingHours: lHours,
        contactPlaceholder: lContact,
        latitude:
          safeStr(lLat) && Number.isFinite(Number(lLat)) ? Number(lLat) : null,
        longitude:
          safeStr(lLng) && Number.isFinite(Number(lLng)) ? Number(lLng) : null,
        rating: 4.5,
        verificationStatus: "verified",
        highlights: [lCat, lDest],
        ...(lGallery.length > 0 ? { gallery: lGallery } : {}),
        mapQuery: `${lName.trim()} ${lDest}`,
        ...(compactTranslations(lTranslations)
          ? { translations: compactTranslations(lTranslations) }
          : {}),
      };
      await upsertLocalPlace(payload);
      setEditingLocalId(null);
      setLName("");
      setLLocation("");
      setLDesc("");
      setLGallery([]);
      setLTranslations({});
      setLocalModalOpen(false);
      await loadAll();
      setMessage(`Saved "${payload.name}" to Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save local place.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMd = parseMarkdownToGuide(gBody);
    const resolvedTitle = gTitle.trim() || parsedMd.title || "";
    if (!resolvedTitle) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const id = editingGuideId || slugify(resolvedTitle);
      const fallbackSummary = gSummary.trim() || resolvedTitle;
      const sections =
        parsedMd.sections.length > 0
          ? parsedMd.sections
          : [{ heading: "Overview", content: [gBody.trim() || fallbackSummary] }];
      const keyTakeaways =
        parsedMd.keyTakeaways.length > 0
          ? parsedMd.keyTakeaways
          : [gSummary.trim() || "Plan ahead for comfortable darshan."];

      const payload: TravelGuide = {
        id,
        place_id:
          selectedCityFilter === "all" ? DEFAULT_PLACE_ID : selectedCityFilter,
        slug: slugify(resolvedTitle),
        title: resolvedTitle,
        subtitle: gSubtitle.trim() || "Practical Braj travel guidance",
        category: gCat,
        readTime: parsedMd.readTime || "4 min read",
        image: "/images/guides/guide-default.svg",
        summary: fallbackSummary,
        keyTakeaways,
        sections,
        relatedDestinations: ["Vrindavan", "Mathura"],
        ...(compactTranslations(gTranslations)
          ? { translations: compactTranslations(gTranslations) }
          : {}),
      };
      await upsertTravelGuide(payload);
      setEditingGuideId(null);
      setGTitle("");
      setGSubtitle("");
      setGSummary("");
      setGBody("");
      setGPreview(false);
      setGTranslations({});
      setGuideModalOpen(false);
      await loadAll();
      setMessage(`Published guide "${payload.title}" to Firestore.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save travel guide.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Admin Dashboard" }]} />

      {/* Admin Header */}
      <div className="flex flex-col justify-between gap-4 rounded-[28px] border border-[#e5e5e2] bg-white p-5 shadow-[0_6px_20px_rgba(15,15,15,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#111111]">
              TeerthWise Admin
            </h1>
            <p className="text-xs text-[#666666]">
              Signed in as <strong className="text-[#111111]">{user.email}</strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={loadAll}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-[#e5e5e2] bg-[#f7f7f6] px-4 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#ecece9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", busy && "animate-spin")} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Feedback Alerts */}
      {message && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 hover:bg-emerald-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-900"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="rounded-full p-1 hover:bg-red-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* City-Wise Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-white p-3 shadow-xs">
        <span className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-[#111111]">
          <MapPin className="h-3.5 w-3.5" />
          <span>Active City:</span>
        </span>
        <button
          type="button"
          onClick={() => setSelectedCityFilter("all")}
          className={cn(
            "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            selectedCityFilter === "all"
              ? "bg-[#111111] text-white"
              : "bg-[#f2f2f0] text-[#111111] hover:bg-[#e5e5e2]"
          )}
        >
          All Cities
        </button>
        {placesList.map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => setSelectedCityFilter(city.id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              selectedCityFilter === city.id
                ? "bg-[#111111] text-white"
                : "bg-[#f2f2f0] text-[#111111] hover:bg-[#e5e5e2]"
            )}
          >
            {city.name}
          </button>
        ))}
        {selectedCityFilter !== "all" && (
          <span className="ml-auto text-[11px] text-[var(--muted)] px-2">
            New items save to <strong className="text-[#111111]">{selectedCityFilter}</strong>
          </span>
        )}
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-4 flex flex-nowrap gap-1.5 overflow-x-auto rounded-2xl border border-[#e5e5e2] bg-[#f2f2f0] p-1.5 no-scrollbar"
      >
        {[
          { id: "overview" as const, label: "Overview", icon: Database },
          { id: "places" as const, label: `Cities (${placesList.length})`, icon: MapPin },
          { id: "destinations" as const, label: `Destinations (${destinationsList.filter((d) => selectedCityFilter === "all" || matchesPlaceId(d.place_id, selectedCityFilter)).length})`, icon: MapPin },
          { id: "temples" as const, label: `Temples (${templesList.filter((t) => selectedCityFilter === "all" || matchesPlaceId(t.place_id, selectedCityFilter)).length})`, icon: MandirIcon },
          { id: "local-guide" as const, label: `Hotels & Local (${localList.filter((l) => selectedCityFilter === "all" || matchesPlaceId(l.place_id, selectedCityFilter)).length})`, icon: Store },
          { id: "travel-guides" as const, label: `Guides (${guidesList.filter((g) => selectedCityFilter === "all" || matchesPlaceId(g.place_id, selectedCityFilter)).length})`, icon: BookOpen },
          { id: "community" as const, label: "Community & Fellows", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setListSearch("");
              }}
              className={cn(
                "inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] cursor-pointer",
                active
                  ? "bg-[#111111] text-white shadow-xs"
                  : "text-[#555555] hover:bg-white/80 hover:text-[#111111]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="mt-6 space-y-6">
        <PlaceMigrationBox onDone={loadAll} />
        <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-xs space-y-4">
          <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
            Live Firestore Collections
          </h2>
          <p className="text-sm text-[var(--muted)]">
            The public website loads exclusively from these Firestore collections. Use the tabs above to add or manage Destinations, Temples, Shops, and Travel Guides.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Destinations", value: counts?.destinations ?? "—" },
              { label: "Temples", value: counts?.temples ?? "—" },
              { label: "Local Places", value: counts?.localPlaces ?? "—" },
              { label: "Travel Guides", value: counts?.travelGuides ?? "—" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center"
              >
                <p className="text-2xl font-bold text-[var(--foreground)]">{stat.value}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Early Access Waitlist Signups */}
          <div className="pt-4 border-t border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-lg font-bold text-[var(--foreground)]">
                Early Access Waitlist ({waitlist.length})
              </h3>
            </div>
            {waitlist.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">
                No early access signups yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {waitlist.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-3 text-xs"
                  >
                    <p className="font-semibold text-[var(--foreground)]">
                      {entry.name}
                    </p>
                    <p className="text-[var(--muted)] truncate">{entry.email}</p>
                    {entry.createdAt && (
                      <p className="mt-1 text-[10px] text-[var(--muted)]">
                        {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Tab: Manage Cities / Places */}
      {activeTab === "places" && (
        <AdminPlacesManager places={placesList} onRefresh={loadAll} />
      )}

      {/* Tab: Manage Destinations */}
      {activeTab === "destinations" && (() => {
        const q = listSearch.trim().toLowerCase();
        const filteredDests = destinationsList.filter((d) => {
          if (selectedCityFilter !== "all" && !matchesPlaceId(d.place_id, selectedCityFilter)) return false;
          return !q || d.name.toLowerCase().includes(q) || d.tagline.toLowerCase().includes(q);
        });
        return (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search destinations..."
                aria-label="Search destinations"
                className="h-10 w-full rounded-full border border-[#e5e5e2] bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingDestId(null);
                setDPlaceId(selectedCityFilter === "all" ? DEFAULT_PLACE_ID : selectedCityFilter);
                setDName("Vrindavan");
                setDTagline("");
                setDDesc("");
                setDHistory("");
                setDHighlights("");
                setDTranslations({});
                setDestModalOpen(true);
              }}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Destination</span>
            </button>
          </div>

          <AdminModal
            open={destModalOpen}
            onClose={() => setDestModalOpen(false)}
            title={editingDestId ? "Edit Destination" : "Add Destination"}
            subtitle="Add or update a pilgrimage area linked to a city."
            size="lg"
          >
          <form
            onSubmit={handleSaveDestination}
            className="space-y-4"
          >
            <JsonAutofillBox
              label="Paste Destination JSON to Autofill"
              disabled={busy}
              onAutofillSingle={(raw) => {
                const nameRaw = String(raw.name || "Vrindavan");
                const validName = DESTINATIONS.includes(nameRaw as DestinationName)
                  ? (nameRaw as DestinationName)
                  : "Vrindavan";
                setEditingDestId(raw.id ? String(raw.id) : null);
                setDName(validName);
                setDTagline(String(raw.tagline || ""));
                setDDesc(String(raw.description || ""));
                setDHistory(String(raw.history || ""));
                setDImage(String(raw.image || `/images/destinations/${validName.toLowerCase()}.svg`));
                setDGallery(Array.isArray(raw.gallery) ? raw.gallery : []);
                setDBestTime(String(raw.bestTimeToVisit || "October to March"));
                setDRail(String(raw.nearestRailStation || "Mathura Junction"));
                setDDist(String(raw.distanceFromMathura || "14 km"));
                setDHighlights(Array.isArray(raw.highlights) ? raw.highlights.join("\n") : "");
                setMessage(`Autofilled destination "${validName}".`);
              }}
              onBulkImport={async (items) => {
                setBusy(true);
                try {
                  for (const raw of items) {
                    const nameRaw = String(raw.name || "Vrindavan");
                    const validName = DESTINATIONS.includes(nameRaw as DestinationName)
                      ? (nameRaw as DestinationName)
                      : "Vrindavan";
                    await upsertDestination({
                      id: String(raw.id || validName.toLowerCase()),
                      slug: String(raw.slug || validName.toLowerCase()),
                      name: validName,
                      tagline: String(raw.tagline || `Explore ${validName}`),
                      description: String(raw.description || ""),
                      history: String(raw.history || raw.description || ""),
                      image: String(raw.image || `/images/destinations/${validName.toLowerCase()}.svg`),
                      attractionCount: Number(raw.attractionCount || 0),
                      bestTimeToVisit: String(raw.bestTimeToVisit || "October to March"),
                      nearestRailStation: String(raw.nearestRailStation || "Mathura Junction"),
                      distanceFromMathura: String(raw.distanceFromMathura || "14 km"),
                      highlights: Array.isArray(raw.highlights) ? raw.highlights.map(String) : [],
                      mapQuery: String(raw.mapQuery || `${validName} Uttar Pradesh`),
                      featuredCategories: Array.isArray(raw.featuredCategories)
                        ? (raw.featuredCategories as Destination["featuredCategories"])
                        : ["Temples", "Ghats"],
                    });
                  }
                  await loadAll();
                  setMessage(`Imported ${items.length} destinations to Firestore.`);
                } finally {
                  setBusy(false);
                }
              }}
            />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">City *</label>
              <select
                value={dPlaceId}
                onChange={(e) => setDPlaceId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium"
              >
                {placesList.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.name_hi})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">Destination / Area Name *</label>
              <input
                type="text"
                required
                list="dest-name-options"
                value={dName}
                onChange={(e) => setDName(e.target.value)}
                placeholder="e.g., Vrindavan, Barsana, Ram Janmabhoomi..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
              <datalist id="dest-name-options">
                {DESTINATIONS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <input
              type="text"
              required
              value={dTagline}
              onChange={(e) => setDTagline(e.target.value)}
              placeholder="Tagline (e.g. Sacred Groves & Evening Aartis)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={dDesc}
              onChange={(e) => setDDesc(e.target.value)}
              placeholder="Short description..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={dHistory}
              onChange={(e) => setDHistory(e.target.value)}
              placeholder="History & heritage..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={dBestTime}
                onChange={(e) => setDBestTime(e.target.value)}
                placeholder="Best time to visit"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={dDist}
                onChange={(e) => setDDist(e.target.value)}
                placeholder="Distance from Mathura"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={dRail}
              onChange={(e) => setDRail(e.target.value)}
              placeholder="Nearest railway station"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs"
            />
            <textarea
              rows={2}
              value={dHighlights}
              onChange={(e) => setDHighlights(e.target.value)}
              placeholder="Key highlights (1 per line)"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={dImage}
                onChange={(e) => setDImage(e.target.value)}
                placeholder="Cover image URL"
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <label className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--primary)] cursor-pointer">
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setBusy(true);
                    try {
                      const { url, viaFallback } = await uploadCoverImage(file, "destinations");
                      setDImage(url);
                      setMessage(
                        viaFallback
                          ? "Image compressed & ready (saved inline—Firebase Storage not required)."
                          : "Uploaded destination cover image to Firebase Storage."
                      );
                    } catch (err) {
                      setError(err instanceof Error ? err.message : "Upload failed.");
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
            </div>
            <MultiImageGalleryField
              label="Destination Photos (Multiple)"
              folder="destinations"
              items={dGallery}
              onChange={setDGallery}
              coverUrl={dImage}
              onSetCover={setDImage}
              disabled={busy}
            />
            <TranslationsEditor
              entityKind="destination"
              value={dTranslations}
              onChange={setDTranslations}
            />
            <div className="flex gap-2 pt-2 border-t border-[#ecece9]">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{busy ? "Saving..." : editingDestId ? "Update Destination" : "Save Destination"}</span>
              </button>
              <button
                type="button"
                onClick={() => setDestModalOpen(false)}
                className="rounded-full border border-[#e5e5e2] bg-white px-5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
          </AdminModal>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredDests.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-[#d9d9d6] bg-white p-8 text-center text-sm text-[#666666]">
                No destinations match your filter. Click <strong>+ Add Destination</strong> to create one.
              </div>
            ) : (
              filteredDests.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 rounded-[22px] border border-[#e5e5e2] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,15,15,0.03)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#f2f2f0]">
                    <SafeImage src={d.image} alt={d.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111111] flex flex-wrap items-center gap-1.5 truncate">
                      <span className="truncate">{d.name}</span>
                      <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                        {placesList.find((c) => c.id === (d.place_id || DEFAULT_PLACE_ID))?.name || d.place_id || DEFAULT_PLACE_ID}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#666666] truncate">{d.tagline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${d.name}`}
                    onClick={() => {
                      setEditingDestId(d.id);
                      setDPlaceId(d.place_id || DEFAULT_PLACE_ID);
                      setDName(d.name);
                      setDTagline(d.tagline);
                      setDDesc(d.description);
                      setDHistory(d.history);
                      setDImage(d.image);
                      setDBestTime(d.bestTimeToVisit);
                      setDRail(d.nearestRailStation);
                      setDDist(d.distanceFromMathura);
                      setDHighlights((d.highlights || []).join("\n"));
                      setDGallery(d.gallery || []);
                      setDTranslations(d.translations || {});
                      setDestModalOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-[#e5e5e2] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${d.name}`}
                    onClick={() =>
                      setConfirmDelete({
                        title: `Delete destination "${d.name}"?`,
                        onConfirm: async () => {
                          await deleteDestination(d.id);
                          await loadAll();
                          setMessage(`Deleted "${d.name}".`);
                        },
                      })
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {/* Tab 2: Manage Temples & Explore Spots (Unified Core + Dynamic Block) */}
      {activeTab === "temples" && (() => {
        const q = listSearch.trim().toLowerCase();
        const filteredTemples = templesList.filter((t) => {
          if (selectedCityFilter !== "all" && !matchesPlaceId(t.place_id, selectedCityFilter)) return false;
          const recordType: PlaceType =
            t.placeType === "explore" || t.placeType === "trusted" ? t.placeType : "temple";
          if (placeTypeFilter !== "all" && recordType !== placeTypeFilter) return false;
          return !q || t.name.toLowerCase().includes(q) || t.destination.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
        });
        const activeDetailsKey = resolveDetailsKey(tPlaceType, tExploreCategory);
        return (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search temples, explore spots or areas..."
                aria-label="Search temples and explore spots"
                className="h-10 w-full rounded-full border border-[#e5e5e2] bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {templesList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(true)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#e5e5e2] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] transition-colors cursor-pointer"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Video</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  resetTempleForm("explore");
                  setTempleModalOpen(true);
                }}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#111111] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Explore Spot</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetTempleForm("temple");
                  setTempleModalOpen(true);
                }}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Temple</span>
              </button>
            </div>
          </div>

          {/* Type Filter Pills: All | Temples | Explore | Trusted */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: "all", label: "All" },
                { value: "temple", label: "Temples" },
                { value: "explore", label: "Explore" },
                { value: "trusted", label: "Trusted" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.value}
                type="button"
                onClick={() => setPlaceTypeFilter(pill.value)}
                className={cn(
                  "h-8 rounded-full border px-3.5 text-xs font-semibold transition-colors cursor-pointer",
                  placeTypeFilter === pill.value
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#e5e5e2] bg-white text-[#555555] hover:bg-[#f2f2f0] hover:text-[#111111]"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <AdminModal
            open={templeModalOpen}
            onClose={() => setTempleModalOpen(false)}
            title={
              editingTempleId
                ? `Edit ${PLACE_TYPES.find((p) => p.value === tPlaceType)?.label || "Entry"}`
                : `Add ${PLACE_TYPES.find((p) => p.value === tPlaceType)?.label || "Entry"}`
            }
            subtitle="Shared Core fields + dynamic category block saved cleanly in Firestore."
            size="xl"
          >
          <form
            onSubmit={handleSaveTemple}
            className="space-y-4"
          >
            {/* Layer 0: Type + Category Segmented Switcher */}
            <div className="rounded-2xl border border-[#e5e5e2] bg-[#f7f7f6] p-3 space-y-2.5">
              <div className="grid grid-cols-3 gap-1 rounded-full bg-white p-1 border border-[#e5e5e2]">
                {PLACE_TYPES.map((pt) => (
                  <button
                    key={pt.value}
                    type="button"
                    onClick={() => handleModalTypeChange(pt.value)}
                    className={cn(
                      "rounded-full py-1.5 text-xs font-semibold transition-all cursor-pointer",
                      tPlaceType === pt.value
                        ? "bg-[#111111] text-white shadow-xs"
                        : "text-[#555555] hover:text-[#111111]"
                    )}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
              {tPlaceType === "explore" && (
                <div>
                  <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                    Explore Category
                  </label>
                  <select
                    value={tExploreCategory}
                    onChange={(e) =>
                      handleModalExploreCategoryChange(e.target.value as ExploreCategory)
                    }
                    className="w-full rounded-xl border border-[#e5e5e2] bg-white px-3 py-2 text-xs font-semibold text-[#111111]"
                  >
                    {EXPLORE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-0.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                    Best Time of Day
                  </label>
                  <select
                    value={tBestTimeOfDay}
                    onChange={(e) => setTBestTimeOfDay(e.target.value)}
                    className="w-full rounded-xl border border-[#e5e5e2] bg-white px-3 py-1.5 text-xs text-[#111111]"
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="sunset">Sunset</option>
                    <option value="night">Night</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                    Verified By
                  </label>
                  <select
                    value={tVerifiedBy}
                    onChange={(e) =>
                      setTVerifiedBy(e.target.value as "team" | "fellow" | "none")
                    }
                    className="w-full rounded-xl border border-[#e5e5e2] bg-white px-3 py-1.5 text-xs text-[#111111]"
                  >
                    <option value="none">Not yet verified</option>
                    <option value="team">TeerthWise Team</option>
                    <option value="fellow">TeerthWise Fellow</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Layer B: Dynamic Category Specifics Block */}
            <div className="rounded-2xl border border-[#e5e5e2] bg-white p-3.5 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                Category Specifics —{" "}
                {tPlaceType === "temple"
                  ? "Temple"
                  : tPlaceType === "trusted"
                    ? "Trusted Listing"
                    : EXPLORE_CATEGORIES.find((c) => c.value === tExploreCategory)?.label ||
                      "Explore"}
              </p>
              <DynamicPlaceDetailsFields
                activeKey={activeDetailsKey}
                value={tDetails}
                onChange={(patch) => setTDetails((prev) => ({ ...prev, ...patch }))}
              />
            </div>

            <JsonAutofillBox
              label="Paste Temple JSON (Autofill or Bulk Import)"
              disabled={busy}
              onAutofillSingle={autofillTempleForm}
              onBulkImport={async (items) => {
                setBusy(true);
                setError(null);
                try {
                  for (const item of items) {
                    const parsed = parseTempleFromJson(item);
                    await upsertTemple(parsed);
                  }
                  await loadAll();
                  setMessage(`Imported ${items.length} temples into Firestore.`);
                } catch (err) {
                  setError(formatFirestoreError(err, "Bulk temple import failed."));
                } finally {
                  setBusy(false);
                }
              }}
            />

            <BulkTempleUpdateBox
              temples={templesList}
              disabled={busy}
              onApplied={async (count) => {
                await loadAll();
                setMessage(
                  `Updated ${count} temple${count > 1 ? "s" : ""} in Firestore.`
                );
              }}
            />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">City *</label>
              <select
                value={tPlaceId}
                onChange={(e) => setTPlaceId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium"
              >
                {placesList.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.name_hi})
                  </option>
                ))}
                {tPlaceId && !placesList.some((c) => c.id === tPlaceId) && (
                  <option value={tPlaceId}>
                    {tPlaceId} (not added in Cities tab yet)
                  </option>
                )}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">Temple Name *</label>
              <input
                type="text"
                required
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="e.g., Shri Banke Bihari Temple"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Destination / Area</label>
                <input
                  type="text"
                  list="temple-dest-options"
                  value={tDest}
                  onChange={(e) => setTDest(e.target.value)}
                  placeholder="Select or type area..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm"
                />
                <datalist id="temple-dest-options">
                  {Array.from(
                    new Set(
                      destinationsList
                        .filter((d) => matchesPlaceId(d.place_id, tPlaceId))
                        .map((d) => d.name)
                    )
                  ).map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Temple Type</label>
                <input
                  type="text"
                  value={tCat}
                  onChange={(e) => setTCat(e.target.value)}
                  placeholder="Krishna Temple"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Explore Category</label>
                <select
                  value={tAttractionCat}
                  onChange={(e) =>
                    setTAttractionCat(e.target.value as Temple["attractionCategory"])
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs"
                >
                  <option value="Temples">Temples</option>
                  <option value="Ghats">Ghats</option>
                  <option value="Gardens">Gardens</option>
                  <option value="Historical Places">Historical Places</option>
                  <option value="Spiritual Attractions">Spiritual Attractions</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Verification</label>
                <select
                  value={tVerification}
                  onChange={(e) =>
                    setTVerification(e.target.value as Temple["verificationStatus"])
                  }
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-xs"
                >
                  <option value="verified">Verified</option>
                  <option value="sample">Sample listing</option>
                  <option value="unverified">Details not verified</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">Short Description *</label>
              <textarea
                rows={2}
                value={tDesc}
                onChange={(e) => setTDesc(e.target.value)}
                placeholder="Brief summary shown on temple cards..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">History &amp; Significance</label>
              <textarea
                rows={3}
                value={tHistory}
                onChange={(e) => setTHistory(e.target.value)}
                placeholder="Historical background, tradition, deities, architecture..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-base sm:text-sm"
              />
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-3 space-y-2.5">
              <p className="text-xs font-semibold text-[var(--foreground)]">Seasonal Darshan Timings</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={tMorning}
                  onChange={(e) => setTMorning(e.target.value)}
                  placeholder="Summer Morning"
                  className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={tEvening}
                  onChange={(e) => setTEvening(e.target.value)}
                  placeholder="Summer Evening"
                  className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={tWinterMorning}
                  onChange={(e) => setTWinterMorning(e.target.value)}
                  placeholder="Winter Morning"
                  className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={tWinterEvening}
                  onChange={(e) => setTWinterEvening(e.target.value)}
                  placeholder="Winter Evening"
                  className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={tTimingNote}
                onChange={(e) => setTTimingNote(e.target.value)}
                placeholder="Timing note..."
                className="w-full rounded-lg border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Best Visiting Time</label>
                <input
                  type="text"
                  value={tBestTime}
                  onChange={(e) => setTBestTime(e.target.value)}
                  placeholder="Weekday mornings"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Entry Fee</label>
                <input
                  type="text"
                  value={tFee}
                  onChange={(e) => setTFee(e.target.value)}
                  placeholder="Free"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">
                Aarti Schedule (1 per line: Name | Time | Description)
              </label>
              <textarea
                rows={2}
                value={tAartiLines}
                onChange={(e) => setTAartiLines(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">
                Temple Rules (1 per line)
              </label>
              <textarea
                rows={2}
                value={tRulesLines}
                onChange={(e) => setTRulesLines(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">
                Visitor Tips (1 per line)
              </label>
              <textarea
                rows={2}
                value={tTipsLines}
                onChange={(e) => setTTipsLines(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Nearby Places (comma separated)</label>
                <input
                  type="text"
                  value={tNearby}
                  onChange={(e) => setTNearby(e.target.value)}
                  placeholder="Nidhivan, Keshi Ghat"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Google Maps Query</label>
                <input
                  type="text"
                  value={tMapQuery}
                  onChange={(e) => setTMapQuery(e.target.value)}
                  placeholder="Temple Name Vrindavan"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={tLat}
                  onChange={(e) => setTLat(e.target.value)}
                  placeholder="e.g. 27.5806"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--muted)]">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={tLng}
                  onChange={(e) => setTLng(e.target.value)}
                  placeholder="e.g. 77.7006"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">
                Distances (1 per line: Place | Distance | Est. Time)
              </label>
              <textarea
                rows={2}
                value={tDistancesLines}
                onChange={(e) => setTDistancesLines(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-mono"
              />
            </div>

            {/* Visit Guide */}
            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
                Visit Guide (Duration, Crowd &amp; Visitor Tips)
              </summary>
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Recommended Duration (e.g. 1.5 - 2 hours)"
                    value={tRecommendedDuration}
                    onChange={(e) => setTRecommendedDuration(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Crowd Info (e.g. High on weekends/festivals)"
                    value={tCrowdInfo}
                    onChange={(e) => setTCrowdInfo(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="First-Time Visitor Guide (1 per line)"
                  value={tFirstTimeGuideLines}
                  onChange={(e) => setTFirstTimeGuideLines(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Family Tips (1 per line)"
                  value={tFamilyTipsLines}
                  onChange={(e) => setTFamilyTipsLines(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  placeholder="Elderly Visitor Tips (1 per line)"
                  value={tElderlyTipsLines}
                  onChange={(e) => setTElderlyTipsLines(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>
            </details>

            {/* How to Reach */}
            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
                How to Reach (Rail, Bus, Airport, Parking)
              </summary>
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Nearest Railway Station"
                    value={tNearestRail}
                    onChange={(e) => setTNearestRail(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Nearest Bus Stand"
                    value={tNearestBus}
                    onChange={(e) => setTNearestBus(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Nearest Airport"
                    value={tAirport}
                    onChange={(e) => setTAirport(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Parking Information"
                    value={tParkingInfo}
                    onChange={(e) => setTParkingInfo(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Local Transport options (1 per line)"
                  value={tLocalTransportLines}
                  onChange={(e) => setTLocalTransportLines(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Directions URL (optional)"
                  value={tDirectionsUrl}
                  onChange={(e) => setTDirectionsUrl(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>
            </details>

            {/* Facilities */}
            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
                Facilities (Water, Toilets, Footwear, Wheelchair, Cloakroom)
              </summary>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Drinking Water"
                  value={tDrinkingWater}
                  onChange={(e) => setTDrinkingWater(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Toilets"
                  value={tToilets}
                  onChange={(e) => setTToilets(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Footwear Storage"
                  value={tFootwearStorage}
                  onChange={(e) => setTFootwearStorage(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Wheelchair Access"
                  value={tWheelchairAccess}
                  onChange={(e) => setTWheelchairAccess(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Seating"
                  value={tSeating}
                  onChange={(e) => setTSeating(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Cloakroom"
                  value={tCloakroom}
                  onChange={(e) => setTCloakroom(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>
            </details>

            {/* Visitor Policies */}
            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
                Visitor Policies (Photography, Mobile, Dress Code, Luggage)
              </summary>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Photography Policy"
                  value={tPhotography}
                  onChange={(e) => setTPhotography(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Mobile Phones Policy"
                  value={tMobilePhones}
                  onChange={(e) => setTMobilePhones(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Dress Code"
                  value={tDressCode}
                  onChange={(e) => setTDressCode(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Luggage Restrictions"
                  value={tLuggageRestrictions}
                  onChange={(e) => setTLuggageRestrictions(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>
            </details>

            {/* Verification Details */}
            <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
              <summary className="cursor-pointer text-xs font-semibold text-[var(--foreground)]">
                Verification Metadata (Status, Last Verified, Fields)
              </summary>
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={tVerificationDetailStatus}
                    onChange={(e) => setTVerificationDetailStatus(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  >
                    <option value="needs_review">needs_review</option>
                    <option value="verified">verified</option>
                    <option value="unverified">unverified</option>
                    <option value="sample">sample</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Last Verified At (YYYY-MM-DD)"
                    value={tLastVerifiedAt}
                    onChange={(e) => setTLastVerifiedAt(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Verified Fields (comma-separated, e.g. timings, aarti, address)"
                  value={tVerifiedFields}
                  onChange={(e) => setTVerifiedFields(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>
            </details>

            {/* Mandir Cover Image Upload, Preset & Live Preview */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[var(--foreground)]">
                  Mandir Cover Image
                </label>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[var(--border)] px-3 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setBusy(true);
                      setError(null);
                      try {
                        const { url, viaFallback } = await uploadCoverImage(file, "temples");
                        setTImage(url);
                        setMessage(
                          viaFallback
                            ? "Image compressed & ready (saved inline—Firebase Storage not required)."
                            : "Uploaded Mandir cover image to Firebase Storage."
                        );
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Image upload failed. Check Firebase Storage rules or paste an image URL."
                        );
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                </label>
              </div>

              <div className="relative h-32 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-white">
                <SafeImage
                  src={tImage || "/images/temples/banke-bihari.svg"}
                  alt={tName || "Mandir cover preview"}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <select
                  value={
                    TEMPLE_IMAGE_PRESETS.some((p) => p.value === tImage)
                      ? tImage
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) setTImage(e.target.value);
                  }}
                  className="rounded-xl border border-[var(--border)] bg-white px-2.5 py-2 text-xs"
                >
                  <option value="">Custom / Uploaded URL</option>
                  {TEMPLE_IMAGE_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={tImage}
                  onChange={(e) => setTImage(e.target.value)}
                  placeholder="https://... or /images/temples/..."
                  className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[var(--foreground)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={tIsPopular}
                  onChange={(e) => setTIsPopular(e.target.checked)}
                  className="h-4 w-4 accent-[var(--primary)]"
                />
                <span>Mark as Popular Temple</span>
              </label>
            </div>

            <TranslationsEditor
              entityKind="temple"
              value={tTranslations}
              onChange={setTTranslations}
            />

            {/* Temple Gallery (Multi-Image Upload + Video/CDN URLs) */}
            <MultiImageGalleryField
              label="Upload Multiple Photos"
              folder="temples"
              items={tGalleryLines
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean)
                .map((line) => {
                  const [url, typeRaw, caption] = line.split("|").map((s) => s.trim());
                  return {
                    url,
                    type: typeRaw === "video" ? ("video" as const) : ("image" as const),
                    ...(caption ? { caption } : {}),
                  };
                })}
              onChange={(next) =>
                setTGalleryLines(
                  next
                    .map((g) => [g.url, g.type, g.caption].filter(Boolean).join(" | "))
                    .join("\n")
                )
              }
              coverUrl={tImage}
              onSetCover={setTImage}
              disabled={busy}
            />

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-3.5 space-y-2">
              <label className="block text-xs font-semibold text-[var(--foreground)]">
                Photos &amp; Videos Gallery (CDN URLs, 1 per line)
              </label>
              <p className="text-[11px] text-[var(--muted)]">
                Paste image/video CDN or YouTube URLs. Optional format:{" "}
                <code className="font-mono">URL | image or video | Caption</code>
              </p>
              <textarea
                rows={3}
                value={tGalleryLines}
                onChange={(e) => setTGalleryLines(e.target.value)}
                placeholder={`https://cdn.example.com/prem-mandir-night.jpg | image | Evening illumination\nhttps://cdn.example.com/aarti.mp4 | video | Evening Aarti`}
                className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 font-mono text-xs"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {message && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {/* Fellow Notes */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">
                Fellow Notes (local ground-reality bullets, 1 per line)
              </label>
              <textarea
                rows={2}
                value={tFellowNotesLines}
                onChange={(e) => setTFellowNotesLines(e.target.value)}
                placeholder="e.g., Avoid VIP touts near gate 2.\nMorning 7–8 AM has shortest queue."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#ecece9]">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] cursor-pointer disabled:opacity-60"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {busy
                    ? "Saving..."
                    : editingTempleId
                      ? `Update ${PLACE_TYPES.find((p) => p.value === tPlaceType)?.label || "Entry"}`
                      : `Save ${PLACE_TYPES.find((p) => p.value === tPlaceType)?.label || "Entry"}`}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetTempleForm();
                  setTempleModalOpen(false);
                }}
                className="rounded-full border border-[#e5e5e2] bg-white px-5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
          </AdminModal>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredTemples.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-[#d9d9d6] bg-white p-8 text-center text-sm text-[#666666]">
                No temples match your filter. Click <strong>+ Add Temple</strong> to create one.
              </div>
            ) : (
              filteredTemples.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-[22px] border border-[#e5e5e2] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,15,15,0.03)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#f2f2f0]">
                    <SafeImage src={t.image} alt={t.name} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-[#111111] truncate">{t.name}</p>
                      <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold capitalize text-white">
                        {t.placeType === "explore"
                          ? t.exploreCategory || "explore"
                          : t.placeType || "temple"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                          t.verificationStatus === "verified"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-[#f2f2f0] text-[#555555]"
                        )}
                      >
                        {t.verificationStatus}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#666666] truncate">
                      {t.destination} · {t.aartiInfo?.length || 0} aartis · {t.templeRules?.length || 0} rules
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${t.name}`}
                    onClick={() => {
                      loadTempleIntoForm(t);
                      setTempleModalOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-[#e5e5e2] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${t.name}`}
                    onClick={() =>
                      setConfirmDelete({
                        title: `Delete temple "${t.name}"?`,
                        onConfirm: async () => {
                          await deleteTemple(t.id);
                          await loadAll();
                          setMessage(`Deleted "${t.name}".`);
                        },
                      })
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {/* Tab 3: Manage Local Guide / Shops */}
      {activeTab === "local-guide" && (() => {
        const q = listSearch.trim().toLowerCase();
        const filteredLocal = localList.filter((p) => {
          if (selectedCityFilter !== "all" && !matchesPlaceId(p.place_id, selectedCityFilter)) return false;
          return !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.destination.toLowerCase().includes(q);
        });
        return (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search hotels, food, shops..."
                aria-label="Search hotels and local places"
                className="h-10 w-full rounded-full border border-[#e5e5e2] bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingLocalId(null);
                setLPlaceId(selectedCityFilter === "all" ? DEFAULT_PLACE_ID : selectedCityFilter);
                setLName("");
                setLLocation("");
                setLDesc("");
                setLLat("");
                setLLng("");
                setLTranslations({});
                setLocalModalOpen(true);
              }}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Hotel / Place</span>
            </button>
          </div>

          <AdminModal
            open={localModalOpen}
            onClose={() => setLocalModalOpen(false)}
            title={editingLocalId ? "Edit Hotel / Local Place" : "Add Hotel / Local Place"}
            subtitle="Manage verified stays, sattvic dining, prasad shops and essentials."
            size="lg"
          >
          <form
            onSubmit={handleSaveLocal}
            className="space-y-4"
          >
            <JsonAutofillBox
              label="Paste Shop / Local Place JSON"
              disabled={busy}
              onAutofillSingle={(raw) => {
                setEditingLocalId(raw.id ? String(raw.id) : null);
                setLName(String(raw.name || ""));
                const cat = String(raw.category || "Prasad Shops");
                setLCat(LOCAL_CATEGORIES.includes(cat as LocalPlaceCategory) ? (cat as LocalPlaceCategory) : "Prasad Shops");
                const dst = String(raw.destination || "Vrindavan");
                setLDest(DESTINATIONS.includes(dst as DestinationName) ? (dst as DestinationName) : "Vrindavan");
                setLLocation(String(raw.location || ""));
                setLDesc(String(raw.description || ""));
                setLPrice(String(raw.priceRange || "₹100 – ₹400"));
                setLHours(String(raw.openingHours || "7:00 AM – 9:30 PM"));
                setLContact(String(raw.contactPlaceholder || "+91 00000 00000"));
                setMessage(`Autofilled "${String(raw.name || "Local Place")}".`);
              }}
              onBulkImport={async (items) => {
                setBusy(true);
                try {
                  for (const raw of items) {
                    const name = String(raw.name || "Local Place");
                    const cat = LOCAL_CATEGORIES.includes(String(raw.category) as LocalPlaceCategory)
                      ? (String(raw.category) as LocalPlaceCategory)
                      : "Prasad Shops";
                    const dst = DESTINATIONS.includes(String(raw.destination) as DestinationName)
                      ? (String(raw.destination) as DestinationName)
                      : "Vrindavan";
                    await upsertLocalPlace({
                      id: String(raw.id || `${slugify(name)}-${Date.now().toString().slice(-4)}`),
                      name,
                      category: cat,
                      destination: dst,
                      location: String(raw.location || `${dst}, Uttar Pradesh`),
                      description: String(raw.description || ""),
                      image: String(raw.image || "/images/local-places/prasad.svg"),
                      priceRange: String(raw.priceRange || "₹100 – ₹400"),
                      openingHours: String(raw.openingHours || "7:00 AM – 9:30 PM"),
                      contactPlaceholder: String(raw.contactPlaceholder || "+91 00000 00000"),
                      rating: Number(raw.rating || 4.5),
                      verificationStatus: (raw.verificationStatus as LocalPlace["verificationStatus"]) || "verified",
                      highlights: Array.isArray(raw.highlights) ? raw.highlights.map(String) : [cat, dst],
                      mapQuery: String(raw.mapQuery || `${name} ${dst}`),
                    });
                  }
                  await loadAll();
                  setMessage(`Imported ${items.length} local places to Firestore.`);
                } finally {
                  setBusy(false);
                }
              }}
            />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--muted)]">City *</label>
              <select
                value={lPlaceId}
                onChange={(e) => setLPlaceId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-medium"
              >
                {placesList.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name} ({city.name_hi})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={lName}
              onChange={(e) => setLName(e.target.value)}
              placeholder="Shop, Hotel, or Service Name"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={lCat}
                onChange={(e) => setLCat(e.target.value as LocalPlaceCategory)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2.5 text-xs"
              >
                {LOCAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                list="local-dest-options"
                value={lDest}
                onChange={(e) => setLDest(e.target.value)}
                placeholder="Area / town..."
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2.5 text-xs"
              />
              <datalist id="local-dest-options">
                {Array.from(
                  new Set(
                    destinationsList
                      .filter((d) => matchesPlaceId(d.place_id, lPlaceId))
                      .map((d) => d.name)
                  )
                ).map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <input
              type="text"
              value={lLocation}
              onChange={(e) => setLLocation(e.target.value)}
              placeholder="Street / Area Address"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={2}
              value={lDesc}
              onChange={(e) => setLDesc(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={lPrice}
                onChange={(e) => setLPrice(e.target.value)}
                placeholder="Price range"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={lHours}
                onChange={(e) => setLHours(e.target.value)}
                placeholder="Opening hours"
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              value={lContact}
              onChange={(e) => setLContact(e.target.value)}
              placeholder="Contact phone"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                value={lLat}
                onChange={(e) => setLLat(e.target.value)}
                placeholder="Latitude (e.g. 27.5806)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
              />
              <input
                type="number"
                step="any"
                value={lLng}
                onChange={(e) => setLLng(e.target.value)}
                placeholder="Longitude (e.g. 77.7006)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
              />
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--foreground)]">Cover Image</span>
                <label className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--primary)] cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setBusy(true);
                      try {
                        const { url, viaFallback } = await uploadCoverImage(file, "local-places");
                        setLImage(url);
                        setMessage(
                          viaFallback
                            ? "Image compressed & ready."
                            : "Uploaded image to Firebase Storage."
                        );
                      } catch (err) {
                        setError(err instanceof Error ? err.message : "Upload failed.");
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                </label>
              </div>
              <div className="relative h-24 w-full overflow-hidden rounded-xl border border-[var(--border)] bg-white">
                <SafeImage src={lImage} alt={lName || "Shop preview"} />
              </div>
              <input
                type="text"
                value={lImage}
                onChange={(e) => setLImage(e.target.value)}
                placeholder="https://... or /images/local-places/..."
                className="w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs"
              />
            </div>
            <MultiImageGalleryField
              label="Place Photos (Multiple)"
              folder="local-places"
              items={lGallery}
              onChange={setLGallery}
              coverUrl={lImage}
              onSetCover={setLImage}
              disabled={busy}
            />
            <TranslationsEditor
              entityKind="localPlace"
              value={lTranslations}
              onChange={setLTranslations}
            />
            <div className="flex gap-2 pt-3 border-t border-[#ecece9]">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{busy ? "Saving..." : editingLocalId ? "Update Place" : "Save Place"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingLocalId(null);
                  setLocalModalOpen(false);
                }}
                className="rounded-full border border-[#e5e5e2] bg-white px-5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
          </AdminModal>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredLocal.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-[#d9d9d6] bg-white p-8 text-center text-sm text-[#666666]">
                No hotels or local places match your filter. Click <strong>+ Add Hotel / Place</strong> to create one.
              </div>
            ) : (
              filteredLocal.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-[22px] border border-[#e5e5e2] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,15,15,0.03)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#f2f2f0]">
                    <SafeImage src={p.image} alt={p.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#111111] truncate">{p.name}</p>
                    <p className="mt-0.5 text-xs text-[#666666] truncate">
                      {p.category} · {p.destination} · {p.priceRange}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${p.name}`}
                    onClick={() => {
                      setEditingLocalId(p.id);
                      setLPlaceId(p.place_id || DEFAULT_PLACE_ID);
                      setLName(p.name);
                      setLCat(p.category);
                      setLDest(p.destination);
                      setLLocation(p.location);
                      setLDesc(p.description);
                      setLPrice(p.priceRange);
                      setLHours(p.openingHours);
                      setLContact(p.contactPlaceholder);
                      setLLat(typeof p.latitude === "number" ? String(p.latitude) : "");
                      setLLng(typeof p.longitude === "number" ? String(p.longitude) : "");
                      setLImage(p.image);
                      setLGallery(
                        (p.gallery || []).map((g) => ({
                          url: g.url,
                          type: g.type === "video" ? "video" : "image",
                          ...(g.caption ? { caption: g.caption } : {}),
                        }))
                      );
                      setLTranslations(p.translations || {});
                      setLocalModalOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-[#e5e5e2] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${p.name}`}
                    onClick={() =>
                      setConfirmDelete({
                        title: `Delete "${p.name}"?`,
                        onConfirm: async () => {
                          await deleteLocalPlace(p.id);
                          await loadAll();
                          setMessage(`Deleted "${p.name}".`);
                        },
                      })
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {/* Tab 4: Manage Travel Guides */}
      {activeTab === "travel-guides" && (() => {
        const q = listSearch.trim().toLowerCase();
        const filteredGuides = guidesList.filter((g) => {
          if (selectedCityFilter !== "all" && !matchesPlaceId(g.place_id, selectedCityFilter)) return false;
          return !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
        });
        return (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666666]" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search travel guides..."
                aria-label="Search travel guides"
                className="h-10 w-full rounded-full border border-[#e5e5e2] bg-white pl-10 pr-4 text-sm text-[#111111] placeholder:text-[#888888] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingGuideId(null);
                setGTitle("");
                setGSubtitle("");
                setGSummary("");
                setGBody("");
                setGPreview(false);
                setGTranslations({});
                setGuideModalOpen(true);
              }}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Guide</span>
            </button>
          </div>

          <AdminModal
            open={guideModalOpen}
            onClose={() => setGuideModalOpen(false)}
            title={editingGuideId ? "Edit Travel Guide" : "Add Travel Guide"}
            subtitle="Write in Markdown with live preview or paste JSON to autofill."
            size="lg"
          >
          <form
            onSubmit={handleSaveGuide}
            className="space-y-4"
          >
            <JsonAutofillBox
              label="Paste Travel Guide JSON"
              disabled={busy}
              onAutofillSingle={(raw) => {
                setGTitle(String(raw.title || ""));
                setGSubtitle(String(raw.subtitle || ""));
                setGCat((raw.category as TravelGuide["category"]) || "Planning");
                setGSummary(String(raw.summary || ""));
                const firstSec = Array.isArray(raw.sections) && raw.sections[0]?.content
                  ? Array.isArray(raw.sections[0].content)
                    ? raw.sections[0].content.join("\n\n")
                    : String(raw.sections[0].content)
                  : "";
                setGBody(firstSec);
                setMessage(`Autofilled guide "${String(raw.title || "Guide")}".`);
              }}
              onBulkImport={async (items) => {
                setBusy(true);
                try {
                  for (const raw of items) {
                    const title = String(raw.title || "Travel Guide");
                    const id = String(raw.id || slugify(title));
                    await upsertTravelGuide({
                      id,
                      slug: String(raw.slug || id),
                      title,
                      subtitle: String(raw.subtitle || ""),
                      category: (raw.category as TravelGuide["category"]) || "Planning",
                      readTime: String(raw.readTime || "4 min read"),
                      image: String(raw.image || "/images/guides/guide-default.svg"),
                      summary: String(raw.summary || title),
                      keyTakeaways: Array.isArray(raw.keyTakeaways) ? raw.keyTakeaways.map(String) : [],
                      sections: Array.isArray(raw.sections)
                        ? raw.sections
                        : [{ heading: "Overview", content: [String(raw.summary || title)] }],
                      relatedDestinations: Array.isArray(raw.relatedDestinations)
                        ? (raw.relatedDestinations as DestinationName[])
                        : ["Vrindavan"],
                    });
                  }
                  await loadAll();
                  setMessage(`Imported ${items.length} travel guides to Firestore.`);
                } finally {
                  setBusy(false);
                }
              }}
            />
            <input
              type="text"
              required
              value={gTitle}
              onChange={(e) => setGTitle(e.target.value)}
              placeholder="Guide Title"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-base sm:text-sm"
            />
            <input
              type="text"
              value={gSubtitle}
              onChange={(e) => setGSubtitle(e.target.value)}
              placeholder="Subtitle"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <select
              value={gCat}
              onChange={(e) => setGCat(e.target.value as TravelGuide["category"])}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            >
              <option value="Getting Around">Getting Around</option>
              <option value="Temple Etiquette">Temple Etiquette</option>
              <option value="Planning">Planning</option>
              <option value="Safety & Care">Safety &amp; Care</option>
            </select>
            <textarea
              rows={2}
              value={gSummary}
              onChange={(e) => setGSummary(e.target.value)}
              placeholder="Short summary..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[var(--muted)]">
                  Article Content (Markdown supported)
                </label>
                <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setGPreview(false)}
                    className={`rounded-full px-2.5 py-0.5 cursor-pointer ${
                      !gPreview ? "bg-white text-[var(--foreground)] shadow-xs" : "text-[var(--muted)]"
                    }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setGPreview(true)}
                    className={`rounded-full px-2.5 py-0.5 cursor-pointer ${
                      gPreview ? "bg-white text-[var(--foreground)] shadow-xs" : "text-[var(--muted)]"
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {gPreview ? (
                <div className="min-h-[160px] max-h-[340px] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--background)] p-3.5">
                  {gBody.trim() ? (
                    <MarkdownContent content={gBody} />
                  ) : (
                    <p className="text-xs text-[var(--muted)]">
                      Paste Markdown in the Write tab to preview it here.
                    </p>
                  )}
                </div>
              ) : (
                <textarea
                  rows={8}
                  value={gBody}
                  onChange={(e) => setGBody(e.target.value)}
                  placeholder={`Paste Markdown here...\n\n## Key Takeaways\n- First tip\n\n## Getting Started\nWrite **bold**, *italic*, - bullets, or > quotes.`}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 font-mono text-xs"
                />
              )}
            </div>
            <TranslationsEditor
              entityKind="travelGuide"
              value={gTranslations}
              onChange={setGTranslations}
            />
            <div className="flex gap-2 pt-3 border-t border-[#ecece9]">
              <button
                type="submit"
                disabled={busy}
                className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2a2a2a] disabled:opacity-60 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{busy ? "Saving..." : editingGuideId ? "Update Guide" : "Publish Guide"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingGuideId(null);
                  setGuideModalOpen(false);
                }}
                className="rounded-full border border-[#e5e5e2] bg-white px-5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
          </AdminModal>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredGuides.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-dashed border-[#d9d9d6] bg-white p-8 text-center text-sm text-[#666666]">
                No travel guides match your filter. Click <strong>+ Add Guide</strong> to publish one.
              </div>
            ) : (
              filteredGuides.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-3 rounded-[22px] border border-[#e5e5e2] bg-white p-4 shadow-[0_2px_10px_rgba(15,15,15,0.03)]"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#111111] truncate">{g.title}</p>
                  <p className="mt-0.5 text-xs text-[#666666] truncate">
                    {g.category} · {g.readTime}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${g.title}`}
                    onClick={() => {
                      setEditingGuideId(g.id);
                      setGTitle(g.title);
                      setGSubtitle(g.subtitle);
                      setGCat(g.category);
                      setGSummary(g.summary);
                      setGBody(guideSectionsToMarkdown(g));
                      setGPreview(false);
                      setGTranslations(g.translations || {});
                      setGuideModalOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-[#e5e5e2] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${g.title}`}
                    onClick={() =>
                      setConfirmDelete({
                        title: `Delete guide "${g.title}"?`,
                        onConfirm: async () => {
                          await deleteTravelGuide(g.id);
                          await loadAll();
                          setMessage(`Deleted "${g.title}".`);
                        },
                      })
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              ))
            )}
          </div>
        </div>
        );
      })()}

      {activeTab === "community" && (
        <div className="mt-6">
          <AdminSubmissionsTab
            places={placesList}
            selectedCityFilter={selectedCityFilter}
            onRefreshParent={loadAll}
          />
        </div>
      )}

      {/* Upload Gallery Video Modal */}
      <AdminModal
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        title="Upload Temple Video"
        subtitle="Upload a short temple darshan or aarti video to Cloudinary CDN."
        size="lg"
      >
        {templesList.length > 0 && <AdminVideoForm temples={templesList} />}
      </AdminModal>

      {/* Accessible Confirm Delete Modal */}
      <AdminModal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Confirm Delete"
        subtitle="This action removes the record from Firestore immediately."
        size="md"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-[#111111] font-medium">
              {confirmDelete.title}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-[#e5e5e2] bg-white px-5 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const target = confirmDelete;
                  setConfirmDelete(null);
                  setBusy(true);
                  setError(null);
                  try {
                    await target.onConfirm();
                  } catch (err) {
                    setError(formatFirestoreError(err, "Delete failed."));
                  } finally {
                    setBusy(false);
                  }
                }}
                className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {busy ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
