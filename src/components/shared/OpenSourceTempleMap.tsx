"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2, LocateFixed, Navigation } from "lucide-react";
import { MapplsTempleMap } from "@/components/shared/MapplsTempleMap";
import { Temple } from "@/types";
import { cn } from "@/lib/utils";

const MAPPLS_KEY = process.env.NEXT_PUBLIC_MAPPLS_MAP_KEY?.trim() || "";

const TOWN_CENTERS: Record<string, [number, number]> = {
  Vrindavan: [27.5806, 77.7006],
  Mathura: [27.4924, 77.6737],
  Barsana: [27.6494, 77.3766],
  Govardhan: [27.4981, 77.4659],
  Nandgaon: [27.7107, 77.3866],
};

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLon = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLon * sinLon;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${Math.max(1, mins)} min`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

interface OpenSourceTempleMapProps {
  temples: Temple[];
  heightClass?: string;
  className?: string;
}

export function OpenSourceTempleMap({
  temples,
  heightClass = "h-80 sm:h-96",
  className,
}: OpenSourceTempleMapProps) {
  const [mapplsError, setMapplsError] = useState(false);

  if (!MAPPLS_KEY) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-6 text-center",
          heightClass,
          className
        )}
      >
        <Navigation className="h-6 w-6 text-[#111111]" />
        <p className="text-sm font-semibold text-[#111111]">
          Map key required
        </p>
        <p className="max-w-sm text-xs leading-relaxed text-[var(--muted)]">
          Paste your map key into <code>.env.local</code> as{" "}
          <code>NEXT_PUBLIC_MAPPLS_MAP_KEY=&lt;your-key&gt;</code> and restart{" "}
          <code>npm run dev</code> to load maps here.
        </p>
      </div>
    );
  }

  if (mapplsError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-6 text-center",
          heightClass,
          className
        )}
      >
        <Navigation className="h-6 w-6 text-[#111111]" />
        <p className="text-sm font-semibold text-[#111111]">
          Unable to load map
        </p>
        <p className="max-w-sm text-xs leading-relaxed text-[var(--muted)]">
          Check that your map key is valid and that <code>localhost</code> / your
          domain is whitelisted in the map console.
        </p>
      </div>
    );
  }

  return (
    <MapplsTempleMap
      temples={temples}
      apiKey={MAPPLS_KEY}
      heightClass={heightClass}
      className={className}
      onFallback={() => setMapplsError(true)}
    />
  );
}

function LeafletFallbackTempleMap({
  temples,
  heightClass = "h-80 sm:h-96",
  className,
}: OpenSourceTempleMapProps) {
  const isSingleTemple = temples.length === 1;
  const primaryTemple = temples[0];

  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const leafletRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const routeLayerRef = useRef<any>(null);
  const primaryCoordsRef = useRef<[number, number] | null>(null);
  const userCoordsRef = useRef<[number, number] | null>(null);

  const [statusNote, setStatusNote] = useState<string>("");
  const [templeCoords, setTempleCoords] = useState<[number, number] | null>(
    null
  );
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [routeSummary, setRouteSummary] = useState<string>("");
  const [routeError, setRouteError] = useState<string>("");

  const drawRouteFromUser = useCallback(
    async (userPos: [number, number], destPos: [number, number]) => {
      const L = leafletRef.current;
      const map = mapRef.current;
      if (!L || !map) return;

      if (routeLayerRef.current) {
        routeLayerRef.current.remove();
        routeLayerRef.current = null;
      }

      const layerGroup = L.layerGroup().addTo(map);
      routeLayerRef.current = layerGroup;

      const userIcon = L.divIcon({
        className: "braj-osm-user-pin",
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:#2563EB;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(37,99,235,0.5);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      L.marker(userPos, { icon: userIcon })
        .addTo(layerGroup)
        .bindPopup("<strong>Your Location</strong>");

      let routePoints: [number, number][] | null = null;
      let summary = "";

      try {
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${userPos[1]},${userPos[0]};${destPos[1]},${destPos[0]}?overview=full&geometries=geojson`;
        const resp = await fetch(osrmUrl);
        if (resp.ok) {
          const data = (await resp.json()) as {
            routes?: {
              distance: number;
              duration: number;
              geometry?: { coordinates?: [number, number][] };
            }[];
          };
          const best = data.routes?.[0];
          if (best?.geometry?.coordinates?.length) {
            routePoints = best.geometry.coordinates.map(([lng, lat]) => [
              lat,
              lng,
            ]);
            const km = (best.distance / 1000).toFixed(1);
            summary = `${km} km • ~${formatDuration(best.duration)} drive`;
          }
        }
      } catch {
        // Fallback to direct line below
      }

      if (routePoints) {
        L.polyline(routePoints, {
          color: "#C56A2D",
          weight: 5,
          opacity: 0.9,
        }).addTo(layerGroup);
      } else {
        L.polyline([userPos, destPos], {
          color: "#C56A2D",
          weight: 4,
          opacity: 0.85,
          dashArray: "8 6",
        }).addTo(layerGroup);
        const km = haversineKm(userPos, destPos).toFixed(1);
        summary = `${km} km straight-line distance`;
      }

      setRouteSummary(summary);
      map.fitBounds([userPos, destPos], { padding: [44, 44] });
    },
    []
  );

  const requestUserRoute = useCallback(() => {
    if (!isSingleTemple) return;
    setRouteError("");

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setRouteError("Location is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const current: [number, number] = [
          pos.coords.latitude,
          pos.coords.longitude,
        ];
        userCoordsRef.current = current;
        setUserCoords(current);
        setLocating(false);

        const dest = primaryCoordsRef.current;
        if (dest) {
          await drawRouteFromUser(current, dest);
        }
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setRouteError(
            "Location permission denied. Allow location access in your browser to see your route."
          );
        } else {
          setRouteError(
            "Could not detect your location. You can still view the mandir or open directions."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [isSingleTemple, drawRouteFromUser]);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mapInstance: any = null;

    async function initMap() {
      const L = (await import("leaflet")).default;
      leafletRef.current = L;

      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      if (cancelled || !containerRef.current) return;

      const defaultCenter: [number, number] = [27.5806, 77.7006];
      mapInstance = L.map(containerRef.current, {
        center: defaultCenter,
        zoom: 12,
        scrollWheelZoom: false,
      });
      mapRef.current = mapInstance;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstance);

      if (temples.length === 0) {
        setStatusNote("No temples added in app yet.");
        return;
      }

      const bounds: [number, number][] = [];

      for (let idx = 0; idx < temples.length; idx++) {
        if (cancelled) break;
        const temple = temples[idx];
        let coords: [number, number] | null = null;

        if (
          typeof temple.latitude === "number" &&
          typeof temple.longitude === "number"
        ) {
          coords = [temple.latitude, temple.longitude];
        } else {
          try {
            const q = encodeURIComponent(
              temple.mapQuery || `${temple.name} ${temple.destination} India`
            );
            const resp = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`
            );
            if (resp.ok) {
              const data = (await resp.json()) as {
                lat?: string;
                lon?: string;
              }[];
              if (data[0]?.lat && data[0]?.lon) {
                coords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
              }
            }
          } catch {
            // Fallback below
          }
        }

        if (!coords) {
          const base = TOWN_CENTERS[temple.destination] || defaultCenter;
          const offset = (idx % 5) * 0.0025;
          coords = [base[0] + offset, base[1] + offset];
        }

        if (cancelled) break;
        bounds.push(coords);
        if (idx === 0) {
          primaryCoordsRef.current = coords;
          setTempleCoords(coords);
        }

        const pinIcon = L.divIcon({
          className: "braj-osm-pin",
          html: `<div style="width:28px;height:28px;border-radius:9999px;background:#C56A2D;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700;">🛕</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker(coords, { icon: pinIcon }).addTo(mapInstance);
        marker.bindPopup(
          `<div style="min-width:170px;font-family:system-ui,sans-serif;">
            <div style="font-weight:700;font-size:14px;color:#171717;margin-bottom:2px;">${temple.name}</div>
            <div style="font-size:12px;color:#777773;margin-bottom:8px;">${temple.destination} • ${temple.category}</div>
            <a href="/temples/${temple.slug}" style="display:inline-block;padding:5px 12px;border-radius:999px;background:#C56A2D;color:#fff;font-size:12px;font-weight:600;text-decoration:none;">View Temple</a>
          </div>`
        );
      }

      if (!cancelled && bounds.length > 0) {
        if (bounds.length === 1) {
          mapInstance.setView(bounds[0], 15);
        } else {
          mapInstance.fitBounds(bounds, { padding: [36, 36] });
        }
        setStatusNote(`Showing ${bounds.length} temple(s) on OpenStreetMap`);

        if (isSingleTemple && userCoordsRef.current && primaryCoordsRef.current) {
          await drawRouteFromUser(
            userCoordsRef.current,
            primaryCoordsRef.current
          );
        }
      }
    }

    initMap();

    return () => {
      cancelled = true;
      routeLayerRef.current = null;
      mapRef.current = null;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [temples, isSingleTemple, drawRouteFromUser]);

  // Ask for user location permission automatically when viewing a single temple map
  useEffect(() => {
    if (isSingleTemple) {
      requestUserRoute();
    }
  }, [isSingleTemple, requestUserRoute]);

  const osmDirUrl = templeCoords
    ? userCoords
      ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${userCoords[0]}%2C${userCoords[1]}%3B${templeCoords[0]}%2C${templeCoords[1]}`
      : `https://www.openstreetmap.org/?mlat=${templeCoords[0]}&mlon=${templeCoords[1]}#map=15/${templeCoords[0]}/${templeCoords[1]}`
    : null;

  return (
    <div className={cn("space-y-2.5", className)}>
      <div
        ref={containerRef}
        className={cn(
          "w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] z-0",
          heightClass
        )}
      />

      {isSingleTemple && primaryTemple && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={requestUserRoute}
              disabled={locating}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {locating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5" />
              )}
              <span>
                {locating
                  ? "Getting your location..."
                  : userCoords
                    ? "Refresh Route"
                    : "Show Route from My Location"}
              </span>
            </button>

            {osmDirUrl && (
              <a
                href={osmDirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors"
              >
                <Navigation className="h-3 w-3 text-[var(--accent)]" />
                <span>OpenStreetMap</span>
                <ExternalLink className="h-3 w-3 text-[var(--muted)]" />
              </a>
            )}
          </div>

          {routeSummary && (
            <p className="rounded-xl bg-[var(--accent-soft)]/70 px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]">
              Route to {primaryTemple.name}: {routeSummary}
            </p>
          )}

          {routeError && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
              {routeError}
            </p>
          )}
        </div>
      )}

      {statusNote && !routeSummary && (
        <p className="text-xs text-[var(--muted)]">{statusNote}</p>
      )}
    </div>
  );
}
