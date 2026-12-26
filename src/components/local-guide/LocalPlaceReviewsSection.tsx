"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquarePlus,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
} from "lucide-react";
import {
  addLocalPlaceReview,
  deleteLocalPlaceReview,
  fetchLocalPlaceReviews,
  voteLocalPlaceReview,
} from "@/lib/firestore-data";
import { teerthwiseApi } from "@/store/api/teerthwiseApi";
import { useAppDispatch } from "@/store/hooks";
import { AdminModal } from "@/components/admin/AdminModal";
import { useAppContext } from "@/components/shared/AppProviders";
import { LocalPlaceReview } from "@/types";
import { cn } from "@/lib/utils";

const REVIEW_TAGS = [
  "Cleanliness",
  "Food Quality",
  "Fair Pricing",
  "Parking",
  "Staff & Service",
  "General Tip",
];

interface LocalPlaceReviewsSectionProps {
  placeId: string;
  placeName: string;
}

export function LocalPlaceReviewsSection({
  placeId,
  placeName,
}: LocalPlaceReviewsSectionProps) {
  const { user, isAdmin } = useAppContext();
  const dispatch = useAppDispatch();
  const [reviews, setReviews] = useState<LocalPlaceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [tag, setTag] = useState(REVIEW_TAGS[0]);
  const [rating, setRating] = useState(5);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchLocalPlaceReviews(placeId)
      .then((list) => {
        if (mounted) setReviews(list);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [placeId]);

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
      const created = await addLocalPlaceReview(placeId, {
        authorId: user.uid,
        authorName: user.displayName || user.email?.split("@")[0] || "Devotee",
        text: trimmed,
        tag,
        rating,
      });
      setReviews((prev) => [created, ...prev]);
      dispatch(
        teerthwiseApi.util.invalidateTags([
          { type: "LocalPlaceReviews", id: placeId },
        ])
      );
      setText("");
      setRating(5);
      setModalOpen(false);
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
        placeId,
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
      await deleteLocalPlaceReview(placeId, reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      dispatch(
        teerthwiseApi.util.invalidateTags([
          { type: "LocalPlaceReviews", id: placeId },
        ])
      );
    } catch {
      setError("Could not delete review.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Clean Heading + Rating Summary + Rightmost Write Review Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[#f7f7f6] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-sm font-bold text-white">
            {avgRating ?? "–"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#111111] truncate">
              {avgRating ? `${avgRating} / 5` : "Reviews"}
            </p>
            <p className="text-xs text-[var(--muted)] truncate">
              {reviews.length}{" "}
              {reviews.length === 1 ? "visitor review" : "visitor reviews"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white ios-press hover:bg-[#262626] cursor-pointer"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" />
          <span>Write Review</span>
        </button>
      </div>

      {error && !modalOpen && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </p>
      )}

      {/* Write Review Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Review ${placeName}`}
        subtitle="Share honest feedback to help fellow devotees."
        size="md"
      >
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#555555]">Your Rating</span>
              <div className="flex items-center gap-1" aria-label="Select rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    className="p-0.5 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-5 w-5 transition-colors",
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
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                    tag === t
                      ? "bg-[#111111] text-white"
                      : "border border-[var(--border)] bg-[#f7f7f6] text-[var(--muted)] hover:text-[#111111]"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Share your experience at ${placeName} — cleanliness, pricing, food quality, parking, or staff behaviour...`}
              className="w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[var(--muted)] focus:border-[#111111] focus:bg-white focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-[#e5e5e2] bg-white px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? "Posting..." : "Post Review"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-[#555555]">
              Sign in to rate <strong className="text-[#111111]">{placeName}</strong> and post your review.
            </p>
            <Link
              href="/auth"
              className="inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#262626]"
            >
              Sign In
            </Link>
          </div>
        )}
      </AdminModal>

      {/* Review List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-24 rounded-2xl bg-[#f2f2f0] animate-pulse" />
          <div className="h-24 rounded-2xl bg-[#f2f2f0] animate-pulse" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] px-4 py-10 text-center">
          <p className="text-sm font-semibold text-[#111111]">No reviews yet</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Be the first visitor to share an honest review of {placeName}.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const upvoted = user ? review.upvoterIds.includes(user.uid) : false;
            const downvoted = user
              ? review.downvoterIds.includes(user.uid)
              : false;
            const canDelete = isAdmin || (user && review.authorId === user.uid);

            return (
              <div
                key={review.id}
                className="rounded-2xl border border-[var(--border)] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2f2f0] text-[#111111]">
                      <User className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111111] truncate">
                        {review.authorName}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        {typeof review.rating === "number" && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#111111]">
                            <Star className="h-3 w-3 fill-[#111111] text-[#111111]" />
                            {review.rating}.0
                          </span>
                        )}
                        {review.tag && (
                          <span className="rounded-full bg-[#f2f2f0] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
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

                <p className="mt-3 text-sm leading-relaxed text-[#111111]/90">
                  {review.text}
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleVote(review, "up")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      upvoted
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[var(--border)] bg-white text-[var(--muted)] hover:text-[#111111]"
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{review.upvoterIds.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVote(review, "down")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      downvoted
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[var(--border)] bg-white text-[var(--muted)] hover:text-[#111111]"
                    )}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>{review.downvoterIds.length}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
