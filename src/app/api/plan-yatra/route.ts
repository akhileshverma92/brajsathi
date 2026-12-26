import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  fetchDestinations,
  fetchLocalPlaces,
  fetchTemples,
} from "@/lib/firestore-data";
import type {
  BudgetTier,
  Destination,
  DestinationName,
  ItineraryDay,
  ItineraryPlan,
  ItineraryStop,
  LocalPlace,
  Temple,
  TransportPreference,
  TravellerType,
  TripDuration,
} from "@/types";

const VALID_DESTINATIONS: DestinationName[] = [
  "Vrindavan",
  "Mathura",
  "Barsana",
  "Govardhan",
  "Nandgaon",
];

const VALID_TRAVELLERS: TravellerType[] = [
  "Solo",
  "Family",
  "Friends",
  "Senior Citizens",
];

const VALID_BUDGETS: BudgetTier[] = ["Budget", "Comfort", "Premium"];
const VALID_TRANSPORTS: TransportPreference[] = [
  "Walking",
  "E-rickshaw",
  "Auto",
  "Private Car",
];
const VALID_STOP_TYPES = new Set<ItineraryStop["type"]>([
  "Temple",
  "Rest",
  "Food",
  "Travel",
  "Ghat",
]);

const DEFAULT_CF_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const FAST_FALLBACK_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-3.1-8b-instruct",
];

interface PlanRequestBody {
  destinations?: DestinationName[];
  duration?: TripDuration;
  travellerType?: TravellerType;
  budget?: BudgetTier;
  transport?: TransportPreference;
  customNotes?: string;
}

function extractJsonObject(raw: string): string {
  const withoutThinking = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const cleaned = withoutThinking
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return cleaned.slice(firstBrace, lastBrace + 1);
  }
  return cleaned;
}

function extractCloudflareText(cfJson: Record<string, unknown>): string | null {
  const pickFromChoices = (choices: unknown): string | null => {
    if (!Array.isArray(choices) || choices.length === 0) return null;
    const first = choices[0] as {
      message?: {
        content?: unknown;
        reasoning_content?: unknown;
        reasoning?: unknown;
      };
      text?: unknown;
    };
    const content = first?.message?.content;
    if (typeof content === "string" && content.trim()) {
      return content;
    }
    if (Array.isArray(content)) {
      const joined = content
        .map((part) => {
          if (typeof part === "string") return part;
          if (part && typeof part === "object" && "text" in part) {
            return String((part as { text?: unknown }).text ?? "");
          }
          return "";
        })
        .join("")
        .trim();
      if (joined) return joined;
    }
    if (typeof first?.text === "string" && first.text.trim()) {
      return first.text;
    }
    const reasoning = first?.message?.reasoning_content ?? first?.message?.reasoning;
    if (typeof reasoning === "string" && reasoning.includes("{") && reasoning.includes("days")) {
      return reasoning;
    }
    return null;
  };

  const result = cfJson.result as Record<string, unknown> | undefined;
  if (result) {
    if (typeof result.response === "string" && result.response.trim()) {
      return result.response;
    }
    if (typeof result.output_text === "string" && result.output_text.trim()) {
      return result.output_text;
    }
    const fromResultChoices = pickFromChoices(result.choices);
    if (fromResultChoices) return fromResultChoices;
    if (Array.isArray(result.output)) {
      const texts: string[] = [];
      for (const item of result.output) {
        const entry = item as { content?: unknown };
        if (Array.isArray(entry?.content)) {
          for (const part of entry.content) {
            const p = part as { text?: unknown };
            if (typeof p?.text === "string") texts.push(p.text);
          }
        }
      }
      const joined = texts.join("").trim();
      if (joined) return joined;
    }
  }

  return pickFromChoices(cfJson.choices);
}

function normalizeName(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b(shri|sri|mandir|temple|ji|radha)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findMatchingTemple(
  temples: Temple[],
  rawSlug: unknown,
  rawTitle: string
): Temple | undefined {
  if (typeof rawSlug === "string" && rawSlug.trim()) {
    const slugLower = rawSlug.trim().toLowerCase();
    const bySlug = temples.find((t) => t.slug.toLowerCase() === slugLower);
    if (bySlug) return bySlug;
  }
  const titleLower = rawTitle.toLowerCase();
  const exact = temples.find(
    (t) =>
      t.name.toLowerCase() === titleLower ||
      titleLower.includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(titleLower)
  );
  if (exact) return exact;

  const titleCore = normalizeName(rawTitle);
  if (titleCore.length < 4) return undefined;
  return temples.find((t) => {
    const core = normalizeName(t.name);
    return (
      core.length >= 4 && (titleCore.includes(core) || core.includes(titleCore))
    );
  });
}

function formatTempleTimingSummary(temple: Temple): string | undefined {
  const parts = [
    temple.morningTiming && temple.morningTiming !== "N/A"
      ? `Morning: ${temple.morningTiming}`
      : null,
    temple.eveningTiming && temple.eveningTiming !== "N/A"
      ? `Evening: ${temple.eveningTiming}`
      : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" | ") : undefined;
}

function buildDbContext(
  temples: Temple[],
  localPlaces: LocalPlace[],
  destinations: Destination[]
): string {
  const destLines = destinations.map(
    (d) =>
      `- ${d.name}: distance from Mathura=${d.distanceFromMathura}, rail=${d.nearestRailStation}, bestTime=${d.bestTimeToVisit}`
  );

  const templeLines = temples.slice(0, 18).map((t) => {
    const aarti =
      t.aartiInfo?.length > 0
        ? t.aartiInfo
            .slice(0, 2)
            .map((a) => `${a.name} (${a.timing})`)
            .join(", ")
        : "";
    const tip = t.visitorTips?.[0] || "";
    return [
      `- [${t.destination}] ${t.name} (slug: ${t.slug})`,
      `Morning: ${t.morningTiming || "confirm"}`,
      `Evening: ${t.eveningTiming || "confirm"}`,
      `Entry: ${t.entryFee || "Free"}`,
      aarti ? `Aarti: ${aarti}` : null,
      tip ? `Tip: ${tip}` : null,
    ]
      .filter(Boolean)
      .join(" | ");
  });

  const localLines = localPlaces.slice(0, 10).map((l) => {
    return `- [${l.destination}] ${l.name} (${l.category}) | Hours: ${l.openingHours || "check locally"}`;
  });

  return [
    destLines.length > 0
      ? `DESTINATIONS IN DATABASE:\n${destLines.join("\n")}`
      : "",
    templeLines.length > 0
      ? `REAL TEMPLES & TIMINGS IN DATABASE (use these exact timings and slugs):\n${templeLines.join("\n")}`
      : "REAL TEMPLES IN DATABASE: None loaded for these destinations.",
    localLines.length > 0
      ? `REAL LOCAL FOOD, STAYS & ESSENTIALS IN DATABASE:\n${localLines.join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function normalizeAiPlan(
  rawObj: Record<string, unknown>,
  input: {
    destinations: DestinationName[];
    duration: TripDuration;
    travellerType: TravellerType;
    budget: BudgetTier;
    transport: TransportPreference;
  },
  dbTemples: Temple[]
): ItineraryPlan | null {
  const rawDays = Array.isArray(rawObj.days) ? rawObj.days : [];
  if (rawDays.length === 0) return null;

  const days: ItineraryDay[] = rawDays
    .slice(0, input.duration)
    .map((dayRaw, idx) => {
      const d = (dayRaw ?? {}) as Record<string, unknown>;
      const dayNumber = typeof d.day === "number" ? d.day : idx + 1;
      const focusDest = VALID_DESTINATIONS.includes(
        d.focusDestination as DestinationName
      )
        ? (d.focusDestination as DestinationName)
        : input.destinations[idx % input.destinations.length];

      const rawStops = Array.isArray(d.stops) ? d.stops : [];
      const stops: ItineraryStop[] = rawStops
        .filter((s): s is Record<string, unknown> =>
          Boolean(s && typeof s === "object")
        )
        .slice(0, 8)
        .map((s, sIdx) => {
          const stopDest = VALID_DESTINATIONS.includes(
            s.destination as DestinationName
          )
            ? (s.destination as DestinationName)
            : focusDest;
          const stopType = VALID_STOP_TYPES.has(
            s.type as ItineraryStop["type"]
          )
            ? (s.type as ItineraryStop["type"])
            : "Temple";
          const title =
            typeof s.title === "string" && s.title.trim()
              ? s.title.trim()
              : `Stop ${sIdx + 1}`;

          const matchedTemple =
            stopType === "Temple" || stopType === "Ghat"
              ? findMatchingTemple(dbTemples, s.templeSlug, title)
              : undefined;

          const dbTimings = matchedTemple
            ? formatTempleTimingSummary(matchedTemple)
            : undefined;

          return {
            id: `ai-d${dayNumber}-s${sIdx + 1}`,
            timeSlot:
              typeof s.timeSlot === "string" && s.timeSlot.trim()
                ? s.timeSlot.trim()
                : "09:00 AM",
            title: matchedTemple ? matchedTemple.name : title,
            type: stopType,
            destination: matchedTemple ? matchedTemple.destination : stopDest,
            duration:
              typeof s.duration === "string" && s.duration.trim()
                ? s.duration.trim()
                : "1 hour",
            notes:
              typeof s.notes === "string" && s.notes.trim()
                ? s.notes.trim()
                : matchedTemple?.visitorTips?.[0] || "",
            mapQuery:
              matchedTemple?.mapQuery ||
              (typeof s.mapQuery === "string" && s.mapQuery.trim()
                ? s.mapQuery.trim()
                : `${title}, ${stopDest}, Uttar Pradesh`),
            ...(matchedTemple ? { templeSlug: matchedTemple.slug } : {}),
            ...(dbTimings ? { darshanTimings: dbTimings } : {}),
            ...(matchedTemple?.timingsBreakdown?.length
              ? { seasonalTimings: matchedTemple.timingsBreakdown }
              : {}),
            ...(matchedTemple?.entryFee
              ? { entryFee: matchedTemple.entryFee }
              : {}),
          };
        });

      return {
        day: dayNumber,
        title:
          typeof d.title === "string" && d.title.trim()
            ? d.title.trim()
            : `Day ${dayNumber}: ${focusDest} Darshan`,
        focusDestination: focusDest,
        estimatedTravelDuration:
          typeof d.estimatedTravelDuration === "string" &&
          d.estimatedTravelDuration.trim()
            ? d.estimatedTravelDuration.trim()
            : "3–4 hours local travel",
        foodSuggestion:
          typeof d.foodSuggestion === "string" && d.foodSuggestion.trim()
            ? d.foodSuggestion.trim()
            : "Pure vegetarian sattvic thali near major temple markets.",
        stops,
      };
    })
    .filter((d) => d.stops.length > 0);

  if (days.length === 0) return null;

  return {
    id: `plan-cf-${Date.now()}`,
    title:
      typeof rawObj.title === "string" && rawObj.title.trim()
        ? rawObj.title.trim()
        : `${input.duration}-Day ${input.destinations.join(" & ")} Yatra`,
    destinations: input.destinations,
    duration: input.duration,
    travellerType: input.travellerType,
    budget: input.budget,
    transport: input.transport,
    estimatedBudgetRange:
      typeof rawObj.estimatedBudgetRange === "string" &&
      rawObj.estimatedBudgetRange.trim()
        ? rawObj.estimatedBudgetRange.trim()
        : input.budget === "Budget"
          ? "₹1,500 – ₹3,000 per person/day"
          : input.budget === "Comfort"
            ? "₹3,500 – ₹6,500 per person/day"
            : "₹7,500 – ₹14,000+ per person/day",
    days,
    createdAt: new Date().toISOString(),
  };
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request.headers);
  const rl = checkRateLimit(`plan-yatra:${clientIp}`, 8, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many itinerary requests. Please wait a few minutes." },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  let body: PlanRequestBody;
  try {
    body = (await request.json()) as PlanRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const destinations = (body.destinations || []).filter((d) =>
    VALID_DESTINATIONS.includes(d)
  );
  const safeDestinations: DestinationName[] =
    destinations.length > 0 ? destinations : ["Vrindavan", "Mathura"];

  const duration: TripDuration =
    body.duration && [1, 2, 3, 4, 5].includes(body.duration)
      ? body.duration
      : 2;

  const travellerType: TravellerType = VALID_TRAVELLERS.includes(
    body.travellerType as TravellerType
  )
    ? (body.travellerType as TravellerType)
    : "Family";

  const budget: BudgetTier = VALID_BUDGETS.includes(body.budget as BudgetTier)
    ? (body.budget as BudgetTier)
    : "Comfort";

  const transport: TransportPreference = VALID_TRANSPORTS.includes(
    body.transport as TransportPreference
  )
    ? (body.transport as TransportPreference)
    : "E-rickshaw";

  const customNotes =
    typeof body.customNotes === "string"
      ? body.customNotes.trim().slice(0, 300)
      : "";

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken =
    process.env.CLOUDFLARE_API_TOKEN?.trim() ||
    process.env.CLOUDFLARE_AUTH_TOKEN?.trim();
  const model = process.env.CLOUDFLARE_AI_MODEL?.trim() || DEFAULT_CF_MODEL;

  const input = {
    destinations: safeDestinations,
    duration,
    travellerType,
    budget,
    transport,
  };

  if (!accountId || !apiToken) {
    const isProd = process.env.NODE_ENV === "production";
    const missing = [
      !accountId ? "CLOUDFLARE_ACCOUNT_ID" : null,
      !apiToken ? "CLOUDFLARE_API_TOKEN" : null,
    ].filter(Boolean);

    return NextResponse.json(
      {
        error: isProd
          ? "AI itinerary planner is temporarily unavailable."
          : `Cloudflare AI is not configured. Missing ${missing.join(" and ")} in .env.local. Add a Cloudflare API token with Workers AI Read permission and restart the server.`,
        provider: "cloudflare-ai",
      },
      { status: 503 }
    );
  }

  // Fetch real TeerthWise data from Firebase Firestore
  let dbTemples: Temple[] = [];
  let dbLocalPlaces: LocalPlace[] = [];
  let dbDestinations: Destination[] = [];
  try {
    const [allTemples, allLocal, allDest] = await Promise.all([
      fetchTemples(),
      fetchLocalPlaces(),
      fetchDestinations(),
    ]);
    dbTemples = allTemples.filter((t) =>
      safeDestinations.includes(t.destination)
    );
    dbLocalPlaces = allLocal.filter((l) =>
      safeDestinations.includes(l.destination)
    );
    dbDestinations = allDest.filter((d) =>
      safeDestinations.includes(d.name as DestinationName)
    );
  } catch (err) {
    console.warn("Could not fetch Firestore context for AI planner:", err);
  }

  const dbContext = buildDbContext(dbTemples, dbLocalPlaces, dbDestinations);

  const systemPrompt = [
    "You are TeerthWise AI, an accurate pilgrimage planner for sacred cities across India (including Mathura, Vrindavan, Barsana, Govardhan, Nandgaon, and Ayodhya).",
    "STRICT GROUNDING RULES:",
    "- Prioritize the REAL temples, morning/evening darshan timings, aarti timings, entry fees, visitor tips, rules, and local food/stays provided in the Firebase database context below.",
    "- Schedule every temple stop STRICTLY inside its real morning or evening darshan hours from the database.",
    "- Include a midday Rest/Lunch break between morning and evening darshan (typically 12:00 PM to 4:30 PM).",
    "- Keep routes geographically logical within each day.",
    "- Whenever a stop corresponds to a temple in the database, set templeSlug to its exact slug.",
    "- In each stop's notes field, include useful real details (aarti timing, tip, rule, or entry info from the DB). Do NOT write disclaimers like 'confirm locally' or 'check official website'.",
    "- Suggest only pure vegetarian / sattvic food (prefer real DB places when available).",
    "- Return ONLY valid JSON with no markdown, no code fences, and no extra commentary.",
    'JSON shape: {"title":string,"estimatedBudgetRange":string,"days":[{"day":number,"title":string,"focusDestination":"Vrindavan"|"Mathura"|"Barsana"|"Govardhan"|"Nandgaon","estimatedTravelDuration":string,"foodSuggestion":string,"stops":[{"timeSlot":string,"title":string,"type":"Temple"|"Rest"|"Food"|"Travel"|"Ghat","destination":"Vrindavan"|"Mathura"|"Barsana"|"Govardhan"|"Nandgaon","duration":string,"notes":string,"templeSlug"?:string,"mapQuery":string}]}]}',
  ].join("\n");

  const userPrompt = [
    `Create a ${duration}-day Braj Yatra itinerary for:`,
    `- Destinations: ${safeDestinations.join(", ")}`,
    `- Traveller Type: ${travellerType}`,
    `- Budget Tier: ${budget}`,
    `- Local Transport: ${transport}`,
    customNotes ? `- Special Preferences: ${customNotes}` : "",
    `Generate exactly ${duration} days with 4 to 6 realistic stops per day.`,
    "",
    dbContext,
  ]
    .filter(Boolean)
    .join("\n");

  const modelsToTry = Array.from(
    new Set([model, ...FAST_FALLBACK_MODELS])
  );

  let lastError = "Could not generate itinerary with Cloudflare AI.";
  let lastModel = model;

  for (const candidateModel of modelsToTry) {
    lastModel = candidateModel;
    const isQwen38 = candidateModel.includes("qwen3.8");
    const requestPayload: Record<string, unknown> = {
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: isQwen38 ? 3072 : 2048,
      temperature: 0.3,
      ...(isQwen38 ? { reasoning_effort: "low" } : {}),
    };

    try {
      const cfResp = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${candidateModel}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestPayload),
        }
      );

      if (!cfResp.ok) {
        const errBody = await cfResp.text().catch(() => "");
        let cfDetail = "";
        try {
          const parsedErr = JSON.parse(errBody) as {
            errors?: Array<{ message?: string; code?: number }>;
          };
          cfDetail =
            parsedErr.errors
              ?.map((e) => (e.code ? `[${e.code}] ${e.message}` : e.message))
              .filter(Boolean)
              .join("; ") || "";
        } catch {
          cfDetail = errBody.slice(0, 200);
        }
        lastError = `Cloudflare AI request failed (${cfResp.status})${cfDetail ? `: ${cfDetail}` : "."}`;
        // Retry with faster Cloudflare model on timeout or server/model availability errors
        if (cfResp.status === 408 || cfResp.status === 429 || cfResp.status >= 500) {
          console.warn(`Cloudflare model ${candidateModel} returned ${cfResp.status}, trying next fast model...`);
          continue;
        }
        return NextResponse.json(
          { error: lastError, model: candidateModel },
          { status: 502 }
        );
      }

      const cfJson = (await cfResp.json()) as Record<string, unknown>;
      const rawText = extractCloudflareText(cfJson);
      if (!rawText) {
        lastError = "Cloudflare AI returned an empty response.";
        console.warn(`Cloudflare model ${candidateModel} returned empty text, trying next fast model...`);
        continue;
      }

      const parsed = JSON.parse(extractJsonObject(rawText)) as Record<
        string,
        unknown
      >;
      const normalizedPlan = normalizeAiPlan(parsed, input, dbTemples);

      if (!normalizedPlan) {
        lastError = "Cloudflare AI returned an invalid itinerary format.";
        continue;
      }

      return NextResponse.json({
        plan: normalizedPlan,
        provider: "cloudflare-ai",
        model: candidateModel,
        dataSources: {
          templesCount: dbTemples.length,
          localPlacesCount: dbLocalPlaces.length,
          destinationsCount: dbDestinations.length,
        },
      });
    } catch (err) {
      lastError =
        err instanceof Error
          ? `Cloudflare AI error: ${err.message}`
          : "Could not generate itinerary with Cloudflare AI.";
      console.warn(`Cloudflare model ${candidateModel} error, trying next:`, err);
    }
  }

  return NextResponse.json(
    {
      error: lastError,
      model: lastModel,
    },
    { status: 502 }
  );
}
