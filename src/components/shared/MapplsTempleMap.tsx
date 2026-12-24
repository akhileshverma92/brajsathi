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
    mappls?: any;
  }
}

type TravelMode = "driving" | "walking";

const MAPPLS_SCRIPT_ID = "mappls-web-sdk-v3";
const MAPPLS_PLUGIN_SCRIPT_ID = "mappls-web-sdk-plugins-v3";

// Well-known town/area centers used only when temples in an area lack stored lat/lng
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

function extractMapplsPin(urlOrPin?: string | null): string | null {
  if (!urlOrPin) return null;
  const v = urlOrPin.trim();
  const match = v.match(/mappls\.com\/([A-Za-z0-9]{5,10})(?:\/|$|\?)/i);
  if (match) return match[1];
  return /^[A-Za-z0-9]{5,10}$/.test(v) ? v : null;
}

function getAreaCenter(label?: string | null): [number, number] | null {
  if (!label) return null;
  const lower = label.toLowerCase();
  for (const [key, coords] of Object.entries(KNOWN_AREA_CENTERS)) {
    if (lower.includes(key)) return coords;
  }
  return null;
}

function loadMapplsSdk(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser required"));
      return;
    }
    if (window.mappls && typeof window.mappls.Map === "function") {
      resolve();
      return;
    }
    const existing = document.getElementById(
      MAPPLS_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Failed to load Mappls SDK")),
        { once: true }
      );
      return;
    }
    const script = document.createElement("script");
    script.id = MAPPLS_SCRIPT_ID;
    script.referrerPolicy = "origin";
    script.src = `https://sdk.mappls.com/map/sdk/web?v=3.0&access_token=${encodeURIComponent(
      apiKey
    )}`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Mappls SDK"));
    document.head.appendChild(script);
  });
}

function loadMapplsPlugins(apiKey: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (
      typeof window.mappls?.pinMarker === "function" ||
      typeof window.mappls?.direction === "function"
    ) {
      resolve(true);
      return;
    }
    const existing = document.getElementById(
      MAPPLS_PLUGIN_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener(
        "load",
        () =>
          resolve(
            typeof window.mappls?.pinMarker === "function" ||
              typeof window.mappls?.direction === "function"
          ),
        { once: true }
      );
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = MAPPLS_PLUGIN_SCRIPT_ID;
    script.referrerPolicy = "origin";
    script.src = `https://sdk.mappls.com/map/sdk/plugins?access_token=${encodeURIComponent(
      apiKey
    )}&v=3.0`;
    script.async = true;
    script.defer = true;
    script.onload = () =>
      resolve(
        typeof window.mappls?.pinMarker === "function" ||
          typeof window.mappls?.direction === "function"
      );
    script.onerror = () => resolve(false);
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

interface MapplsTempleMapProps {
  temples: Temple[];
  apiKey: string;
  heightClass?: string;
  className?: string;
  onFallback?: () => void;
}

export function MapplsTempleMap({
  temples,
  apiKey,
  heightClass = "h-80 sm:h-96",
  className,
  onFallback,
}: MapplsTempleMapProps) {
  const { activePlace } = usePlace();
  const rawId = useId();
  const containerId = `mappls-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userMarkerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const polylineRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const directionInstanceRef = useRef<any>(null);
  const primaryCoordsRef = useRef<[number, number] | null>(null);
  // Ephemeral in-memory ref only — never stored or logged
  const ephemeralUserCoordsRef = useRef<[number, number] | null>(null);
  const loggedPinRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const isSingleTemple = temples.length === 1;
  const primaryTemple = temples[0];
  const templesKey = temples
    .map((t) => `${t.id}:${t.mapplsPin || t.mapplsUrl || ""}:${t.latitude ?? ""},${t.longitude ?? ""}`)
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

  const clearRouteLayers = useCallback(() => {
    try {
      directionInstanceRef.current?.remove?.();
    } catch {
      // Ignore plugin cleanup errors
    }
    directionInstanceRef.current = null;

    try {
      polylineRef.current?.remove?.();
    } catch {
      // Ignore polyline cleanup errors
    }
    polylineRef.current = null;

    try {
      userMarkerRef.current?.remove?.();
    } catch {
      // Ignore marker cleanup errors
    }
    userMarkerRef.current = null;
  }, []);

  const handleClearRoute = useCallback(() => {
    clearRouteLayers();
    ephemeralUserCoordsRef.current = null;
    setHasActiveRoute(false);
    setRouteDistance("");
    setRouteDuration("");
    setRouteError("");

    const map = mapRef.current;
    const dest = primaryCoordsRef.current;
    if (map && dest) {
      try {
        map.setCenter?.({ lat: dest[0], lng: dest[1] });
        map.setZoom?.(15);
      } catch {
        // Ignore recenter errors
      }
    }
  }, [clearRouteLayers]);

  const fitBothPoints = useCallback(
    (userPos: [number, number], destPos: [number, number]) => {
      const map = mapRef.current;
      const mappls = window.mappls;
      if (!map || !mappls) return;

      const minLat = Math.min(userPos[0], destPos[0]);
      const maxLat = Math.max(userPos[0], destPos[0]);
      const minLng = Math.min(userPos[1], destPos[1]);
      const maxLng = Math.max(userPos[1], destPos[1]);

      try {
        if (typeof map.fitBounds === "function") {
          map.fitBounds(
            [
              [minLng, minLat],
              [maxLng, maxLat],
            ],
            { padding: 70, duration: 700 }
          );
          return;
        }
      } catch {
        // Fall through to center fallback
      }

      try {
        map.setCenter?.({
          lat: (minLat + maxLat) / 2,
          lng: (minLng + maxLng) / 2,
        });
      } catch {
        // Ignore
      }
    },
    []
  );

  const renderRouteWithPlugin = useCallback(
    async (
      userPos: [number, number],
      destPos: [number, number],
      mode: TravelMode
    ) => {
      const map = mapRef.current;
      const mappls = window.mappls;
      if (!map || !mappls || !mountedRef.current) return;

      setRouting(true);
      setRouteError("");
      setRouteDistance("");
      setRouteDuration("");
      clearRouteLayers();

      // Always plot the user marker & fit both points immediately
      try {
        userMarkerRef.current = new mappls.Marker({
          map,
          position: { lat: userPos[0], lng: userPos[1] },
          popupHtml: `<div style="font-size:12px;font-weight:600;color:#111111;">Your location</div>`,
        });
      } catch {
        // Marker optional if SDK rejects
      }
      fitBothPoints(userPos, destPos);
      setHasActiveRoute(true);

      // Helper to draw a real road route polyline directly on the Mappls map
      const drawPolylineFallback = async () => {
        if (!mountedRef.current) return;
        const profile = mode === "walking" ? "foot" : "driving";
        let pts: { lat: number; lng: number }[] = [
          { lat: userPos[0], lng: userPos[1] },
          { lat: destPos[0], lng: destPos[1] },
        ];
        try {
          const r = await fetch(
            `https://router.project-osrm.org/route/v1/${profile}/${userPos[1]},${userPos[0]};${destPos[1]},${destPos[0]}?overview=full&geometries=geojson`
          );
          if (r.ok) {
            const d = (await r.json()) as {
              routes?: {
                distance: number;
                duration: number;
                geometry?: { coordinates?: [number, number][] };
              }[];
            };
            const best = d.routes?.[0];
            if (best?.geometry?.coordinates?.length) {
              pts = best.geometry.coordinates.map(([lng, lat]) => ({ lat, lng }));
              if (best.distance > 0) setRouteDistance(formatDistance(best.distance));
              if (best.duration > 0) setRouteDuration(formatDuration(best.duration));
            }
          }
        } catch {
          // Straight-line fallback
        }
        if (!mountedRef.current) return;
        try {
          polylineRef.current = new mappls.Polyline({
            map,
            paths: pts,
            strokeColor: "#111111",
            strokeOpacity: 0.9,
            strokeWeight: 4,
            fitbounds: true,
          });
        } catch {
          // Ignore polyline errors
        }
        fitBothPoints(userPos, destPos);
      };

      const pluginLoaded = await loadMapplsPlugins(apiKey);
      if (!mountedRef.current) return;

      if (!pluginLoaded || typeof mappls.direction !== "function") {
        await drawPolylineFallback();
        setRouting(false);
        return;
      }

      const settled = { done: false };
      const timeoutId = window.setTimeout(async () => {
        if (!settled.done && mountedRef.current) {
          settled.done = true;
          await drawPolylineFallback();
          setRouting(false);
        }
      }, 6500);

      try {
        const result = mappls.direction(
          {
            map,
            divWidth: "0px",
            search: false,
            collapse: true,
            resource: "route_eta",
            profile: mode === "walking" ? "walking" : "driving",
            start: {
              label: "Your location",
              geoposition: `${userPos[0]},${userPos[1]}`,
            },
            end: {
              label: primaryTemple?.name || "Temple",
              geoposition: `${destPos[0]},${destPos[1]}`,
            },
            fitbounds: true,
            fitboundOptions: { padding: 70, duration: 700 },
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          async (data: any) => {
            if (settled.done || !mountedRef.current) return;
            settled.done = true;
            window.clearTimeout(timeoutId);

            const status = Number(data?.responseCode ?? data?.status ?? 0);
            if (status === 401 || status === 403 || data?.error) {
              await drawPolylineFallback();
              setRouting(false);
              return;
            }

            // Try reading distance/duration from Mappls plugin callback shape
            const routeObj =
              data?.routes?.[0] ??
              data?.data?.routes?.[0] ??
              data?.results?.trips?.[0]?.summary ??
              data;

            const distMeters = Number(
              routeObj?.distance ?? routeObj?.length ?? 0
            );
            const durSeconds = Number(
              routeObj?.duration ?? routeObj?.time ?? 0
            );

            if (distMeters > 0) setRouteDistance(formatDistance(distMeters));
            if (durSeconds > 0) setRouteDuration(formatDuration(durSeconds));

            if (!distMeters && !durSeconds) {
              await drawPolylineFallback();
            }
            setRouting(false);
          }
        );

        directionInstanceRef.current = result ?? null;
      } catch {
        if (!settled.done && mountedRef.current) {
          settled.done = true;
          window.clearTimeout(timeoutId);
          await drawPolylineFallback();
          setRouting(false);
        }
      }
    },
    [apiKey, clearRouteLayers, fitBothPoints, primaryTemple?.name]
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
          "Temple coordinates are missing. Add Latitude & Longitude in Admin."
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

      // If we already have the ephemeral user position in memory, re-route directly on mode change
      if (modeOverride && ephemeralUserCoordsRef.current) {
        busyRef.current = true;
        renderRouteWithPlugin(ephemeralUserCoordsRef.current, dest, modeToUse).finally(
          () => {
            busyRef.current = false;
          }
        );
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
          renderRouteWithPlugin(userPos, dest, modeToUse).finally(() => {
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
    [travelMode, renderRouteWithPlugin]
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
        await loadMapplsSdk(apiKey);
        if (cancelled) return;
        const mappls = window.mappls;
        if (!mappls || typeof mappls.Map !== "function") {
          throw new Error("Mappls SDK failed to initialize.");
        }

        const firstWithCoords = temples.find(
          (t) => typeof t.latitude === "number" && typeof t.longitude === "number"
        );
        const areaFallback =
          !firstWithCoords && temples.length > 0
            ? getAreaCenter(temples[0].destination) ||
              getAreaCenter(temples[0].mapQuery)
            : null;
        const centerLat =
          firstWithCoords?.latitude ?? areaFallback?.[0] ?? activePlace.lat ?? 27.4924;
        const centerLng =
          firstWithCoords?.longitude ?? areaFallback?.[1] ?? activePlace.lng ?? 77.6737;
        const zoom = isSingleTemple ? 15 : areaFallback ? 13 : activePlace.zoom || 12;

        const map = new mappls.Map(containerId, {
          center: { lat: centerLat, lng: centerLng },
          zoom,
        });
        mapRef.current = map;

        let plotStarted = false;

        const plotMarkers = async () => {
          if (cancelled || plotStarted) return;
          plotStarted = true;
          markersRef.current.forEach((m) => {
            try {
              m?.remove?.();
            } catch {
              // Ignore
            }
          });
          markersRef.current = [];

          // Load the Mappls plugins script using the static key after map load (for pinMarker)
          const hasAnyPin = temples.some((t) =>
            Boolean(extractMapplsPin(t.mapplsPin || t.mapplsUrl))
          );
          if (hasAnyPin) {
            await loadMapplsPlugins(apiKey);
            if (cancelled) return;
          }

          const allCoords: [number, number][] = [];
          let plotted = 0;

          for (let i = 0; i < temples.length; i++) {
            const temple = temples[i];
            if (cancelled) break;

            const rawPinInput = temple.mapplsPin || temple.mapplsUrl || null;
            const eloc = extractMapplsPin(rawPinInput);

            // Always seed destination coordinates from DB lat/lng even when a Mappls pin exists
            if (
              isSingleTemple &&
              temple.id === primaryTemple?.id &&
              typeof temple.latitude === "number" &&
              typeof temple.longitude === "number"
            ) {
              const stored: [number, number] = [temple.latitude, temple.longitude];
              primaryCoordsRef.current = stored;
              setTempleCoords(stored);
            }
            if (isSingleTemple && rawPinInput && loggedPinRef.current !== `${temple.id}:${eloc}`) {
              loggedPinRef.current = `${temple.id}:${eloc}`;
              console.info("[MapplsTempleMap] Traced pin:", {
                temple: temple.name,
                raw: rawPinInput,
                extractedPin: eloc,
              });
            }

            const popupHtml = `
              <div style="min-width:180px;font-family:system-ui,sans-serif;color:#111111;">
                <div style="font-weight:700;font-size:13px;line-height:1.25;">${escapeHtml(temple.name)}</div>
                <div style="font-size:11px;color:#525252;margin-top:2px;">${escapeHtml(temple.destination)}</div>
                ${temple.morningTiming ? `<div style="font-size:11px;margin-top:4px;">${escapeHtml(temple.morningTiming)}</div>` : ""}
                <a href="/temples/${encodeURIComponent(temple.slug)}" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:600;color:#111111;text-decoration:underline;">View Details →</a>
              </div>
            `;

            // Prefer native Mappls pinMarker when an exact pin ID is saved
            if (eloc && typeof mappls.pinMarker === "function") {
              try {
                const pinMarker = mappls.pinMarker({
                  map,
                  pin: eloc,
                  popupHtml,
                  popupOptions: { openPopup: isSingleTemple },
                  fitbounds: true,
                  fitboundOptions: { padding: 70, duration: 600, maxZoom: 17 },
                });
                if (isSingleTemple && typeof pinMarker?.addListener === "function") {
                  pinMarker.addListener("click", () => {
                    requestDirections();
                  });
                }
                if (isSingleTemple) {
                  try {
                    const currentZoom =
                      typeof map.getZoom === "function" ? map.getZoom() : 16;
                    if (currentZoom > 17) map.setZoom?.(17);
                  } catch {
                    // Ignore zoom clamp error
                  }
                }
                markersRef.current.push(pinMarker);
                plotted++;
                continue;
              } catch {
                // Fall back to lat/lng Marker below
              }
            }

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

            try {
              const marker = new mappls.Marker({
                map,
                position: { lat: coords[0], lng: coords[1] },
                popupHtml,
                popupOptions: { openPopup: isSingleTemple },
              });

              // Tapping the temple marker triggers directions when viewing a single temple
              if (isSingleTemple && typeof marker?.addListener === "function") {
                marker.addListener("click", () => {
                  requestDirections();
                });
              }

              markersRef.current.push(marker);
            } catch {
              // Skip invalid marker
            }
          }

          // Explicitly center/fit bounds across all plotted coordinate pins (max zoom 17)
          if (allCoords.length === 1) {
            try {
              map.setCenter?.({ lat: allCoords[0][0], lng: allCoords[0][1] });
              map.setZoom?.(16);
            } catch {
              // Ignore
            }
          } else if (allCoords.length > 1) {
            const minLat = Math.min(...allCoords.map((c) => c[0]));
            const maxLat = Math.max(...allCoords.map((c) => c[0]));
            const minLng = Math.min(...allCoords.map((c) => c[1]));
            const maxLng = Math.max(...allCoords.map((c) => c[1]));
            try {
              if (typeof map.fitBounds === "function") {
                map.fitBounds(
                  [
                    [minLng, minLat],
                    [maxLng, maxLat],
                  ],
                  { padding: 70, duration: 600, maxZoom: 17 }
                );
              } else {
                map.setCenter?.({
                  lat: (minLat + maxLat) / 2,
                  lng: (minLng + maxLng) / 2,
                });
              }
            } catch {
              // Ignore
            }
          }

          setStatusNote(
            plotted > 0
              ? `Showing ${plotted} temple${plotted > 1 ? "s" : ""} on Maps`
              : `No map coordinates available for ${activePlace.name} temples yet.`
          );
          setLoading(false);
        };

        map.on("load", plotMarkers);
        // Ensure markers plot even if Mappls fires load synchronously/before listener attaches
        window.setTimeout(() => {
          if (!cancelled && !plotStarted) {
            plotMarkers();
          }
        }, 700);
        window.setTimeout(() => {
          if (!cancelled) {
            setLoading(false);
          }
        }, 4500);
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
        // Ignore cleanup errors
      }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, containerId, activePlace.id, templesKey]);

  const primaryPin = isSingleTemple
    ? extractMapplsPin(primaryTemple?.mapplsPin || primaryTemple?.mapplsUrl)
    : null;
  const primaryPinUrl = primaryPin
    ? `https://www.mappls.com/${primaryPin}`
    : primaryTemple?.mapplsUrl || null;

  const googleMapsDirUrl = templeCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${templeCoords[0]},${templeCoords[1]}&travelmode=${travelMode}`
    : null;

  const isBusy = locating || routing;

  return (
    <div className={cn("space-y-2.5 pb-4 sm:pb-0", className)}>
      {/* Mappls Container */}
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

      {/* Controls placed below map / well above mobile bottom nav */}
      {isSingleTemple && (
        <div className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3">
          {/* Primary Action Row */}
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

            {primaryPinUrl && (
              <a
                href={primaryPinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-full border border-[#111111] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all"
              >
                <span>Open Pin in Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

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

          {/* Driving / Walking Mode Switcher */}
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
    </div>
  );
}
