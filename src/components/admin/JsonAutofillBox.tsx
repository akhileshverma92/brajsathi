"use client";

import { useState } from "react";
import { ChevronDown, FileJson, Sparkles, UploadCloud, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface JsonAutofillBoxProps<T> {
  label?: string;
  placeholder?: string;
  onAutofillSingle: (item: T) => void;
  onBulkImport?: (items: T[]) => Promise<void>;
  disabled?: boolean;
}

export function JsonAutofillBox<T extends Record<string, unknown>>({
  label = "Paste JSON to Autofill",
  placeholder = '{ "name": "...", ... } or [ { ... }, { ... } ]',
  onAutofillSingle,
  onBulkImport,
  disabled = false,
}: JsonAutofillBoxProps<T>) {
  const [open, setOpen] = useState(false);
  const [rawJson, setRawJson] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  const handleAutofill = async () => {
    setParseError(null);
    if (!rawJson.trim()) {
      setParseError("Paste a valid JSON object or array first.");
      return;
    }
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed)) {
        if (parsed.length === 0) {
          setParseError("JSON array is empty.");
          return;
        }
        onAutofillSingle(parsed[0] as T);
        setOpen(false);
      } else if (typeof parsed === "object" && parsed !== null) {
        onAutofillSingle(parsed as T);
        setOpen(false);
      } else {
        setParseError("JSON must be an object or array of objects.");
      }
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Invalid JSON syntax.");
    }
  };

  const handleBulk = async () => {
    if (!onBulkImport) return;
    setParseError(null);
    if (!rawJson.trim()) {
      setParseError("Paste a JSON array [ ... ] first.");
      return;
    }
    try {
      const parsed = JSON.parse(rawJson);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) {
        setParseError("JSON array is empty.");
        return;
      }
      await onBulkImport(list as T[]);
      setRawJson("");
      setOpen(false);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Invalid JSON or import failed.");
    }
  };

  return (
    <div className="rounded-2xl border border-dashed border-[var(--primary)]/50 bg-[var(--primary-soft)]/35 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left text-xs font-semibold text-[var(--primary)] cursor-pointer"
      >
        <span className="inline-flex items-center gap-1.5">
          <FileJson className="h-4 w-4" />
          <span>{label}</span>
        </span>
        <ChevronDown
          className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="mt-3 space-y-2.5">
          <textarea
            rows={4}
            value={rawJson}
            onChange={(e) => {
              setRawJson(e.target.value);
              setParseError(null);
            }}
            placeholder={placeholder}
            className="w-full rounded-xl border border-[var(--border)] bg-white p-2.5 text-xs font-mono text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
          />

          {parseError && (
            <p className="flex items-start gap-1.5 text-[11px] text-red-700">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{parseError}</span>
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={handleAutofill}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Autofill Form</span>
            </button>

            {onBulkImport && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleBulk}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] disabled:opacity-60 cursor-pointer"
              >
                <UploadCloud className="h-3.5 w-3.5" />
                <span>Bulk Import Array</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
