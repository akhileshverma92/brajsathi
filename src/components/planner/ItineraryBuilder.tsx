"use client";

import { useState } from "react";
import {
  Bookmark,
  Check,
  Edit3,
  Printer,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Info,
} from "lucide-react";
import {
  BudgetTier,
  DestinationName,
  ItineraryPlan,
  ItineraryStop,
  TransportPreference,
  TravellerType,
  TripDuration,
} from "@/types";
import { ItineraryDayCard } from "@/components/planner/ItineraryDayCard";
import { WhatsAppShareButton } from "@/components/shared/WhatsAppShareButton";
import { buildItineraryWhatsAppText } from "@/lib/whatsapp-share";
import { AppLoader } from "@/components/shared/AppLoader";
import { PeacockFeatherIcon } from "@/components/shared/PeacockFeatherIcon";
import { useAppContext } from "@/components/shared/AppProviders";
import { cn } from "@/lib/utils";

const allDestinations: DestinationName[] = [
  "Vrindavan",
  "Mathura",
  "Barsana",
  "Govardhan",
  "Nandgaon",
];
const durations: { value: TripDuration; label: string }[] = [
  { value: 1, label: "One Day" },
  { value: 2, label: "Two Days" },
  { value: 3, label: "Three Days" },
  { value: 4, label: "Four Days" },
  { value: 5, label: "Five Days" },
];
const travellerTypes: TravellerType[] = [
  "Solo",
  "Family",
  "Friends",
  "Senior Citizens",
];
const budgets: BudgetTier[] = ["Budget", "Comfort", "Premium"];
const transports: TransportPreference[] = [
  "Walking",
  "E-rickshaw",
  "Auto",
  "Private Car",
];

export function ItineraryBuilder() {
  const { saveItinerary } = useAppContext();

  const [step, setStep] = useState<number>(1);
  const [selectedDestinations, setSelectedDestinations] = useState<DestinationName[]>([
    "Vrindavan",
    "Mathura",
  ]);
  const [duration, setDuration] = useState<TripDuration>(2);
  const [travellerType, setTravellerType] = useState<TravellerType>("Family");
  const [budget, setBudget] = useState<BudgetTier>("Comfort");
  const [transport, setTransport] = useState<TransportPreference>("E-rickshaw");
  const [customNotes, setCustomNotes] = useState("");

  const [generatedPlan, setGeneratedPlan] = useState<ItineraryPlan | null>(null);
  const [dataSources, setDataSources] = useState<{
    templesCount: number;
    localPlacesCount: number;
  } | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleDestination = (dest: DestinationName) => {
    setSelectedDestinations((prev) =>
      prev.includes(dest)
        ? prev.length > 1
          ? prev.filter((d) => d !== dest)
          : prev
        : [...prev, dest]
    );
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setGenerateError(null);
    setIsEditing(false);
    setSavedNotice(false);
    try {
      const resp = await fetch("/api/plan-yatra", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinations: selectedDestinations,
          duration,
          travellerType,
          budget,
          transport,
          customNotes,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        plan?: ItineraryPlan;
        error?: string;
        dataSources?: {
          templesCount: number;
          localPlacesCount: number;
        };
      };
      if (!resp.ok || !data.plan) {
        throw new Error(
          data.error || "Could not generate your itinerary right now. Please try again."
        );
      }
      setGeneratedPlan(data.plan);
      setDataSources(data.dataSources ?? null);
    } catch (err) {
      setGenerateError(
        err instanceof Error
          ? err.message
          : "Could not generate your itinerary right now. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleRemoveStop = (dayNum: number, stopId: string) => {
    if (!generatedPlan) return;
    setGeneratedPlan({
      ...generatedPlan,
      days: generatedPlan.days.map((d) =>
        d.day === dayNum
          ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) }
          : d
      ),
    });
  };

  const handleAddStop = (dayNum: number, stop: ItineraryStop) => {
    if (!generatedPlan) return;
    setGeneratedPlan({
      ...generatedPlan,
      days: generatedPlan.days.map((d) =>
        d.day === dayNum ? { ...d, stops: [...d.stops, stop] } : d
      ),
    });
  };

  const handleUpdateDayTitle = (dayNum: number, title: string) => {
    if (!generatedPlan) return;
    setGeneratedPlan({
      ...generatedPlan,
      days: generatedPlan.days.map((d) => (d.day === dayNum ? { ...d, title } : d)),
    });
  };

  const handleSavePlan = () => {
    if (!generatedPlan) return;
    saveItinerary(generatedPlan);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleReset = () => {
    setGeneratedPlan(null);
    setStep(1);
    setSelectedDestinations(["Vrindavan", "Mathura"]);
    setDuration(2);
    setTravellerType("Family");
    setBudget("Comfort");
    setTransport("E-rickshaw");
    setCustomNotes("");
    setDataSources(null);
    setGenerateError(null);
    setIsEditing(false);
    setSavedNotice(false);
  };

  if (generatedPlan) {
    return (
      <div className="space-y-6">
        {/* Header Summary Card */}
        <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">
                <Sparkles className="h-3.5 w-3.5" />
                Personalized Yatra Plan
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
                {generatedPlan.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {generatedPlan.duration} Day(s) • {generatedPlan.travellerType} •{" "}
                {generatedPlan.budget} • {generatedPlan.transport}
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--accent)]">
                Approx. Budget: {generatedPlan.estimatedBudgetRange}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                  isEditing
                    ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface)]"
                )}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{isEditing ? "Done Editing" : "Edit Itinerary"}</span>
              </button>

              <button
                type="button"
                onClick={handleSavePlan}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors cursor-pointer"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>Save Itinerary</span>
                  </>
                )}
              </button>

              <WhatsAppShareButton
                text={buildItineraryWhatsAppText(generatedPlan)}
                label="WhatsApp"
              />

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface)] cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--foreground)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {dataSources && (dataSources.templesCount > 0 || dataSources.localPlacesCount > 0) && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--accent-soft)]/50 border border-[var(--accent)]/20 p-3 text-xs text-[var(--foreground)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span>
                Plan built using {dataSources.templesCount} temples and{" "}
                {dataSources.localPlacesCount} local places from the TeerthWise database.
              </span>
            </p>
          )}
        </div>

        {/* Day Cards */}
        <div className="space-y-6">
          {generatedPlan.days.map((day) => (
            <ItineraryDayCard
              key={day.day}
              day={day}
              isEditing={isEditing}
              onRemoveStop={handleRemoveStop}
              onAddStop={handleAddStop}
              onUpdateDayTitle={handleUpdateDayTitle}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Multi-step Wizard */}
      <div className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-xs">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>Step {step} of 5</span>
            <span>{Math.round((step / 5) * 100)}% complete</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div
              className="h-full rounded-full bg-[var(--primary)] transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Destinations */}
        {step === 1 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              1. Which Braj destinations would you like to visit?
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Select one or more towns. First-time visitors often start with Vrindavan &amp; Mathura.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {allDestinations.map((dest) => {
                const active = selectedDestinations.includes(dest);
                return (
                  <button
                    key={dest}
                    type="button"
                    onClick={() => toggleDestination(dest)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <p className="font-semibold text-[var(--foreground)]">{dest}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {active ? "Selected" : "Tap to include"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Duration */}
        {step === 2 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              2. How many days is your Braj Yatra?
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Choose your trip length so we can pace morning and evening temple visits comfortably.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {durations.map((d) => {
                const active = duration === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setDuration(d.value)}
                    className={cn(
                      "rounded-2xl border p-4 text-center transition-all cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <p className="text-lg font-bold text-[var(--foreground)]">{d.value}</p>
                    <p className="text-xs text-[var(--muted)]">{d.label}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Traveller Type */}
        {step === 3 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              3. Who is travelling?
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              We adjust walking intensity and midday rest breaks based on your group.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {travellerTypes.map((type) => {
                const active = travellerType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTravellerType(type)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <p className="font-semibold text-[var(--foreground)]">{type}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Budget */}
        {step === 4 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              4. Select your comfort &amp; budget tier
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Used to estimate illustrative daily food, local transport, and stay ranges.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {budgets.map((b) => {
                const active = budget === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBudget(b)}
                    className={cn(
                      "rounded-2xl border p-5 text-left transition-all cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <p className="font-semibold text-[var(--foreground)]">{b}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      {b === "Budget"
                        ? "Dharamshalas, shared tempos & local bhojanalayas"
                        : b === "Comfort"
                          ? "Mid-range hotels, e-rickshaws & family restaurants"
                          : "Boutique stays, private cab & relaxed pacing"}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 5: Transport */}
        {step === 5 && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              5. Preferred local transport
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              How do you plan to move between temples and nearby towns?
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {transports.map((tr) => {
                const active = transport === tr;
                return (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => setTransport(tr)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all cursor-pointer",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] ring-1 ring-[var(--primary)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <p className="font-semibold text-[var(--foreground)]">{tr}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <label
                htmlFor="yatra-custom-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"
              >
                Special Preferences (Optional)
              </label>
              <textarea
                id="yatra-custom-notes"
                rows={2}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="e.g., Travelling with elderly parents, want Prem Mandir evening fountain, pure sattvic meals..."
                className="mt-2 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {generateError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-800"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{generateError}</span>
          </div>
        )}

        {/* Wizard Navigation */}
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
          <button
            type="button"
            disabled={step === 1 || generating}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--foreground)] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(5, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] transition-colors cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-7 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--primary-hover)] disabled:opacity-70 transition-colors cursor-pointer"
            >
              {generating ? (
                <>
                  <AppLoader size="sm" />
                  <span>Generating AI Plan...</span>
                </>
              ) : (
                <>
                  <PeacockFeatherIcon inverted className="h-4.5 w-4.5" />
                  <span>Generate AI Itinerary</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Wizard End */}
    </div>
  );
}
