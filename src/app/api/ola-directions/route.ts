import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

/**
 * Decodes a Google-format encoded polyline string into [lng, lat] pairs
 * for MapLibre / Ola Maps GeoJSON LineString rendering.
 */
function decodePolyline(encoded: string): [number, number][] {
  const coords: [number, number][] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    shift = 0;
    result = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    coords.push([lng / 1e5, lat / 1e5]);
  }

  return coords;
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`ola-directions:${clientIp}`, 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many routing requests. Please slow down." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  const apiKey =
    process.env.OLA_MAPS_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_OLA_MAPS_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      { error: "Map routing key is not configured." },
      { status: 503 }
    );
  }

  let body: {
    origin?: { lat: number; lng: number };
    destination?: { lat: number; lng: number };
    mode?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const origin = body.origin;
  const destination = body.destination;
  const mode = body.mode === "walking" ? "walking" : "driving";

  if (
    !origin ||
    !destination ||
    !Number.isFinite(origin.lat) ||
    !Number.isFinite(origin.lng) ||
    !Number.isFinite(destination.lat) ||
    !Number.isFinite(destination.lng) ||
    origin.lat < -90 ||
    origin.lat > 90 ||
    destination.lat < -90 ||
    destination.lat > 90 ||
    origin.lng < -180 ||
    origin.lng > 180 ||
    destination.lng < -180 ||
    destination.lng > 180
  ) {
    return NextResponse.json(
      { error: "Valid origin and destination coordinates are required." },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    origin: `${origin.lat},${origin.lng}`,
    destination: `${destination.lat},${destination.lng}`,
    mode,
    overview: "full",
    api_key: apiKey,
  });

  try {
    const resp = await fetch(
      `https://api.olamaps.io/routing/v1/directions?${params.toString()}`,
      {
        method: "POST",
        headers: {
          "X-Request-Id": crypto.randomUUID(),
        },
        cache: "no-store",
      }
    );

    if (!resp.ok) {
      return NextResponse.json(
        { error: `Directions request failed (${resp.status}).` },
        { status: resp.status }
      );
    }

    const data = (await resp.json()) as {
      routes?: {
        overview_polyline?: string;
        legs?: {
          distance?: number;
          duration?: number;
          readable_distance?: string;
          readable_duration?: string;
        }[];
      }[];
    };

    const route = data.routes?.[0];
    if (!route?.overview_polyline) {
      return NextResponse.json(
        { error: "No route found between these locations." },
        { status: 404 }
      );
    }

    const coordinates = decodePolyline(route.overview_polyline);
    const legs = route.legs ?? [];
    const distanceMeters = legs.reduce(
      (sum, leg) => sum + (Number(leg.distance) || 0),
      0
    );
    const durationSeconds = legs.reduce(
      (sum, leg) => sum + (Number(leg.duration) || 0),
      0
    );

    return NextResponse.json({
      coordinates,
      distanceMeters,
      durationSeconds,
      readableDistance: legs[0]?.readable_distance ?? null,
      readableDuration: legs[0]?.readable_duration ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach directions service." },
      { status: 502 }
    );
  }
}
