"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  RotateCcw,
} from "lucide-react";
import {
  exportFirestoreBackup,
  migrateAssignPlaceId,
  PlaceMigrationReport,
  revertPlaceIdMigration,
} from "@/lib/firestore-data";
import { DEFAULT_PLACE_ID } from "@/lib/places";

const LAST_REPORT_KEY = "braj_saarthi_last_place_migration";

export function PlaceMigrationBox({ onDone }: { onDone?: () => Promise<void> | void }) {
  const [busy, setBusy] = useState(false);
  const [backupDone, setBackupDone] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastReport, setLastReport] = useState<PlaceMigrationReport | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(LAST_REPORT_KEY);
      return raw ? (JSON.parse(raw) as PlaceMigrationReport) : null;
    } catch {
      return null;
    }
  });

  const handleBackup = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const backup = await exportFirestoreBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `braj-saarthi-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupDone(true);
      setMessage("Backup downloaded. You can now safely run the migration.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Backup failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleMigrate = async () => {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const report = await migrateAssignPlaceId(DEFAULT_PLACE_ID);
      setLastReport(report);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(LAST_REPORT_KEY, JSON.stringify(report));
      }
      const totalUpdated = Object.values(report.updatedByCollection).reduce(
        (sum, ids) => sum + ids.length,
        0
      );
      setMessage(
        `Migration complete: assigned place_id="${DEFAULT_PLACE_ID}" to ${totalUpdated} records${report.createdDefaultPlace ? " and created places/mathura" : ""}.`
      );
      await onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Migration failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleRevert = async () => {
    if (!lastReport) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const count = await revertPlaceIdMigration(lastReport);
      setLastReport(null);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(LAST_REPORT_KEY);
      }
      setMessage(`Reverted place_id from ${count} records.`);
      await onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Revert failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-xs space-y-3">
      <div className="flex items-center gap-2">
        <Database className="h-4.5 w-4.5 text-[#111111]" />
        <h3 className="text-sm font-bold text-[#111111]">
          Multi-Place Migration (Mathura Default)
        </h3>
      </div>
      <p className="text-xs leading-relaxed text-[var(--muted)]">
        Step 1: Download a full JSON backup. Step 2: Assign{" "}
        <code className="text-[#111111]">place_id: &quot;mathura&quot;</code> to all
        existing records that do not have one yet. You can revert immediately if needed.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={handleBackup}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 text-xs font-semibold text-[#111111] hover:bg-[var(--surface-muted)] disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{backupDone ? "Download Backup Again" : "1. Download Backup"}</span>
        </button>

        <button
          type="button"
          disabled={busy || !backupDone}
          onClick={handleMigrate}
          title={!backupDone ? "Download a backup first" : undefined}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-40 cursor-pointer"
        >
          <span>2. Assign All Existing Data to Mathura</span>
        </button>

        {lastReport && (
          <button
            type="button"
            disabled={busy}
            onClick={handleRevert}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Revert Last Migration</span>
          </button>
        )}
      </div>

      {message && (
        <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{message}</span>
        </p>
      )}
      {error && (
        <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
