"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  MessageSquarePlus,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  addLocalPlaceReview,
  deleteLocalPlaceReview,
  fetchLocalPlaceReviews,
  voteLocalPlaceReview,
} from "@/lib/firestore-data";
import { teerthwiseApi } from "@/store/api/teerthwiseApi";
import { useAppDispatch } from "@/store/hooks";
import { useAppContext } from "@/components/shared/AppProviders";
import { LocalPlace, LocalPlaceReview } from "@/types";
import { cn } from "@/lib/utils";

const REVIEW_TAGS = [
  "Cleanliness",
  "Food Quality",
  "Fair Pricing",
  "Parking",
  "Staff & Service",
  "General Tip",
];

interface LocalPlaceReviewsModalProps {
  place: LocalPlace;
  onClose: () => void;
}

export function LocalPlaceReviewsModal({
  place,
  onClose,
}: LocalPlaceReviewsModalProps) {
  const { user, isAdmin } = useAppContext();
  const dispatch = useAppDispatch();
  const [reviews, setReviews] = useState<LocalPlaceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [tag, setTag] = useState(REVIEW_TAGS[0]);
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchLocalPlaceReviews(place.id)
      .then((list) => {
        if (mounted) setReviews(list);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [place.id]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const ratedReviews = reviews.filter((r) => typeof r.rating === "number");
  const avgRating =
    ratedReviews.length > 0
      ? (
          ratedReviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) /
          ratedReviews.length
        ).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      setError("Please write at least 3 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await addLocalPlaceReview(place.id, {
        authorId: user.uid,
        authorName: user.displayName || user.email?.split("@")[0] || "Devotee",
        text: trimmed,
        tag,
        rating,
      });
      setReviews((prev) => [created, ...prev]);
      dispatch(
        teerthwiseApi.util.invalidateTags([
          { type: "LocalPlaceReviews", id: place.id },
        ])
      );
      setText("");
      setRating(5);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not post review right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (review: LocalPlaceReview, vote: "up" | "down") => {
    if (!user) {
      setError("Please sign in to vote on reviews.");
      return;
    }
    setError(null);
    const uid = user.uid;
    const prevUp = review.upvoterIds;
    const prevDown = review.downvoterIds;

    let nextUp = prevUp;
    let nextDown = prevDown;
    if (vote === "up") {
      if (prevUp.includes(uid)) {
        nextUp = prevUp.filter((id) => id !== uid);
      } else {
        nextUp = [...prevUp, uid];
        nextDown = prevDown.filter((id) => id !== uid);
      }
    } else {
      if (prevDown.includes(uid)) {
        nextDown = prevDown.filter((id) => id !== uid);
      } else {
        nextDown = [...prevDown, uid];
        nextUp = prevUp.filter((id) => id !== uid);
      }
    }

    setReviews((prev) =>
      prev.map((r) =>
        r.id === review.id
          ? { ...r, upvoterIds: nextUp, downvoterIds: nextDown }
          : r
      )
    );

    try {
      await voteLocalPlaceReview(
        place.id,
        review.id,
        uid,
        vote,
        prevUp,
        prevDown
      );
    } catch {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === review.id
            ? { ...r, upvoterIds: prevUp, downvoterIds: prevDown }
            : r
        )
      );
      setError("Could not update vote. Please try again.");
    }
  };

  const handleDelete = async (reviewId: string) => {
    try {
      await deleteLocalPlaceReview(place.id, reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      dispatch(
        teerthwiseApi.util.invalidateTags([
          { type: "LocalPlaceReviews", id: place.id },
        ])
      );
    } catch {
      setError("Could not delete review.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Reviews for ${place.name}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <button
        type="button"
        aria-label="Close reviews"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                <BadgeCheck className="h-3 w-3" />
                <span>Verified Place</span>
              </span>
              {avgRating && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[#f7f7f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#111111]">
                  <Star className="h-3 w-3 fill-[#111111] text-[#111111]" />
                  <span>
                    {avgRating} ({ratedReviews.length})
                  </span>
                </span>
              )}
            </div>
            <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-bold text-[#111111] truncate">
              {place.name}
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {place.category} • {place.destination}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {error}
            </p>
          )}

          {/* Review Composer */}
          {user ? (
            <form
              onSubmit={handleSubmit}
              className="space-y-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111]">
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>Share your real experience</span>
                </p>

                <div className="flex items-center gap-1" aria-label="Select rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4 transition-colors",
                          star <= rating
                            ? "fill-[#111111] text-[#111111]"
                            : "text-[#c9c9c4]"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {REVIEW_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                      tag === t
                        ? "bg-[#111111] text-white"
                        : "border border-[var(--border)] bg-white text-[var(--muted)] hover:text-[#111111]"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <textarea
                rows={2}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`How was ${place.name}? Share pricing, cleanliness, parking, or food quality...`}
                className="w-full rounded-xl border border-[var(--border)] bg-white px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[var(--muted)] focus:border-[#111111] focus:outline-none"
              />

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-9 w-full items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? "Posting..." : "Post Review"}
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-start justify-between gap-2.5 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] p-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[var(--muted)]">
                Sign in to share your review or vote on helpful tips.
              </p>
              <Link
                href="/auth"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#262626]"
              >
                Sign In
              </Link>
            </div>
          )}

          {/* Reviews List */}
          {loading ? (
            <div className="space-y-2.5 py-2">
              <div className="h-20 rounded-2xl bg-[#f2f2f0] animate-pulse" />
              <div className="h-20 rounded-2xl bg-[#f2f2f0] animate-pulse" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-8 text-center">
              <p className="text-sm font-medium text-[#111111]">
                No reviews yet
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Be the first visitor to review {place.name}.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => {
                const upvoted = user ? review.upvoterIds.includes(user.uid) : false;
                const downvoted = user
                  ? review.downvoterIds.includes(user.uid)
                  : false;
                const canDelete =
                  isAdmin || (user && review.authorId === user.uid);

                return (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-[var(--border)] bg-white p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f2f2f0] text-[#111111]">
                          <User className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#111111] truncate">
                            {review.authorName}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                            {typeof review.rating === "number" && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#111111]">
                                <Star className="h-3 w-3 fill-[#111111] text-[#111111]" />
                                {review.rating}.0
                              </span>
                            )}
                            {review.tag && (
                              <span className="rounded-full bg-[#f2f2f0] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                                {review.tag}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(review.id)}
                          aria-label="Delete review"
                          className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[#f2f2f0] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#111111]/90">
                      {review.text}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleVote(review, "up")}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                          upvoted
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[var(--border)] bg-white text-[var(--muted)] hover:text-[#111111]"
                        )}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        <span>{review.upvoterIds.length}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleVote(review, "down")}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                          downvoted
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[var(--border)] bg-white text-[var(--muted)] hover:text-[#111111]"
                        )}
                      >
                        <ThumbsDown className="h-3 w-3" />
                        <span>{review.downvoterIds.length}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
