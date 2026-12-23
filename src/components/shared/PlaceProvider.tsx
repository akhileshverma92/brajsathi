"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { fetchPlaces } from "@/lib/firestore-data";
import { DEFAULT_PLACE, DEFAULT_PLACE_ID } from "@/lib/places";
import type { Place } from "@/types";

const ACTIVE_PLACE_KEY = "teerthwise_active_place_v1";

const RESERVED_SEGMENTS = new Set([
  "",
  "admin",
  "api",
  "auth",
  "braj-verified",
  "destinations",
  "early-access",
  "explore",
  "info",
  "local-guide",
  "plan-yatra",
  "saved",
  "temples",
  "travel-guide",
]);

interface PlaceContextValue {
  places: Place[];
  activePlace: Place;
  activePlaceId: string;
  hasSelectedPlace: boolean;
  selectionChecked: boolean;
  placesLoading: boolean;
  setActivePlace: (slugOrId: string) => void;
  refreshPlaces: () => Promise<void>;
}

const PlaceContext = createContext<PlaceContextValue | null>(null);

function PlaceUrlSync({
  places,
  selectedSlug,
  onSync,
}: {
  places: Place[];
  selectedSlug: string;
  onSync: (slug: string) => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const firstSegment = pathname.split("/").filter(Boolean)[0]?.toLowerCase() ?? "";
    if (!firstSegment || RESERVED_SEGMENTS.has(firstSegment)) return;
    const urlMatch = places.find((p) => p.slug.toLowerCase() === firstSegment);
    if (urlMatch && urlMatch.slug.toLowerCase() !== selectedSlug) {
      onSync(urlMatch.slug.toLowerCase());
    }
  }, [pathname, places, selectedSlug, onSync]);

  return null;
}

export function PlaceProvider({ children }: { children: React.ReactNode }) {
  const [places, setPlaces] = useState<Place[]>([DEFAULT_PLACE]);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [selectionChecked, setSelectionChecked] = useState(false);
  const [placesLoading, setPlacesLoading] = useState(true);

  const loadPlaces = useCallback(async () => {
    try {
      const list = await fetchPlaces();
      const activeOnly = list.filter((p) => p.is_active !== false);
      if (activeOnly.length === 0) {
        setPlaces([DEFAULT_PLACE]);
      } else {
        // Ensure Mathura (Braj) is always available alongside Firestore places
        const hasDefault = activeOnly.some(
          (p) =>
            p.id.toLowerCase() === DEFAULT_PLACE_ID ||
            p.slug.toLowerCase() === DEFAULT_PLACE_ID
        );
        setPlaces(hasDefault ? activeOnly : [DEFAULT_PLACE, ...activeOnly]);
      }
    } finally {
      setPlacesLoading(false);
    }
  }, []);

  // Load saved choice from localStorage on mount (no default city on first visit)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_PLACE_KEY);
      if (saved && saved.trim()) {
        setSelectedSlug(saved.trim().toLowerCase());
      }
    } catch {
      // Ignore storage errors
    } finally {
      setSelectionChecked(true);
    }
    loadPlaces();
  }, [loadPlaces]);

  const setActivePlace = useCallback((slugOrId: string) => {
    const clean = slugOrId.trim().toLowerCase();
    if (!clean) return;
    setSelectedSlug(clean);
    try {
      window.localStorage.setItem(ACTIVE_PLACE_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const matchedPlace = useMemo(() => {
    if (!selectedSlug) return null;
    return (
      places.find(
        (p) =>
          p.slug.toLowerCase() === selectedSlug ||
          p.id.toLowerCase() === selectedSlug
      ) ?? null
    );
  }, [places, selectedSlug]);

  const hasSelectedPlace = Boolean(matchedPlace);

  const activePlace = useMemo(() => {
    if (matchedPlace) return matchedPlace;
    return (
      places.find(
        (p) =>
          p.id.toLowerCase() === DEFAULT_PLACE_ID ||
          p.slug.toLowerCase() === DEFAULT_PLACE_ID
      ) ??
      DEFAULT_PLACE
    );
  }, [matchedPlace, places]);

  const value = useMemo<PlaceContextValue>(
    () => ({
      places,
      activePlace,
      activePlaceId: activePlace.id,
      hasSelectedPlace,
      selectionChecked,
      placesLoading,
      setActivePlace,
      refreshPlaces: loadPlaces,
    }),
    [
      places,
      activePlace,
      hasSelectedPlace,
      selectionChecked,
      placesLoading,
      setActivePlace,
      loadPlaces,
    ]
  );

  return (
    <PlaceContext.Provider value={value}>
      <Suspense fallback={null}>
        <PlaceUrlSync
          places={places}
          selectedSlug={selectedSlug}
          onSync={setActivePlace}
        />
      </Suspense>
      {children}
    </PlaceContext.Provider>
  );
}

export function usePlace() {
  const ctx = useContext(PlaceContext);
  if (!ctx) {
    return {
      places: [DEFAULT_PLACE],
      activePlace: DEFAULT_PLACE,
      activePlaceId: DEFAULT_PLACE_ID,
      hasSelectedPlace: false,
      selectionChecked: true,
      placesLoading: false,
      setActivePlace: () => {},
      refreshPlaces: async () => {},
    };
  }
  return ctx;
}
