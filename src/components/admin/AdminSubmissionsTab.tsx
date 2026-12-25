"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Edit3,
  MessageCircle,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  approvePlaceClaim,
  approveTempleSuggestion,
  deleteCityModerator,
  fetchCityModerators,
  fetchPlaceClaims,
  fetchTempleSuggestions,
  updatePlaceClaimStatus,
  updateTempleSuggestionStatus,
  upsertCityModerator,
} from "@/lib/firestore-data";
import type {
  CityModerator,
  Place,
  PlaceClaimSubmission,
  TempleSuggestion,
} from "@/types";
import { cn } from "@/lib/utils";

interface AdminSubmissionsTabProps {
  places: Place[];
  selectedCityFilter: string;
  onRefreshParent: () => Promise<void>;
}

export function AdminSubmissionsTab({
  places,
  selectedCityFilter,
  onRefreshParent,
}: AdminSubmissionsTabProps) {
  const [subTab, setSubTab] = useState<"suggestions" | "claims" | "fellows">(
    "suggestions"
  );
  const [suggestions, setSuggestions] = useState<TempleSuggestion[]>([]);
  const [claims, setClaims] = useState<PlaceClaimSubmission[]>([]);
  const [fellows, setFellows] = useState<CityModerator[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingSugId, setEditingSugId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<TempleSuggestion>>({});

  // Add Fellow form
  const [fUid, setFUid] = useState("");
  const [fName, setFName] = useState("");
  const [fEmail, setFEmail] = useState("");
  const [fCities, setFCities] = useState<string[]>([]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, c, f] = await Promise.all([
        fetchTempleSuggestions(),
        fetchPlaceClaims(),
        fetchCityModerators(),
      ]);
      setSuggestions(s);
      setClaims(c);
      setFellows(f);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const scopedSuggestions = suggestions.filter(
    (s) => selectedCityFilter === "all" || s.place_id === selectedCityFilter
  );
  const scopedClaims = claims.filter(
    (c) => selectedCityFilter === "all" || c.place_id === selectedCityFilter
  );

  const pendingSugCount = scopedSuggestions.filter((s) => s.status === "pending").length;
  const pendingClaimCount = scopedClaims.filter((c) => c.status === "pending").length;

  const startEditSuggestion = (s: TempleSuggestion) => {
    setEditingSugId(s.id);
    setEditDraft({
      templeName: s.templeName,
      destination: s.destination,
      morningTiming: s.morningTiming || "",
      eveningTiming: s.eveningTiming || "",
      phoneLockerNote: s.phoneLockerNote || "",
      rulesNote: s.rulesNote || "",
    });
  };

  const handleApproveSuggestion = async (s: TempleSuggestion) => {
    const merged: TempleSuggestion =
      editingSugId === s.id
        ? {
            ...s,
            templeName: (editDraft.templeName || s.templeName).trim(),
            destination: (editDraft.destination || s.destination).trim(),
            morningTiming: editDraft.morningTiming ?? s.morningTiming,
            eveningTiming: editDraft.eveningTiming ?? s.eveningTiming,
            phoneLockerNote: editDraft.phoneLockerNote ?? s.phoneLockerNote,
            rulesNote: editDraft.rulesNote ?? s.rulesNote,
          }
        : s;

    setBusyId(s.id);
    setNotice(null);
    try {
      await approveTempleSuggestion(merged);
      setEditingSugId(null);
      setEditDraft({});
      await loadAll();
      await onRefreshParent();
      setNotice(`Published "${merged.templeName}".`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectSuggestion = async (s: TempleSuggestion) => {
    setBusyId(s.id);
    try {
      await updateTempleSuggestionStatus(s.id, "rejected");
      await loadAll();
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveClaim = async (c: PlaceClaimSubmission) => {
    setBusyId(c.id);
    setNotice(null);
    try {
      await approvePlaceClaim(c);
      await loadAll();
      await onRefreshParent();
      setNotice(`Approved "${c.businessName}" with Verified badge.`);
    } finally {
      setBusyId(c.id);
    }
  };

  const handleRejectClaim = async (c: PlaceClaimSubmission) => {
    setBusyId(c.id);
    try {
      await updatePlaceClaimStatus(c.id, "rejected");
      await loadAll();
    } finally {
      setBusyId(null);
    }
  };

  const toggleFellowCity = (cityId: string) => {
    setFCities((prev) =>
      prev.includes(cityId) ? prev.filter((x) => x !== cityId) : [...prev, cityId]
    );
  };

  const handleSaveFellow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fUid.trim() || !fEmail.trim() || fCities.length === 0) return;
    setBusyId("fellow-save");
    setNotice(null);
    try {
      await upsertCityModerator({
        uid: fUid.trim(),
        name: fName.trim() || fEmail.split("@")[0],
        email: fEmail.trim(),
        role: "city_moderator",
        assignedCityIds: fCities,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      setFUid("");
      setFName("");
      setFEmail("");
      setFCities([]);
      await loadAll();
      setNotice("TeerthWise Fellow saved.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveFellow = async (uid: string) => {
    setBusyId(uid);
    try {
      await deleteCityModerator(uid);
      await loadAll();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab("suggestions")}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
            subTab === "suggestions"
              ? "bg-[#111111] text-white"
              : "border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
          )}
        >
          Temple Edits ({pendingSugCount} pending)
        </button>
        <button
          type="button"
          onClick={() => setSubTab("claims")}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
            subTab === "claims"
              ? "bg-[#111111] text-white"
              : "border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
          )}
        >
          Owner Claims ({pendingClaimCount} pending)
        </button>
        <button
          type="button"
          onClick={() => setSubTab("fellows")}
          className={cn(
            "rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
            subTab === "fellows"
              ? "bg-[#111111] text-white"
              : "border border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
          )}
        >
          TeerthWise Fellows ({fellows.length})
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-xs text-[var(--muted)]">
          Loading community queue...
        </p>
      ) : subTab === "suggestions" ? (
        scopedSuggestions.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center text-xs text-[var(--muted)]">
            No temple suggestions yet.
          </p>
        ) : (
          <div className="space-y-3">
            {scopedSuggestions.map((s) => {
              const orig = s.originalSnapshot;
              const diffRows: { label: string; oldVal?: string; newVal?: string }[] = [];
              if (s.morningTiming && s.morningTiming !== orig?.morningTiming) {
                diffRows.push({ label: "Summer Morning", oldVal: orig?.morningTiming, newVal: s.morningTiming });
              }
              if (s.eveningTiming && s.eveningTiming !== orig?.eveningTiming) {
                diffRows.push({ label: "Summer Evening", oldVal: orig?.eveningTiming, newVal: s.eveningTiming });
              }
              if (s.winterMorningTiming && s.winterMorningTiming !== orig?.winterMorningTiming) {
                diffRows.push({ label: "Winter Morning", oldVal: orig?.winterMorningTiming, newVal: s.winterMorningTiming });
              }
              if (s.winterEveningTiming && s.winterEveningTiming !== orig?.winterEveningTiming) {
                diffRows.push({ label: "Winter Evening", oldVal: orig?.winterEveningTiming, newVal: s.winterEveningTiming });
              }
              if (s.phoneLockerNote && s.phoneLockerNote !== orig?.phoneLockerNote) {
                diffRows.push({ label: "Phone / Locker", oldVal: orig?.phoneLockerNote, newVal: s.phoneLockerNote });
              }
              if (s.rulesNote && s.rulesNote !== orig?.rulesNote) {
                diffRows.push({ label: "Rules", oldVal: orig?.rulesNote, newVal: s.rulesNote });
              }

              return (
                <div
                  key={s.id}
                  className="rounded-2xl border border-[var(--border)] bg-white p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#111111]">
                          {s.kind === "edit"
                            ? "Edit"
                            : s.kind === "destination"
                              ? "Destination"
                              : "New Temple"}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
                          {s.place_id}
                        </span>
                        <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                          {s.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-[#111111]">
                        {s.templeName}
                      </h3>
                      <p className="text-[11px] text-[var(--muted)]">
                        {s.destination} · by {s.submittedByName}
                        {s.sourceNote ? ` · "${s.sourceNote}"` : ""}
                      </p>
                    </div>

                    {s.status === "pending" && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            editingSugId === s.id
                              ? setEditingSugId(null)
                              : startEditSuggestion(s)
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{editingSugId === s.id ? "Cancel" : "Review & Edit"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleApproveSuggestion(s)}
                          className="inline-flex h-8 items-center gap-1 rounded-full bg-[#111111] px-3.5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{editingSugId === s.id ? "Save & Publish" : "Approve"}</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === s.id}
                          onClick={() => handleRejectSuggestion(s)}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] disabled:opacity-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {editingSugId === s.id && (
                    <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--border)] bg-[#fafaf9] p-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editDraft.templeName || ""}
                        onChange={(e) =>
                          setEditDraft((prev) => ({ ...prev, templeName: e.target.value }))
                        }
                        placeholder="Name"
                        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111]"
                      />
                      <input
                        type="text"
                        value={editDraft.destination || ""}
                        onChange={(e) =>
                          setEditDraft((prev) => ({ ...prev, destination: e.target.value }))
                        }
                        placeholder="Area / City"
                        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111]"
                      />
                      <input
                        type="text"
                        value={editDraft.morningTiming || ""}
                        onChange={(e) =>
                          setEditDraft((prev) => ({ ...prev, morningTiming: e.target.value }))
                        }
                        placeholder={s.kind === "destination" ? "Best Time to Visit" : "Morning Timing"}
                        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111]"
                      />
                      {s.kind !== "destination" && (
                        <input
                          type="text"
                          value={editDraft.eveningTiming || ""}
                          onChange={(e) =>
                            setEditDraft((prev) => ({ ...prev, eveningTiming: e.target.value }))
                          }
                          placeholder="Evening Timing"
                          className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111]"
                        />
                      )}
                      <input
                        type="text"
                        value={editDraft.phoneLockerNote || ""}
                        onChange={(e) =>
                          setEditDraft((prev) => ({ ...prev, phoneLockerNote: e.target.value }))
                        }
                        placeholder={s.kind === "destination" ? "Nearest Station" : "Phone / Locker Note"}
                        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111] sm:col-span-2"
                      />
                      <textarea
                        rows={2}
                        value={editDraft.rulesNote || ""}
                        onChange={(e) =>
                          setEditDraft((prev) => ({ ...prev, rulesNote: e.target.value }))
                        }
                        placeholder={s.kind === "destination" ? "Description" : "Rules (one per line)"}
                        className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs text-[#111111] sm:col-span-2"
                      />
                    </div>
                  )}

                  {diffRows.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[#fafaf9] divide-y divide-[var(--border)] text-xs">
                      {diffRows.map((row) => (
                        <div key={row.label} className="grid grid-cols-1 gap-1 p-2.5 sm:grid-cols-3">
                          <span className="font-semibold text-[#111111]">{row.label}</span>
                          {s.kind === "edit" && (
                            <span className="text-[var(--muted)] line-through">
                              {row.oldVal || "—"}
                            </span>
                          )}
                          <span className="font-medium text-emerald-800">
                            {row.newVal}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : subTab === "claims" ? (
        scopedClaims.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border)] bg-white p-8 text-center text-xs text-[var(--muted)]">
            No owner claims yet.
          </p>
        ) : (
          <div className="space-y-3">
            {scopedClaims.map((c) => {
              const waDigits = c.whatsappNumber.replace(/[^0-9]/g, "");
              const waUrl = waDigits
                ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
                    `Namaste! Verifying your listing "${c.businessName}" submitted on TeerthWise.`
                  )}`
                : null;
              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[var(--border)] bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] font-semibold text-[#111111]">
                          {c.category}
                        </span>
                        <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
                          {c.place_id}
                        </span>
                        <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                          {c.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-[#111111]">
                        {c.businessName}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {c.address} · {c.priceRange || "No price"} · {c.openingHours || "No hours"}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                        {c.pureVegConfirmed && (
                          <span className="rounded-full border border-[var(--border)] bg-[#fafaf9] px-2 py-0.5 text-[#111111]">
                            Pure Veg
                          </span>
                        )}
                        {c.noOnionGarlic && (
                          <span className="rounded-full border border-[var(--border)] bg-[#fafaf9] px-2 py-0.5 text-[#111111]">
                            No Onion/Garlic
                          </span>
                        )}
                        {c.roomsSummary && (
                          <span className="rounded-full border border-[var(--border)] bg-[#fafaf9] px-2 py-0.5 text-[#111111]">
                            {c.roomsSummary}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {c.status === "pending" && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleApproveClaim(c)}
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#111111] px-3.5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Grant Verified</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleRejectClaim(c)}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] disabled:opacity-50 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-5">
          {/* Add TeerthWise Fellow Form */}
          <form
            onSubmit={handleSaveFellow}
            className="rounded-2xl border border-[var(--border)] bg-white p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#111111]" />
              <h3 className="text-sm font-bold text-[#111111]">
                Assign TeerthWise Fellow (city_moderator)
              </h3>
            </div>
            <p className="text-xs text-[var(--muted)]">
              Give a local devotee, student, or creator moderator access strictly scoped to their assigned cities.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={fUid}
                onChange={(e) => setFUid(e.target.value)}
                placeholder="Firebase Auth UID *"
                className="rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111]"
              />
              <input
                type="text"
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111]"
              />
              <input
                type="email"
                required
                value={fEmail}
                onChange={(e) => setFEmail(e.target.value)}
                placeholder="Email *"
                className="rounded-xl border border-[var(--border)] bg-[#fafaf9] px-3 py-2 text-sm text-[#111111]"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#111111]">
                Assigned Cities (required)
              </p>
              <div className="flex flex-wrap gap-2">
                {places.map((city) => {
                  const selected = fCities.includes(city.id);
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => toggleFellowCity(city.id)}
                      className={cn(
                        "h-8 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer",
                        selected
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[var(--border)] bg-white text-[#111111] hover:bg-[#f2f2f0]"
                      )}
                    >
                      {city.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={busyId === "fellow-save" || fCities.length === 0}
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
            >
              Save Fellow
            </button>
          </form>

          {/* Existing Fellows List */}
          <div className="space-y-2.5">
            {fellows.length === 0 ? (
              <p className="rounded-2xl border border-[var(--border)] bg-white p-6 text-center text-xs text-[var(--muted)]">
                No TeerthWise Fellows assigned yet.
              </p>
            ) : (
              fellows.map((f) => (
                <div
                  key={f.uid}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#111111]">
                      {f.name}{" "}
                      <span className="text-xs font-normal text-[var(--muted)]">
                        ({f.email})
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                      UID: {f.uid} · Cities: {f.assignedCityIds.join(", ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === f.uid}
                    onClick={() => handleRemoveFellow(f.uid)}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
