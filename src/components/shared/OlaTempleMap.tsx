"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Car,
  ExternalLink,
  Footprints,
  Loader2,
  Navigation,
  X,
} from "lucide-react";
import { usePlace } from "@/components/shared/PlaceProvider";
import type { Temple } from "@/types";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    OlaMaps?: any;
  }
}

type TravelMode = "driving" | "walking";

const MAPLIBRE_CSS_ID = "olamaps-maplibre-css";
const OLA_SDK_SCRIPT_ID = "olamaps-web-sdk-umd";
const OLA_STYLE_URL =
  "https://api.olamaps.io/tiles/vector/v1/styles/default-light-standard/style.json";
const ROUTE_SOURCE_ID = "teerthwise-ola-route";
const ROUTE_LAYER_ID = "teerthwise-ola-route-line";

const KNOWN_AREA_CENTERS: Record<string, [number, number]> = {
  vrindavan: [27.5806, 77.7006],
  mathura: [27.4924, 77.6737],
  barsana: [27.6494, 77.3766],
  govardhan: [27.4981, 77.4659],
  nandgaon: [27.7107, 77.3866],
  gokul: [27.4396, 77.7212],
  ayodhya: [26.7956, 82.1944],
};

// Session-only cache for temple geocoding (never stores user location)
const TEMPLE_GEOCODE_CACHE = new Map<string, [number, number] | null>();

function getAreaCenter(label?: string | null): [number, number] | null {
  if (!label) return null;
  const lower = label.toLowerCase();
  for (const [key, coords] of Object.entries(KNOWN_AREA_CENTERS)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

function loadOlaMapsSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser required"));
      return;
    }

    if (!document.getElementById(MAPLIBRE_CSS_ID)) {
      const link = document.createElement("link");
      link.id = MAPLIBRE_CSS_ID;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";
      document.head.appendChild(link);
    }

    if (typeof window.OlaMaps === "function") {
      resolve();
      return;
    }

    const existing = document.getElementById(
      OLA_SDK_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load maps SDK")),
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.id = OLA_SDK_SCRIPT_ID;
    script.src =
      "https://www.unpkg.com/olamaps-web-sdk@latest/dist/olamaps-web-sdk.umd.js";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load maps SDK"));
    document.head.appendChild(script);
  });
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${Math.max(1, mins)} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

interface SelectedMapPlace {
  name: string;
  nameHi?: string | null;
  category?: string | null;
  address?: string | null;
  lat: number;
  lng: number;
}

function formatCategoryLabel(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return null;
  return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
}

interface OlaTempleMapProps {
  temples: Temple[];
  apiKey: string;
  heightClass?: string;
  className?: string;
  onFallback?: () => void;
}

export function OlaTempleMap({
  temples,
  apiKey,
  heightClass = "h-80 sm:h-96",
  className,
  onFallback,
}: OlaTempleMapProps) {
  const { activePlace } = usePlace();
  const rawId = useId();
  const containerId = `ola-map-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const olaRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userMarkerRef = useRef<any>(null);
  const primaryCoordsRef = useRef<[number, number] | null>(null);
  // Ephemeral in-memory ref only — never stored or logged
  const ephemeralUserCoordsRef = useRef<[number, number] | null>(null);
  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const isSingleTemple = temples.length === 1;
  const primaryTemple = temples[0];
  const templesKey = temples
    .map((t) => `${t.id}:${t.latitude ?? ""},${t.longitude ?? ""}`)
    .join("|");

  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState("");
  const [templeCoords, setTempleCoords] = useState<[number, number] | null>(null);
  const [travelMode, setTravelMode] = useState<TravelMode>("driving");
  const [hasActiveRoute, setHasActiveRoute] = useState(false);
  const [locating, setLocating] = useState(false);
  const [routing, setRouting] = useState(false);
  const [routeDistance, setRouteDistance] = useState("");
  const [routeDuration, setRouteDuration] = useState("");
  const [routeError, setRouteError] = useState("");
  const [selectedPoi, setSelectedPoi] = useState<SelectedMapPlace | null>(null);

  const clearRouteLayers = useCallback(() => {
    const map = mapRef.current;
    if (map) {
      try {
        if (map.getLayer?.(ROUTE_LAYER_ID)) map.removeLayer(ROUTE_LAYER_ID);
        if (map.getSource?.(ROUTE_SOURCE_ID)) map.removeSource(ROUTE_SOURCE_ID);
      } catch {
        // Ignore layer cleanup errors
      }
    }
    try {
      userMarkerRef.current?.remove?.();
    } catch {
      // Ignore marker cleanup errors
    }
    userMarkerRef.current = null;
  }, []);

  const fitBoundsToPoints = useCallback((points: [number, number][]) => {
    const map = mapRef.current;
    if (!map || points.length === 0) return;

    if (points.length === 1) {
      try {
        map.flyTo?.({ center: [points[0][1], points[0][0]], zoom: 15 });
      } catch {
        // Ignore
      }
      return;
    }

    const minLat = Math.min(...points.map((p) => p[0]));
    const maxLat = Math.max(...points.map((p) => p[0]));
    const minLng = Math.min(...points.map((p) => p[1]));
    const maxLng = Math.max(...points.map((p) => p[1]));

    try {
      map.fitBounds?.(
        [
          [minLng, minLat],
          [maxLng, maxLat],
        ],
        { padding: 65, maxZoom: 17, duration: 600 }
      );
    } catch {
      // Ignore fitBounds error
    }
  }, []);

  const handleClearRoute = useCallback(() => {
    clearRouteLayers();
    ephemeralUserCoordsRef.current = null;
    setHasActiveRoute(false);
    setRouteDistance("");
    setRouteDuration("");
    setRouteError("");
    if (primaryCoordsRef.current) {
      fitBoundsToPoints([primaryCoordsRef.current]);
    }
  }, [clearRouteLayers, fitBoundsToPoints]);

  const drawRoute = useCallback(
    async (
      userPos: [number, number],
      destPos: [number, number],
      mode: TravelMode
    ) => {
      const map = mapRef.current;
      const ola = olaRef.current;
      if (!map || !ola || !mountedRef.current) return;

      setRouting(true);
      setRouteError("");
      setRouteDistance("");
      setRouteDuration("");
      clearRouteLayers();

      // Add user marker (blue dot)
      try {
        const el = document.createElement("div");
        el.style.width = "16px";
        el.style.height = "16px";
        el.style.borderRadius = "9999px";
        el.style.background = "#2563EB";
        el.style.border = "3px solid #ffffff";
        el.style.boxShadow = "0 2px 8px rgba(37,99,235,0.5)";

        userMarkerRef.current = ola
          .addMarker({ element: el, anchor: "center" })
          .setLngLat([userPos[1], userPos[0]])
          .addTo(map);
      } catch {
        // Marker optional
      }

      setHasActiveRoute(true);

      let lineCoords: [number, number][] = [
        [userPos[1], userPos[0]],
        [destPos[1], destPos[0]],
      ];

      try {
        const resp = await fetch("/api/ola-directions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            origin: { lat: userPos[0], lng: userPos[1] },
            destination: { lat: destPos[0], lng: destPos[1] },
            mode,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          coordinates?: [number, number][];
          distanceMeters?: number;
          durationSeconds?: number;
          readableDistance?: string | null;
          readableDuration?: string | null;
          error?: string;
        };

        if (resp.ok && data.coordinates && data.coordinates.length > 1) {
          lineCoords = data.coordinates;
          setRouteDistance(
            data.readableDistance || formatDistance(data.distanceMeters || 0)
          );
          setRouteDuration(
            data.readableDuration || formatDuration(data.durationSeconds || 0)
          );
        } else {
          setRouteError(
            data.error ||
              "Could not calculate road route right now. Use Open in Google Maps below."
          );
        }
      } catch {
        setRouteError(
          "Could not calculate road route right now. Use Open in Google Maps below."
        );
      }

      if (!mountedRef.current) return;

      // Render route polyline on MapLibre / Ola Maps instance
      try {
        map.addSource(ROUTE_SOURCE_ID, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: lineCoords,
            },
          },
        });
        map.addLayer({
          id: ROUTE_LAYER_ID,
          type: "line",
          source: ROUTE_SOURCE_ID,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "#111111",
            "line-width": 4.5,
            "line-opacity": 0.9,
          },
        });
      } catch {
        // Ignore if style not ready
      }

      fitBoundsToPoints([userPos, destPos]);
      setRouting(false);
    },
    [clearRouteLayers, fitBoundsToPoints]
  );

  const requestDirections = useCallback(
    (modeOverride?: TravelMode) => {
      if (busyRef.current) return;
      const modeToUse = modeOverride ?? travelMode;

      const dest: [number, number] | null =
        primaryCoordsRef.current ??
        (isSingleTemple &&
        typeof primaryTemple?.latitude === "number" &&
        typeof primaryTemple?.longitude === "number"
          ? [primaryTemple.latitude, primaryTemple.longitude]
          : null);
      if (!dest) {
        setRouteError(
          "Location coordinates are missing. Add Latitude & Longitude in Admin."
        );
        return;
      }
      primaryCoordsRef.current = dest;

      if (typeof window === "undefined" || !window.isSecureContext) {
        setRouteError(
          "Location access requires HTTPS (or localhost). Use Open in Google Maps instead."
        );
        return;
      }

      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setRouteError(
          "Location is not supported by this browser. Use Open in Google Maps instead."
        );
        return;
      }

      if (modeOverride && ephemeralUserCoordsRef.current) {
        busyRef.current = true;
        drawRoute(ephemeralUserCoordsRef.current, dest, modeToUse).finally(() => {
          busyRef.current = false;
        });
        return;
      }

      busyRef.current = true;
      setLocating(true);
      setRouteError("");

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!mountedRef.current) {
            busyRef.current = false;
            return;
          }
          const userPos: [number, number] = [
            pos.coords.latitude,
            pos.coords.longitude,
          ];
          ephemeralUserCoordsRef.current = userPos;
          setLocating(false);
          drawRoute(userPos, dest, modeToUse).finally(() => {
            busyRef.current = false;
          });
        },
        (err) => {
          busyRef.current = false;
          if (!mountedRef.current) return;
          setLocating(false);
          if (err.code === err.PERMISSION_DENIED) {
            setRouteError(
              "Location permission denied. Enable location in browser settings or use Open in Google Maps."
            );
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setRouteError(
              "Your location is currently unavailable. Try again or use Open in Google Maps."
            );
          } else if (err.code === err.TIMEOUT) {
            setRouteError(
              "Location request timed out (10s). Try again or use Open in Google Maps."
            );
          } else {
            setRouteError(
              "Could not get your location. Use Open in Google Maps instead."
            );
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    },
    [travelMode, isSingleTemple, primaryTemple, drawRoute]
  );

  const handleModeChange = (nextMode: TravelMode) => {
    if (nextMode === travelMode || locating || routing) return;
    setTravelMode(nextMode);
    if (hasActiveRoute && ephemeralUserCoordsRef.current) {
      requestDirections(nextMode);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    async function init() {
      try {
        await loadOlaMapsSdk();
        if (cancelled) return;

        const OlaMapsCtor = window.OlaMaps;
        if (typeof OlaMapsCtor !== "function") {
          throw new Error("Maps SDK unavailable");
        }

        const olaMaps = new OlaMapsCtor({ apiKey });
        olaRef.current = olaMaps;

        const firstWithCoords = temples.find(
          (t) => typeof t.latitude === "number" && typeof t.longitude === "number"
        );
        const areaFallback =
          !firstWithCoords && temples.length > 0
            ? getAreaCenter(temples[0].destination) ||
              getAreaCenter(temples[0].mapQuery)
            : null;
        const centerLat =
          firstWithCoords?.latitude ??
          areaFallback?.[0] ??
          activePlace.lat ??
          27.4924;
        const centerLng =
          firstWithCoords?.longitude ??
          areaFallback?.[1] ??
          activePlace.lng ??
          77.6737;
        const zoom = isSingleTemple ? 15 : areaFallback ? 13 : activePlace.zoom || 12;

        const map = await olaMaps.init({
          style: `${OLA_STYLE_URL}?api_key=${encodeURIComponent(apiKey)}`,
          container: containerId,
          center: [centerLng, centerLat],
          zoom,
          transformRequest: (url: string) => {
            if (url.includes("api.olamaps.io") && !url.includes("api_key=")) {
              const sep = url.includes("?") ? "&" : "?";
              return { url: `${url}${sep}api_key=${encodeURIComponent(apiKey)}` };
            }
            return { url };
          },
        });

        if (cancelled) {
          map?.remove?.();
          return;
        }
        mapRef.current = map;

        // Click handler: show info card for any tapped shop, landmark, or POI on the map
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          map.on?.("click", (e: any) => {
            if (!mountedRef.current || !e?.point || !e?.lngLat) return;
            try {
              const features = (map.queryRenderedFeatures?.(e.point) || []) as Array<{
                properties?: Record<string, unknown>;
                layer?: { id?: string };
              }>;
              // Prefer the topmost feature with a real place/POI name
              const named = features.find((f) => {
                const p = f.properties;
                if (!p) return false;
                const n =
                  p.name || p["name:en"] || p.name_en || p.name_hi || p["name:hi"];
                return typeof n === "string" && n.trim().length > 0;
              });
              if (!named?.properties) {
                setSelectedPoi(null);
                return;
              }
              const p = named.properties;
              const name = String(
                p.name || p["name:en"] || p.name_en || p.name_hi || p["name:hi"]
              ).trim();
              const nameHiRaw = p["name:hi"] || p.name_hi;
              const nameHi =
                typeof nameHiRaw === "string" && nameHiRaw.trim() !== name
                  ? nameHiRaw.trim()
                  : null;
              const catRaw =
                p.subclass || p.class || p.category || p.amenity || p.shop || p.type;
              const addressParts = [p.address, p.street, p.locality, p.city]
                .filter((v): v is string => typeof v === "string" && v.trim().length > 0);

              setSelectedPoi({
                name,
                nameHi,
                category: formatCategoryLabel(
                  typeof catRaw === "string" ? catRaw : null
                ),
                address: addressParts.length > 0 ? addressParts.join(", ") : null,
                lat: Number(e.lngLat.lat),
                lng: Number(e.lngLat.lng),
              });
            } catch {
              setSelectedPoi(null);
            }
          });
        } catch {
          // Ignore click handler errors
        }

        // Ensure canvas sizes correctly when mounted inside a tab
        window.setTimeout(() => {
          try {
            map?.resize?.();
          } catch {
            // Ignore resize error
          }
        }, 150);

        const plotMarkers = async () => {
          if (cancelled) return;
          markersRef.current.forEach((m) => {
            try {
              m?.remove?.();
            } catch {
              // Ignore
            }
          });
          markersRef.current = [];

          const allCoords: [number, number][] = [];
          let plotted = 0;

          for (const temple of temples) {
            if (cancelled) break;
            let coords: [number, number] | null = null;

            if (
              typeof temple.latitude === "number" &&
              typeof temple.longitude === "number"
            ) {
              coords = [temple.latitude, temple.longitude];
            } else {
              const cacheKey = `${temple.id}|${temple.mapQuery || temple.name}`;
              if (TEMPLE_GEOCODE_CACHE.has(cacheKey)) {
                coords = TEMPLE_GEOCODE_CACHE.get(cacheKey) ?? null;
              } else {
                try {
                  const q = encodeURIComponent(
                    temple.mapQuery || `${temple.name}, ${temple.destination}`
                  );
                  const r = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`
                  );
                  if (r.ok) {
                    const list = (await r.json()) as { lat: string; lon: string }[];
                    if (list[0]) {
                      coords = [parseFloat(list[0].lat), parseFloat(list[0].lon)];
                    }
                  }
                } catch {
                  // Skip geocoding error
                }
                TEMPLE_GEOCODE_CACHE.set(cacheKey, coords);
              }
            }

            if (!coords) continue;
            plotted++;
            allCoords.push(coords);

            if (isSingleTemple && temple.id === primaryTemple?.id) {
              primaryCoordsRef.current = coords;
              setTempleCoords(coords);
            }

            const popupHtml = `
              <div style="min-width:170px;font-family:system-ui,sans-serif;color:#111111;padding:2px;">
                <div style="font-weight:700;font-size:13px;line-height:1.25;">${escapeHtml(temple.name)}</div>
                <div style="font-size:11px;color:#525252;margin-top:2px;">${escapeHtml(temple.destination)}</div>
                ${temple.morningTiming ? `<div style="font-size:11px;margin-top:4px;">${escapeHtml(temple.morningTiming)}</div>` : ""}
                <a href="/temples/${encodeURIComponent(temple.slug)}" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:600;color:#111111;text-decoration:underline;">View Details →</a>
              </div>
            `;

            try {
              const marker = olaMaps
                .addMarker({ anchor: "bottom", color: "#111111" })
                .setLngLat([coords[1], coords[0]])
                .addTo(map);

              const popup = olaMaps
                .addPopup({ offset: [0, -28] })
                .setHTML(popupHtml);
              marker.setPopup(popup);

              if (isSingleTemple) {
                marker.getElement?.()?.addEventListener("click", () => {
                  requestDirections();
                });
                popup.addTo?.(map);
              }

              markersRef.current.push(marker);
            } catch {
              // Skip invalid marker
            }
          }

          if (allCoords.length > 0) {
            fitBoundsToPoints(allCoords);
          }

          setStatusNote(
            plotted > 0
              ? `Showing ${plotted} ${plotted === 1 ? "location" : "locations"} on Maps`
              : `No map coordinates available for ${activePlace.name} yet.`
          );
          setLoading(false);
        };

        await plotMarkers();
      } catch {
        if (!cancelled) {
          setLoading(false);
          onFallback?.();
        }
      }
    }

    init();

    return () => {
      mountedRef.current = false;
      cancelled = true;
      clearRouteLayers();
      ephemeralUserCoordsRef.current = null;
      markersRef.current.forEach((m) => {
        try {
          m?.remove?.();
        } catch {
          // Ignore
        }
      });
      markersRef.current = [];
      try {
        mapRef.current?.remove?.();
      } catch {
        // Ignore
      }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, containerId, activePlace.id, templesKey]);

  const googleMapsDirUrl = templeCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${templeCoords[0]},${templeCoords[1]}&travelmode=${travelMode}`
    : null;

  const isBusy = locating || routing;

  return (
    <div className={cn("space-y-2.5 pb-4 sm:pb-0", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#f5f5f4]",
          heightClass
        )}
      >
        <div id={containerId} className="h-full w-full" />

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#f5f5f4]/85 text-xs font-medium text-[#111111]">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading map...
          </div>
        )}
      </div>

      {isSingleTemple && (
        <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => requestDirections()}
              disabled={isBusy}
              className="inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-60 active:scale-95 transition-all cursor-pointer"
            >
              {isBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Navigation className="h-3.5 w-3.5" />
              )}
              <span>
                {locating
                  ? "Getting location..."
                  : routing
                    ? "Calculating route..."
                    : "Get Directions"}
              </span>
            </button>

            {googleMapsDirUrl && (
              <a
                href={googleMapsDirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            {hasActiveRoute && (
              <button
                type="button"
                onClick={handleClearRoute}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-full border border-[var(--border)] bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear route</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Travel mode"
              className="inline-flex rounded-full border border-[var(--border)] bg-white p-0.5"
            >
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleModeChange("driving")}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60",
                  travelMode === "driving"
                    ? "bg-[#111111] text-white"
                    : "text-[#111111] hover:bg-[#f2f2f0]"
                )}
              >
                <Car className="h-3.5 w-3.5" />
                <span>Driving</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleModeChange("walking")}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60",
                  travelMode === "walking"
                    ? "bg-[#111111] text-white"
                    : "text-[#111111] hover:bg-[#f2f2f0]"
                )}
              >
                <Footprints className="h-3.5 w-3.5" />
                <span>Walking</span>
              </button>
            </div>

            {(routeDistance || routeDuration) && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111]">
                {routeDistance && <span>{routeDistance}</span>}
                {routeDistance && routeDuration && (
                  <span className="text-[var(--muted)]">•</span>
                )}
                {routeDuration && <span>{routeDuration}</span>}
              </div>
            )}
          </div>

          {routeError && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-snug text-amber-900">
              {routeError}
            </p>
          )}
        </div>
      )}

      {statusNote && (
        <p className="text-[11px] text-[var(--muted)]">{statusNote}</p>
      )}

      {/* Bottom Info Card when user taps any shop, landmark, or POI on the map */}
      {selectedPoi && (
        <div
          role="region"
          aria-label="Selected place details"
          className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[var(--shadow-card)] space-y-2.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#111111]">
                  {selectedPoi.name}
                </h3>
                {selectedPoi.category && (
                  <span className="rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                    {selectedPoi.category}
                  </span>
                )}
              </div>
              {selectedPoi.nameHi && (
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  {selectedPoi.nameHi}
                </p>
              )}
              {selectedPoi.address && (
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {selectedPoi.address}
                </p>
              )}
              <p className="mt-1 font-mono text-[10px] text-[var(--muted)]">
                {selectedPoi.lat.toFixed(5)}, {selectedPoi.lng.toFixed(5)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPoi(null)}
              aria-label="Close place info"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPoi.lat},${selectedPoi.lng}&travelmode=${travelMode}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626]"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>Directions in Google Maps</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
