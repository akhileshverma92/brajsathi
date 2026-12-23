"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Layers,
} from "lucide-react";
import { patchTempleFields } from "@/lib/firestore-data";
import { AartiSchedule, Temple, TempleTiming } from "@/types";
import { cn } from "@/lib/utils";

interface BulkTempleUpdateBoxProps {
  temples: Temple[];
  disabled?: boolean;
  onApplied: (updatedCount: number) => Promise<void> | void;
}

interface PreviewRow {
  key: string;
  sourceLabel: string;
  matchedTemple?: Temple;
  patch: Record<string, unknown>;
  fieldNames: string[];
  skippedReason?: string;
}

// Hindi temple name fragments -> normalized English slug/name keywords
const HINDI_TO_ENGLISH_HINTS: Array<{ hi: string; en: string[] }> = [
  { hi: "बाँके बिहारी", en: ["banke bihari", "banke-bihari"] },
  { hi: "बांके बिहारी", en: ["banke bihari", "banke-bihari"] },
  { hi: "राधावल्लभ", en: ["radha vallabh", "radhavallabh"] },
  { hi: "निधिवन", en: ["nidhivan"] },
  { hi: "सेवा कुंज", en: ["seva kunj", "sewakunj", "sewa kunj"] },
  { hi: "प्रेम मंदिर", en: ["prem mandir"] },
  { hi: "इस्कॉन", en: ["iskcon"] },
  { hi: "कृष्ण बलराम", en: ["krishna balaram", "iskcon"] },
  { hi: "रंगनाथ", en: ["rangnath", "ranganath", "rangji", "rang ji"] },
  { hi: "रंगजी", en: ["rangji", "rang ji", "rangnath", "ranganath"] },
  { hi: "राधा दामोदर", en: ["radha damodar", "damodar"] },
  { hi: "वैष्णो देवी", en: ["vaishno devi"] },
  { hi: "पागल बाबा", en: ["pagal baba"] },
  { hi: "प्रियाकांत", en: ["priyakant"] },
  { hi: "राधा रमण", en: ["radha raman"] },
  { hi: "गोपेश्वर", en: ["gopeshwar"] },
  { hi: "मदन मोहन", en: ["madan mohan"] },
  { hi: "श्याम सुंदर", en: ["shyam sundar"] },
  { hi: "कृष्ण जन्मस्थान", en: ["janmabhoomi", "janmasthan", "janam bhoomi"] },
  { hi: "कृष्ण जन्मभूमि", en: ["janmabhoomi", "janmasthan", "janam bhoomi"] },
  { hi: "द्वारिकाधीश", en: ["dwarkadhish", "dwarkadheesh"] },
  { hi: "विश्राम घाट", en: ["vishram ghat"] },
  { hi: "गीता मंदिर", en: ["gita mandir", "geeta mandir"] },
  { hi: "गोकुल नाथ", en: ["gokul nath", "gokulnath"] },
  { hi: "राजा ठाकुर", en: ["raja thakur"] },
  { hi: "नंद किला", en: ["nand kila", "nand bhawan", "nand bhavan"] },
  { hi: "दाऊजी", en: ["dauji", "dau ji"] },
  { hi: "नंद बाबा", en: ["nand baba", "nand bhawan", "nand bhavan"] },
  { hi: "राधा रानी", en: ["radha rani", "radharani", "shriji", "ladli"] },
  { hi: "लाड़ली", en: ["ladli", "radha rani", "radharani"] },
  { hi: "जयपुर मंदिर", en: ["jaipur mandir", "jaipur temple"] },
  { hi: "मान मंदिर", en: ["maan mandir", "man mandir"] },
  { hi: "गोवर्धननाथ", en: ["govardhan nath", "govardhannath"] },
  { hi: "दानघाटी", en: ["daan ghati", "danghati", "dan ghati"] },
  { hi: "मानसी गंगा", en: ["manasi ganga", "mansi ganga"] },
  { hi: "जतीपुरा", en: ["jatipura"] },
  { hi: "कुसुम सरोवर", en: ["kusum sarovar"] },
  { hi: "कीर्ति मंदिर", en: ["kirti mandir"] },
];

function format24hTo12h(raw: string): string {
  const token = raw.trim();
  if (!token) return token;
  if (/(am|pm)/i.test(token)) return token;
  const m = token.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return token;
  const h24 = Number(m[1]);
  const mins = m[2];
  if (Number.isNaN(h24) || h24 > 23) return token;
  if (h24 === 0) return `12:${mins} AM`;
  if (h24 === 12) return `12:${mins} PM`;
  if (h24 > 12) return `${h24 - 12}:${mins} PM`;
  return `${h24}:${mins} AM`;
}

function formatRange(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const parts = cleaned.split(/\s*[–—-]\s*/);
  if (parts.length !== 2) return format24hTo12h(cleaned);
  return `${format24hTo12h(parts[0])} – ${format24hTo12h(parts[1])}`;
}

function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function findTempleMatch(
  temples: Temple[],
  lookup: { id?: string; slug?: string; name?: string }
): Temple | undefined {
  if (lookup.id) {
    const byId = temples.find((t) => t.id === lookup.id);
    if (byId) return byId;
  }
  if (lookup.slug) {
    const s = lookup.slug.toLowerCase();
    const bySlug = temples.find(
      (t) => t.slug.toLowerCase() === s || t.id.toLowerCase() === s
    );
    if (bySlug) return bySlug;
  }
  if (lookup.name) {
    const rawName = lookup.name.trim();
    const normName = normalizeSearch(rawName);

    // 1. Exact match on Hindi translation or English name
    const direct = temples.find((t) => {
      const hiName = t.translations?.hi?.name;
      return (
        (hiName && normalizeSearch(hiName) === normName) ||
        normalizeSearch(t.name) === normName
      );
    });
    if (direct) return direct;

    // 2. Partial match on Hindi translation
    const hiPartial = temples.find((t) => {
      const hiName = t.translations?.hi?.name;
      if (!hiName) return false;
      const nh = normalizeSearch(hiName);
      return nh.includes(normName) || normName.includes(nh);
    });
    if (hiPartial) return hiPartial;

    // 3. Built-in Hindi -> English keyword alias match
    for (const entry of HINDI_TO_ENGLISH_HINTS) {
      if (rawName.includes(entry.hi)) {
        const hit = temples.find((t) => {
          const hay = normalizeSearch(`${t.name} ${t.slug}`);
          return entry.en.some((kw) => hay.includes(kw));
        });
        if (hit) return hit;
      }
    }

    // 4. Fallback English partial match
    const enPartial = temples.find((t) => {
      const nt = normalizeSearch(t.name);
      return normName.length >= 4 && (nt.includes(normName) || normName.includes(nt));
    });
    if (enPartial) return enPartial;
  }
  return undefined;
}

function buildPatchFromPosterEntry(
  record: Record<string, unknown>
): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const seasonal = record.seasonalTimings as
    | {
        summer?: { morning?: string; evening?: string };
        winter?: { morning?: string; evening?: string };
      }
    | undefined
    | null;
  const daily = record.dailyTimings as
    | {
        opening?: string;
        closing?: string;
        aarti?: { morning?: string; evening?: string };
      }
    | undefined
    | null;

  const breakdown: TempleTiming[] = [];

  if (seasonal?.summer) {
    const m = formatRange(seasonal.summer.morning);
    const e = formatRange(seasonal.summer.evening);
    if (m || e) {
      breakdown.push({
        season: "Summer",
        morning: m || "",
        evening: e || "",
        note: "",
      });
    }
  }
  if (seasonal?.winter) {
    const m = formatRange(seasonal.winter.morning);
    const e = formatRange(seasonal.winter.evening);
    if (m || e) {
      breakdown.push({
        season: "Winter",
        morning: m || "",
        evening: e || "",
        note: "",
      });
    }
  }

  if (breakdown.length > 0) {
    patch.timingsBreakdown = breakdown;
    const primary =
      breakdown.find((b) => b.season === "Summer") || breakdown[0];
    if (primary.morning) patch.morningTiming = primary.morning;
    if (primary.evening) patch.eveningTiming = primary.evening;
  } else if (daily && (daily.opening || daily.closing)) {
    const open = daily.opening ? format24hTo12h(daily.opening) : null;
    const close = daily.closing ? format24hTo12h(daily.closing) : null;
    if (open && close) {
      patch.morningTiming = `${open} – ${close}`;
    } else if (open) {
      patch.morningTiming = open;
    }
  }

  if (daily?.aarti && (daily.aarti.morning || daily.aarti.evening)) {
    const aartiList: AartiSchedule[] = [];
    if (daily.aarti.morning) {
      aartiList.push({
        name: "Morning Aarti",
        timing: format24hTo12h(daily.aarti.morning),
        description: "",
      });
    }
    if (daily.aarti.evening) {
      aartiList.push({
        name: "Evening Aarti",
        timing: format24hTo12h(daily.aarti.evening),
        description: "",
      });
    }
    if (aartiList.length > 0) {
      patch.aartiInfo = aartiList;
    }
  }

  return patch;
}

function summarizeValue(val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (typeof val === "string")
    return val.length > 48 ? `${val.slice(0, 48)}...` : val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  if (Array.isArray(val)) return `[${val.length} items]`;
  return "{object}";
}

export function BulkTempleUpdateBox({
  temples,
  disabled = false,
  onApplied,
}: BulkTempleUpdateBoxProps) {
  const [open, setOpen] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [preview, setPreview] = useState<PreviewRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [copiedSlugs, setCopiedSlugs] = useState(false);

  const handleCopySlugs = async () => {
    const lines = temples.map((t) => `${t.slug} — ${t.name}`).join("\n");
    if (!lines || !navigator.clipboard) return;
    await navigator.clipboard.writeText(lines);
    setCopiedSlugs(true);
    setTimeout(() => setCopiedSlugs(false), 2000);
  };

  const handlePreview = () => {
    setError(null);
    setPreview(null);
    const trimmed = rawJson.trim();
    if (!trimmed) {
      setError("Paste a JSON array or temple_timings JSON payload first.");
      return;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      setError("Invalid JSON syntax. Please check quotes, commas, and brackets.");
      return;
    }

    // Detect wrapper payload: { temples: [ { name, seasonalTimings, dailyTimings }, ... ] }
    const isPosterWrapper =
      Boolean(parsed) &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      Array.isArray((parsed as { temples?: unknown }).temples);

    const items: unknown[] = isPosterWrapper
      ? ((parsed as { temples: unknown[] }).temples)
      : Array.isArray(parsed)
        ? parsed
        : [parsed];

    if (items.length === 0) {
      setError("No temple entries found in JSON.");
      return;
    }

    const rows: PreviewRow[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const record = item as Record<string, unknown>;

      const lookupId =
        typeof record.id === "string" && record.id.trim()
          ? record.id.trim()
          : undefined;
      const lookupSlug =
        typeof record.slug === "string" && record.slug.trim()
          ? record.slug.trim()
          : undefined;
      const lookupName =
        typeof record.name === "string" && record.name.trim()
          ? record.name.trim()
          : undefined;

      const sourceLabel = lookupName || lookupSlug || lookupId || `Entry #${i + 1}`;

      const isTimingsEntry =
        isPosterWrapper ||
        "seasonalTimings" in record ||
        "dailyTimings" in record;

      const matchedTemple = findTempleMatch(temples, {
        id: lookupId,
        slug: lookupSlug,
        name: lookupName,
      });

      const patch: Record<string, unknown> = isTimingsEntry
        ? buildPatchFromPosterEntry(record)
        : Object.fromEntries(
            Object.entries(record).filter(([k]) => k !== "id" && k !== "slug")
          );

      const fieldNames = Object.keys(patch);
      if (fieldNames.length === 0) {
        rows.push({
          key: `${sourceLabel}-${i}`,
          sourceLabel,
          matchedTemple,
          patch: {},
          fieldNames: [],
          skippedReason: "No timings present (skipped safely)",
        });
        continue;
      }

      rows.push({
        key: `${sourceLabel}-${i}`,
        sourceLabel,
        matchedTemple,
        patch,
        fieldNames,
      });
    }

    setPreview(rows);
  };

  const handleApply = async () => {
    if (!preview) return;
    const validRows = preview.filter(
      (r) => Boolean(r.matchedTemple) && r.fieldNames.length > 0
    );
    if (validRows.length === 0) {
      setError("No matched temples with updates to apply.");
      return;
    }

    setApplying(true);
    setError(null);
    try {
      for (const row of validRows) {
        if (!row.matchedTemple) continue;
        await patchTempleFields(row.matchedTemple.id, {
          ...row.patch,
          lastUpdated: new Date().toISOString().slice(0, 10),
        });
      }
      setRawJson("");
      setPreview(null);
      await onApplied(validRows.length);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to apply bulk updates to Firestore."
      );
    } finally {
      setApplying(false);
    }
  };

  const matchedCount = preview
    ? preview.filter((r) => Boolean(r.matchedTemple) && r.fieldNames.length > 0)
        .length
    : 0;
  const unmatchedCount = preview
    ? preview.filter((r) => !r.matchedTemple && !r.skippedReason).length
    : 0;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[#f7f7f6] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-[#111111] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#111111]" />
          <span>Bulk Partial Update (Timings JSON or Custom Fields)</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-[var(--muted)] transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="border-t border-[var(--border)] bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              Paste either your <code className="text-[#111111]">temple_timings</code>{" "}
              JSON (with Hindi names, <code className="text-[#111111]">seasonalTimings</code>,{" "}
              <code className="text-[#111111]">dailyTimings</code>) or a{" "}
              <code className="text-[#111111]">[{"{ slug, ... }"}]</code> patch array.
              Only listed fields are updated.
            </p>
            <button
              type="button"
              onClick={handleCopySlugs}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2.5 py-1 text-[11px] font-medium text-[#111111] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {copiedSlugs ? (
                <>
                  <Check className="h-3 w-3" />
                  <span>Copied Slugs</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy All Slugs</span>
                </>
              )}
            </button>
          </div>

          <textarea
            rows={6}
            value={rawJson}
            onChange={(e) => {
              setRawJson(e.target.value);
              setPreview(null);
            }}
            placeholder={`Paste your { "temples": [ ... ] } timings JSON or [{ "slug": "...", "entryFee": "Free" }] array...`}
            className="w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] p-3 font-mono text-xs text-[#111111] placeholder:text-[var(--muted)] focus:border-[#111111] focus:bg-white focus:outline-none"
          />

          {error && (
            <p className="flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={disabled || applying}
              onClick={handlePreview}
              className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--border)] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[var(--surface-muted)] disabled:opacity-50 cursor-pointer"
            >
              Preview Changes
            </button>

            {preview && matchedCount > 0 && (
              <button
                type="button"
                disabled={disabled || applying}
                onClick={handleApply}
                className="inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
              >
                {applying
                  ? "Applying..."
                  : `Apply ${matchedCount} Update${matchedCount > 1 ? "s" : ""}`}
              </button>
            )}

            {preview && (
              <span className="text-[11px] text-[var(--muted)]">
                {matchedCount} matched
                {unmatchedCount > 0 ? ` • ${unmatchedCount} not in DB` : ""}
              </span>
            )}
          </div>

          {preview && (
            <div className="max-h-80 space-y-2 overflow-y-auto border-t border-[var(--border)] pt-3">
              {preview.map((row) => {
                const isSkipped = Boolean(row.skippedReason);
                const isMatched = Boolean(row.matchedTemple) && !isSkipped;

                return (
                  <div
                    key={row.key}
                    className={cn(
                      "rounded-xl border p-3 text-xs",
                      isMatched
                        ? "border-[var(--border)] bg-[#f7f7f6]"
                        : isSkipped
                          ? "border-[var(--border)] bg-white opacity-75"
                          : "border-amber-200 bg-amber-50/70"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111] min-w-0">
                        {isMatched ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        ) : (
                          <AlertCircle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                        )}
                        <span className="truncate">
                          {row.matchedTemple
                            ? `${row.matchedTemple.name}`
                            : `${row.sourceLabel}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] text-[var(--muted)]">
                        {isSkipped
                          ? "Skipped"
                          : row.matchedTemple
                            ? `${row.fieldNames.length} field${row.fieldNames.length === 1 ? "" : "s"}`
                            : "Not in DB"}
                      </span>
                    </div>

                    {isMatched && row.matchedTemple && (
                      <ul className="mt-1.5 space-y-0.5 text-[11px] text-[var(--muted)]">
                        {row.fieldNames.map((field) => {
                          const oldVal = (
                            row.matchedTemple as unknown as Record<
                              string,
                              unknown
                            >
                          )[field];
                          return (
                            <li key={field} className="truncate">
                              <span className="font-mono font-semibold text-[#111111]">
                                {field}
                              </span>
                              : {summarizeValue(oldVal)} →{" "}
                              <span className="font-medium text-[#111111]">
                                {summarizeValue(row.patch[field])}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {isSkipped && (
                      <p className="mt-1 text-[11px] text-[var(--muted)]">
                        {row.skippedReason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
