export type DestinationName = string;

export interface CityHelplineItem {
  label: string;
  number: string;
  note?: string;
}

export interface CityEssentialPoint {
  name: string;
  location: string;
  note?: string;
}

export interface CityOfficialPortal {
  label: string;
  url: string;
  note?: string;
}

export interface CityEssentials {
  helplines?: CityHelplineItem[];
  lostAndFound?: CityEssentialPoint[];
  freeWaterAndAnnakshetra?: CityEssentialPoint[];
  toutWarnings?: string[];
  officialPortals?: CityOfficialPortal[];
}

export interface Place {
  id: string;
  name: string;
  name_hi: string;
  slug: string;
  state: string;
  cover_image: string;
  lat: number;
  lng: number;
  zoom: number;
  is_active: boolean;
  is_popular?: boolean;
  hero_images?: string[];
  essentials?: CityEssentials;
}

export interface PlaceEvent {
  id: string;
  place_id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image?: string;
}

export interface LocalizedContentFields {
  name?: string;
  title?: string;
  subtitle?: string;
  tagline?: string;
  description?: string;
  history?: string;
  summary?: string;
  highlights?: string[];
  templeRules?: string[];
  visitorTips?: string[];
}

export type TranslationsMap = Record<string, LocalizedContentFields>;

export type VerificationStatus = "sample" | "unverified" | "verified";

export type AttractionCategory =
  | "Temples"
  | "Ghats"
  | "Gardens"
  | "Historical Places"
  | "Spiritual Attractions";

export interface EarlyAccessEntry {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface LastMileParkingPin {
  name: string;
  distance?: string;
  mapUrl?: string;
  note?: string;
}

export interface LastMileFareRange {
  mode: string;
  route?: string;
  sharedFare?: string;
  reservedFare?: string;
}

export interface LastMileAccessInfo {
  stationExitGate?: string | null;
  noCarZone?: string | null;
  barricadeNote?: string | null;
  parkingPins?: LastMileParkingPin[];
  fareRanges?: LastMileFareRange[];
}

export interface TempleFacilityFlags {
  stepFree?: boolean;
  batteryCart?: boolean;
  seating?: boolean;
  cloakroom?: boolean;
  phoneLocker?: boolean;
  washroom?: boolean;
}

export interface Destination {
  id: string;
  place_id?: string;
  slug: string;
  name: DestinationName;
  tagline: string;
  description: string;
  history: string;
  image: string;
  attractionCount: number;
  bestTimeToVisit: string;
  nearestRailStation: string;
  distanceFromMathura: string;
  highlights: string[];
  mapQuery: string;
  featuredCategories: AttractionCategory[];
  lastMileAccess?: LastMileAccessInfo;
  translations?: TranslationsMap;
  gallery?: TempleMediaItem[];
}

export interface TempleTiming {
  season: string;
  morning: string;
  evening: string;
  note: string;
}

export interface AartiSchedule {
  name: string;
  timing: string;
  description: string;
}

export interface TempleVisitGuide {
  recommendedDuration: string | null;
  bestVisitingTime: string | null;
  crowdInformation: string | null;
  firstTimeVisitorGuide: string[];
  familyTips: string[];
  elderlyVisitorTips: string[];
}

export interface TempleHowToReach {
  nearestRailwayStation: string | null;
  nearestBusStand: string | null;
  airport: string | null;
  localTransport: string[];
  parkingInformation: string | null;
  directionsUrl: string | null;
}

export interface TempleFacilities {
  drinkingWater: string | null;
  toilets: string | null;
  footwearStorage: string | null;
  wheelchairAccess: string | null;
  seating: string | null;
  cloakroom: string | null;
}

export interface TempleVisitorPolicies {
  photography: string | null;
  mobilePhones: string | null;
  dressCode: string | null;
  luggageRestrictions: string | null;
}

export interface TempleVerificationInfo {
  status: string;
  lastVerifiedAt: string | null;
  verifiedFields: string[];
}

export interface TempleReview {
  id: string;
  templeId: string;
  authorId: string;
  authorName: string;
  text: string;
  tag?: string;
  upvoterIds: string[];
  downvoterIds: string[];
  createdAt: string;
}

export interface LocalPlaceReview {
  id: string;
  placeId: string;
  authorId: string;
  authorName: string;
  text: string;
  tag?: string;
  rating?: number;
  upvoterIds: string[];
  downvoterIds: string[];
  createdAt: string;
}

export type VideoPlatform = "instagram" | "youtube";
export type VideoAspectRatio = "9:16" | "16:9";

export interface TempleGalleryVideo {
  id: string;
  type: "video";
  platform: VideoPlatform;
  kind?: "reel" | "post" | "short" | "video";
  title: string;
  url: string;
  embedId: string;
  thumbnailUrl: string | null;
  caption?: string;
  creatorCredit?: string;
  aspectRatio: VideoAspectRatio;
  displayOrder: number;
  isPublished: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface TempleMediaItem {
  url: string;
  type: "image" | "video";
  caption?: string;
}

export type PlaceType = "temple" | "explore" | "trusted";

export type ExploreCategory =
  | "ghats"
  | "kunds"
  | "parikrama"
  | "experiences"
  | "ashrams"
  | "markets"
  | "heritage"
  | "day_trips";

export type BestTimeOfDay = "morning" | "afternoon" | "sunset" | "night";

export interface Temple {
  id: string;
  place_id?: string;
  placeType?: PlaceType;
  exploreCategory?: ExploreCategory | string;
  details?: Record<string, unknown>;
  bestTimeOfDay?: BestTimeOfDay | string;
  crowdLevel?: string;
  fellowNotes?: string[];
  badges?: string[];
  verifiedBy?: "team" | "fellow" | "none";
  slug: string;
  name: string;
  destination: DestinationName;
  description: string;
  history: string;
  image: string;
  morningTiming: string;
  eveningTiming: string;
  bestVisitingTime: string;
  entryFee: string;
  category: string;
  attractionCategory: AttractionCategory;
  verificationStatus: VerificationStatus;
  lastUpdated: string | null;
  timingsBreakdown: TempleTiming[];
  aartiInfo: AartiSchedule[];
  templeRules: string[];
  visitorTips: string[];
  nearbyPlaces: string[];
  distancesFromNearby: { place: string; distance: string; estimatedTime: string }[];
  mapQuery: string;
  latitude?: number | null;
  longitude?: number | null;
  isPopular?: boolean;
  visitGuide?: TempleVisitGuide;
  howToReach?: TempleHowToReach;
  facilities?: TempleFacilities;
  facilityFlags?: TempleFacilityFlags;
  lastMileAccess?: LastMileAccessInfo;
  visitorPolicies?: TempleVisitorPolicies;
  verification?: TempleVerificationInfo;
  translations?: TranslationsMap;
  gallery?: TempleMediaItem[];
}

export type LocalPlaceCategory =
  | "Food & Restaurants"
  | "Prasad Shops"
  | "Sweet Shops"
  | "Hotels & Accommodation"
  | "Dharamshalas"
  | "Parking"
  | "Medical Stores"
  | "Public Facilities"
  | "Local Transport";

export interface LocalPlaceTrustNote {
  verifiedAt?: string | null;
  verifiedMethod?: string | null;
  pureVegConfirmed?: boolean;
  noOnionGarlic?: boolean;
  familyRoomPolicy?: string | null;
  note?: string | null;
}

export interface LocalPlace {
  id: string;
  place_id?: string;
  name: string;
  category: LocalPlaceCategory;
  destination: DestinationName;
  location: string;
  description: string;
  image: string;
  priceRange: string;
  openingHours: string;
  contactPlaceholder: string;
  rating: number;
  verificationStatus: VerificationStatus;
  highlights: string[];
  mapQuery: string;
  latitude?: number | null;
  longitude?: number | null;
  trustNote?: LocalPlaceTrustNote;
  translations?: TranslationsMap;
  gallery?: TempleMediaItem[];
}

export interface TravelGuide {
  id: string;
  place_id?: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "Getting Around" | "Temple Etiquette" | "Planning" | "Safety & Care";
  readTime: string;
  image: string;
  summary: string;
  keyTakeaways: string[];
  sections: {
    heading: string;
    content: string[];
  }[];
  relatedDestinations: DestinationName[];
  featured?: boolean;
  translations?: TranslationsMap;
  gallery?: TempleMediaItem[];
}

export type TripDuration = 1 | 2 | 3 | 4 | 5;
export type TravellerType = "Solo" | "Family" | "Friends" | "Senior Citizens";
export type BudgetTier = "Budget" | "Comfort" | "Premium";
export type TransportPreference = "Walking" | "E-rickshaw" | "Auto" | "Private Car";

export interface ItineraryStop {
  id: string;
  timeSlot: string;
  title: string;
  type: "Temple" | "Rest" | "Food" | "Travel" | "Ghat";
  destination: DestinationName;
  duration: string;
  notes: string;
  mapQuery?: string;
  templeSlug?: string;
  darshanTimings?: string;
  seasonalTimings?: TempleTiming[];
  entryFee?: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  focusDestination: DestinationName;
  estimatedTravelDuration: string;
  stops: ItineraryStop[];
  foodSuggestion: string;
}

export interface ItineraryPlan {
  id: string;
  title: string;
  destinations: DestinationName[];
  duration: TripDuration;
  travellerType: TravellerType;
  budget: BudgetTier;
  transport: TransportPreference;
  estimatedBudgetRange: string;
  days: ItineraryDay[];
  createdAt?: string;
}

export type SavedItemType = "temple" | "destination" | "local-place";

export interface SavedItem {
  id: string;
  type: SavedItemType;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  savedAt: string;
}

export type Language = "en" | "hi";

export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface TempleSuggestion {
  id: string;
  kind: "new" | "edit" | "destination";
  templeId?: string | null;
  place_id: string;
  templeName: string;
  destination: string;
  morningTiming?: string;
  eveningTiming?: string;
  winterMorningTiming?: string;
  winterEveningTiming?: string;
  rulesNote?: string;
  phoneLockerNote?: string;
  sourceNote?: string;
  originalSnapshot?: {
    templeName?: string;
    morningTiming?: string;
    eveningTiming?: string;
    winterMorningTiming?: string;
    winterEveningTiming?: string;
    rulesNote?: string;
    phoneLockerNote?: string;
  };
  status: SubmissionStatus;
  submittedByUid: string;
  submittedByName: string;
  submittedByEmail?: string;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface PlaceClaimSubmission {
  id: string;
  place_id: string;
  existingPlaceId?: string | null;
  businessName: string;
  category: LocalPlaceCategory;
  destination: string;
  address: string;
  priceRange: string;
  openingHours: string;
  whatsappNumber: string;
  pureVegConfirmed: boolean;
  noOnionGarlic: boolean;
  roomsSummary?: string;
  description: string;
  photoUrls: string[];
  status: SubmissionStatus;
  submittedByUid: string;
  submittedByName: string;
  submittedByEmail?: string;
  createdAt: string;
  reviewedAt?: string | null;
}

export interface CityModerator {
  uid: string;
  name: string;
  email: string;
  role: "city_moderator";
  assignedCityIds: string[];
  isActive: boolean;
  createdAt: string;
}
