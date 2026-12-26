"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_PLACE, DEFAULT_PLACE_ID } from "@/lib/places";
import { useGetPlacesQuery } from "@/store/api/teerthwiseApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setSelectedPlaceSlug } from "@/store/slices/appSlice";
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
  const dispatch = useAppDispatch();
  const selectedSlug = useAppSelector((s) => s.app.selectedPlaceSlug);
  const selectionChecked = useAppSelector((s) => s.app.selectionChecked);

  // Official RTK Query cached Firestore read — deduplicated across the entire app
  const { data: fetchedPlaces, isLoading, refetch } = useGetPlacesQuery();

  const places = useMemo<Place[]>(() => {
    const activeOnly = (fetchedPlaces || []).filter((p) => p.is_active !== false);
    if (activeOnly.length === 0) return [DEFAULT_PLACE];
    const hasDefault = activeOnly.some(
      (p) =>
        p.id.toLowerCase() === DEFAULT_PLACE_ID ||
        p.slug.toLowerCase() === DEFAULT_PLACE_ID
    );
    return hasDefault ? activeOnly : [DEFAULT_PLACE, ...activeOnly];
  }, [fetchedPlaces]);

  const setActivePlace = useCallback(
    (slugOrId: string) => {
      const clean = slugOrId.trim().toLowerCase();
      if (!clean) return;
      dispatch(setSelectedPlaceSlug(clean));
      try {
        window.localStorage.setItem(ACTIVE_PLACE_KEY, clean);
      } catch {
        // Ignore storage errors
      }
    },
    [dispatch]
  );

  const refreshPlaces = useCallback(async () => {
    await refetch();
  }, [refetch]);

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
      ) ?? DEFAULT_PLACE
    );
  }, [matchedPlace, places]);

  const value = useMemo<PlaceContextValue>(
    () => ({
      places,
      activePlace,
      activePlaceId: activePlace.id,
      hasSelectedPlace,
      selectionChecked,
      placesLoading: isLoading,
      setActivePlace,
      refreshPlaces,
    }),
    [
      places,
      activePlace,
      hasSelectedPlace,
      selectionChecked,
      isLoading,
      setActivePlace,
      refreshPlaces,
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
