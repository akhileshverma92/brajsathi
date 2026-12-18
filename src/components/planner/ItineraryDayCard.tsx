"use client";

import { useState } from "react";
import {
  Clock,
  ExternalLink,
  Plus,
  Trash2,
  Utensils,
  Car,
  Edit3,
  Check,
} from "lucide-react";
import { ItineraryDay, ItineraryStop } from "@/types";
import { getGoogleMapsUrl } from "@/lib/utils";

interface ItineraryDayCardProps {
  day: ItineraryDay;
  isEditing: boolean;
  onRemoveStop: (dayNum: number, stopId: string) => void;
  onAddStop: (dayNum: number, stop: ItineraryStop) => void;
  onUpdateDayTitle: (dayNum: number, title: string) => void;
}

export function ItineraryDayCard({
  day,
  isEditing,
  onRemoveStop,
  onAddStop,
  onUpdateDayTitle,
}: ItineraryDayCardProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(day.title);
  const [addingStop, setAddingStop] = useState(false);
  const [newStopTitle, setNewStopTitle] = useState("");
  const [newStopTime, setNewStopTime] = useState("3:00 PM");

  const handleSaveTitle = () => {
    if (titleDraft.trim()) {
      onUpdateDayTitle(day.day, titleDraft.trim());
    }
    setEditingTitle(false);
  };

  const handleCreateStop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStopTitle.trim()) return;
    onAddStop(day.day, {
      id: `custom-stop-${Date.now()}`,
      timeSlot: newStopTime.trim() || "Flexible",
      title: newStopTitle.trim(),
      type: "Temple",
      destination: day.focusDestination,
      duration: "1 hr",
      notes: "Added by you",
      mapQuery: `${newStopTitle.trim()} ${day.focusDestination}`,
    });
    setNewStopTitle("");
    setAddingStop(false);
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-[var(--primary-soft)] px-3 py-0.5 text-xs font-semibold text-[var(--primary)]">
            Day {day.day} • {day.focusDestination}
          </span>
          {editingTitle ? (
            <div className="mt-2 flex items-center gap-2">
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="rounded-lg border border-[var(--border)] px-3 py-1 text-base font-semibold text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
              />
              <button
                type="button"
                onClick={handleSaveTitle}
                className="rounded-full bg-[var(--primary)] p-1.5 text-white cursor-pointer"
                aria-label="Save day title"
              >
                <Check className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-2">
              <h3 className="font-serif text-xl font-bold text-[var(--foreground)]">
                {day.title}
              </h3>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(day.title);
                    setEditingTitle(true);
                  }}
                  aria-label="Edit day title"
                  className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface)] cursor-pointer no-print"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
          <Car className="h-4 w-4 text-[var(--primary)]" />
          <span>{day.estimatedTravelDuration}</span>
        </div>
      </div>

      {/* Stops Timeline */}
      <div className="mt-5 space-y-4">
        {day.stops.map((stop) => (
          <div
            key={stop.id}
            className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 p-4 sm:flex-row sm:items-start"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[var(--foreground)] border border-[var(--border)]">
                  <Clock className="h-3 w-3 text-[var(--primary)]" />
                  {stop.timeSlot}
                </span>
                <span className="text-xs font-medium text-[var(--accent)]">
                  {stop.type} • {stop.duration}
                </span>
              </div>
              <h4 className="text-base font-semibold text-[var(--foreground)]">
                {stop.title}
              </h4>
              <p className="text-xs text-[var(--muted)]">{stop.notes}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0 no-print">
              {stop.mapQuery && (
                <a
                  href={getGoogleMapsUrl(stop.mapQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                >
                  <span>Maps</span>
                  <ExternalLink className="h-3 w-3 text-[var(--primary)]" />
                </a>
              )}
              {isEditing && (
                <button
                  type="button"
                  onClick={() => onRemoveStop(day.day, stop.id)}
                  aria-label={`Remove ${stop.title}`}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Stop */}
      {isEditing && (
        <div className="mt-4 no-print">
          {addingStop ? (
            <form
              onSubmit={handleCreateStop}
              className="flex flex-col gap-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row"
            >
              <input
                type="text"
                value={newStopTime}
                onChange={(e) => setNewStopTime(e.target.value)}
                placeholder="Time (e.g. 3:30 PM)"
                className="w-full sm:w-32 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs focus:outline-none"
              />
              <input
                type="text"
                value={newStopTitle}
                onChange={(e) => setNewStopTitle(e.target.value)}
                placeholder="Place or temple name..."
                className="flex-1 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setAddingStop(false)}
                  className="rounded-full border border-[var(--border)] bg-white px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingStop(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--primary)] px-4 py-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add stop to Day {day.day}
            </button>
          )}
        </div>
      )}

      {/* Food Suggestion */}
      <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[var(--primary-soft)]/55 p-3.5 text-xs text-[var(--foreground)]">
        <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
        <div>
          <span className="font-semibold">Food Suggestion: </span>
          <span className="text-[var(--muted)]">{day.foodSuggestion}</span>
        </div>
      </div>
    </div>
  );
}
