"use client";

import { useState } from "react";
import { Globe, Plus, Trash2 } from "lucide-react";
import { LocalizedContentFields, TranslationsMap } from "@/types";
import { cn } from "@/lib/utils";

const PRESET_LOCALES: { code: string; label: string }[] = [
  { code: "hi", label: "हिंदी (hi)" },
  { code: "bn", label: "বাংলা (bn)" },
  { code: "gu", label: "ગુજરાતી (gu)" },
  { code: "mr", label: "मराठी (mr)" },
  { code: "ta", label: "தமிழ் (ta)" },
];

export type TranslationEntityKind =
  | "destination"
  | "temple"
  | "localPlace"
  | "travelGuide";

interface TranslationsEditorProps {
  entityKind: TranslationEntityKind;
  value: TranslationsMap;
  onChange: (next: TranslationsMap) => void;
}

/**
 * Strips empty strings/arrays before persisting to Firestore so unused
 * translation fields don't bloat documents.
 */
export function compactTranslations(
  map: TranslationsMap
): TranslationsMap | undefined {
  const result: TranslationsMap = {};
  for (const [lang, fields] of Object.entries(map || {})) {
    const cleaned: LocalizedContentFields = {};
    if (fields.name?.trim()) cleaned.name = fields.name.trim();
    if (fields.title?.trim()) cleaned.title = fields.title.trim();
    if (fields.subtitle?.trim()) cleaned.subtitle = fields.subtitle.trim();
    if (fields.tagline?.trim()) cleaned.tagline = fields.tagline.trim();
    if (fields.description?.trim()) cleaned.description = fields.description.trim();
    if (fields.history?.trim()) cleaned.history = fields.history.trim();
    if (fields.summary?.trim()) cleaned.summary = fields.summary.trim();
    if (fields.highlights?.length) {
      const h = fields.highlights.map((s) => s.trim()).filter(Boolean);
      if (h.length) cleaned.highlights = h;
    }
    if (fields.templeRules?.length) {
      const r = fields.templeRules.map((s) => s.trim()).filter(Boolean);
      if (r.length) cleaned.templeRules = r;
    }
    if (fields.visitorTips?.length) {
      const t = fields.visitorTips.map((s) => s.trim()).filter(Boolean);
      if (t.length) cleaned.visitorTips = t;
    }
    if (Object.keys(cleaned).length > 0) {
      result[lang] = cleaned;
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

export function TranslationsEditor({
  entityKind,
  value,
  onChange,
}: TranslationsEditorProps) {
  const existingCodes = Object.keys(value || {});
  const [selectedLang, setSelectedLang] = useState<string>(
    existingCodes[0] || "hi"
  );
  const [customCode, setCustomCode] = useState("");

  const activeLocales = Array.from(
    new Set(["hi", ...existingCodes])
  );

  const current: LocalizedContentFields = value[selectedLang] || {};

  const updateField = <K extends keyof LocalizedContentFields>(
    key: K,
    fieldValue: LocalizedContentFields[K]
  ) => {
    onChange({
      ...value,
      [selectedLang]: {
        ...current,
        [key]: fieldValue,
      },
    });
  };

  const addLocale = (code: string) => {
    const clean = code.trim().toLowerCase().replace(/[^a-z-]/g, "");
    if (!clean) return;
    if (!value[clean]) {
      onChange({ ...value, [clean]: {} });
    }
    setSelectedLang(clean);
    setCustomCode("");
  };

  const removeLocale = (code: string) => {
    const next = { ...value };
    delete next[code];
    onChange(next);
    const remaining = Object.keys(next);
    setSelectedLang(remaining[0] || "hi");
  };

  const filledCount = Object.keys(compactTranslations(value) || {}).length;

  return (
    <details className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-3.5">
      <summary className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-[var(--foreground)]">
        <span className="inline-flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Multi-Language Translations (i18n)</span>
        </span>
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
          {filledCount > 0 ? `${filledCount} lang(s)` : "Optional"}
        </span>
      </summary>

      <div className="mt-3 space-y-3">
        {/* Language Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {activeLocales.map((code) => {
            const preset = PRESET_LOCALES.find((p) => p.code === code);
            const isActive = selectedLang === code;
            return (
              <div key={code} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setSelectedLang(code)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                    isActive
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  )}
                >
                  {preset ? preset.label : code.toUpperCase()}
                </button>
                {code !== "hi" && isActive && (
                  <button
                    type="button"
                    onClick={() => removeLocale(code)}
                    aria-label={`Remove ${code}`}
                    className="ml-1 rounded-full p-1 text-[var(--muted)] hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick-add preset or custom language code */}
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) addLocale(e.target.value);
            }}
            className="rounded-xl border border-[var(--border)] bg-white px-2.5 py-1.5 text-[11px]"
          >
            <option value="">+ Add preset language</option>
            {PRESET_LOCALES.filter((p) => !activeLocales.includes(p.code)).map(
              (p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              )
            )}
          </select>

          <div className="inline-flex items-center gap-1">
            <input
              type="text"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              placeholder="Code (e.g. fr, kn)"
              className="w-28 rounded-xl border border-[var(--border)] bg-white px-2.5 py-1.5 text-[11px]"
            />
            <button
              type="button"
              onClick={() => addLocale(customCode)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-white px-2.5 py-1.5 text-[11px] font-medium hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>
        </div>

        {/* Localized Fields for Selected Language */}
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-white p-3">
          <p className="text-[11px] font-semibold text-[var(--muted)]">
            Editing language: <span className="text-[var(--foreground)]">{selectedLang.toUpperCase()}</span>
          </p>

          {entityKind === "travelGuide" ? (
            <>
              <input
                type="text"
                placeholder={`Title (${selectedLang})`}
                value={current.title || ""}
                onChange={(e) => updateField("title", e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder={`Subtitle (${selectedLang})`}
                value={current.subtitle || ""}
                onChange={(e) => updateField("subtitle", e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder={`Summary (${selectedLang})`}
                value={current.summary || ""}
                onChange={(e) => updateField("summary", e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </>
          ) : (
            <input
              type="text"
              placeholder={`Name (${selectedLang})`}
              value={current.name || ""}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          )}

          {entityKind === "destination" && (
            <input
              type="text"
              placeholder={`Tagline (${selectedLang})`}
              value={current.tagline || ""}
              onChange={(e) => updateField("tagline", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          )}

          {entityKind !== "travelGuide" && (
            <textarea
              rows={2}
              placeholder={`Description (${selectedLang})`}
              value={current.description || ""}
              onChange={(e) => updateField("description", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          )}

          {(entityKind === "destination" || entityKind === "temple") && (
            <textarea
              rows={2}
              placeholder={`History / Background (${selectedLang})`}
              value={current.history || ""}
              onChange={(e) => updateField("history", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          )}

          {(entityKind === "destination" || entityKind === "localPlace") && (
            <input
              type="text"
              placeholder={`Highlights (${selectedLang}, comma-separated)`}
              value={(current.highlights || []).join(", ")}
              onChange={(e) =>
                updateField(
                  "highlights",
                  e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
            />
          )}

          {entityKind === "temple" && (
            <>
              <textarea
                rows={2}
                placeholder={`Temple Rules (${selectedLang}, 1 per line)`}
                value={(current.templeRules || []).join("\n")}
                onChange={(e) =>
                  updateField(
                    "templeRules",
                    e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder={`Visitor Tips (${selectedLang}, 1 per line)`}
                value={(current.visitorTips || []).join("\n")}
                onChange={(e) =>
                  updateField(
                    "visitorTips",
                    e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs"
              />
            </>
          )}
        </div>
      </div>
    </details>
  );
}
