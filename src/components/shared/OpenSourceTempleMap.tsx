"use client";

import { useEffect, useRef, useState } from "react";
import { Temple } from "@/types";
import { cn } from "@/lib/utils";

const TOWN_CENTERS: Record<string, [number, number]> = {
  Vrindavan: [27.5806, 77.7006],
  Mathura: [27.4924, 77.6737],
  Barsana: [27.6494, 77.3766],
  Govardhan: [27.4981, 77.4659],
  Nandgaon: [27.7107, 77.3866],
};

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
  const containerRef = useRef<HTMLDivElement>(null);
  const [statusNote, setStatusNote] = useState<string>("");

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let mapInstance: any = null;

    async function initMap() {
      const L = (await import("leaflet")).default;
      // Inject Leaflet CSS once in browser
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
          // Try OpenStreetMap Nominatim lookup for this temple
          try {
            const q = encodeURIComponent(
              temple.mapQuery || `${temple.name} ${temple.destination} India`
            );
            const resp = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`
            );
            if (resp.ok) {
              const data = (await resp.json()) as { lat?: string; lon?: string }[];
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
          // Small deterministic offset if multiple temples fall back to town center
          const offset = (idx % 5) * 0.0025;
          coords = [base[0] + offset, base[1] + offset];
        }

        if (cancelled) break;
        bounds.push(coords);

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
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [temples]);

  return (
    <div className={cn("space-y-2", className)}>
      <div
        ref={containerRef}
        className={cn(
          "w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] z-0",
          heightClass
        )}
      />
      {statusNote && (
        <p className="text-xs text-[var(--muted)]">{statusNote}</p>
      )}
    </div>
  );
}
