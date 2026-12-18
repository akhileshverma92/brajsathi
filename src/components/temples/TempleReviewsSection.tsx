"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquarePlus,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
} from "lucide-react";
import {
  addTempleReview,
  deleteTempleReview,
  fetchTempleReviews,
  voteTempleReview,
} from "@/lib/firestore-data";
import { useAppContext } from "@/components/shared/AppProviders";
import { TempleReview } from "@/types";
import { cn } from "@/lib/utils";

const REVIEW_TAGS = [
  "Darshan & Crowd",
  "Timings Update",
  "Parking & Route",
  "Facilities",
  "General Tip",
];

interface TempleReviewsSectionProps {
  templeId: string;
  templeName: string;
}

export function TempleReviewsSection({
  templeId,
  templeName,
}: TempleReviewsSectionProps) {
  const { user, isAdmin } = useAppContext();
  const [reviews, setReviews] = useState<TempleReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [tag, setTag] = useState(REVIEW_TAGS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchTempleReviews(templeId)
      .then((list) => {
        if (mounted) setReviews(list);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [templeId]);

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
      const created = await addTempleReview(templeId, {
        authorId: user.uid,
        authorName: user.displayName || user.email?.split("@")[0] || "Devotee",
        text: trimmed,
        tag,
      });
      setReviews((prev) => [created, ...prev]);
      setText("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not post review. Please check Firestore permissions."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (review: TempleReview, vote: "up" | "down") => {
    if (!user) {
      setError("Please sign in to vote on visitor updates.");
      return;
    }
    setError(null);
    const uid = user.uid;
    const prevReviews = reviews;

    // Optimistic update
    setReviews((curr) =>
      curr.map((r) => {
        if (r.id !== review.id) return r;
        const alreadyUp = r.upvoterIds.includes(uid);
        const alreadyDown = r.downvoterIds.includes(uid);
        if (vote === "up") {
          return {
            ...r,
            upvoterIds: alreadyUp
              ? r.upvoterIds.filter((id) => id !== uid)
              : [...r.upvoterIds, uid],
            downvoterIds: alreadyUp
              ? r.downvoterIds
              : r.downvoterIds.filter((id) => id !== uid),
          };
        }
        return {
          ...r,
          downvoterIds: alreadyDown
            ? r.downvoterIds.filter((id) => id !== uid)
            : [...r.downvoterIds, uid],
          upvoterIds: alreadyDown
            ? r.upvoterIds
            : r.upvoterIds.filter((id) => id !== uid),
        };
      })
    );

    try {
      await voteTempleReview(
        templeId,
        review.id,
        uid,
        vote,
        review.upvoterIds,
        review.downvoterIds
      );
    } catch {
      setReviews(prevReviews);
      setError("Could not save vote. Please try again.");
    }
  };

  const handleDelete = async (reviewId: string) => {
    const prev = reviews;
    setReviews((curr) => curr.filter((r) => r.id !== reviewId));
    try {
      await deleteTempleReview(templeId, reviewId);
    } catch {
      setReviews(prev);
      setError("Could not delete review.");
    }
  };

  return (
    <section id="sec-reviews" className="scroll-mt-20 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[var(--foreground)]">
            Public Reviews &amp; Visitor Info
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            Real updates from visitors at {templeName}. Vote whether an update is helpful.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
          {reviews.length} {reviews.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {/* Post Form */}
      {user ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs space-y-3"
        >
          <div className="flex flex-wrap gap-1.5">
            {REVIEW_TAGS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTag(item)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                  tag === item
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Share live darshan wait time, crowd status, footwear/parking tips for ${templeName}...`}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--muted)]">
              Posting as {user.displayName || user.email?.split("@")[0] || "Devotee"}
            </span>
            <button
              type="submit"
              disabled={submitting || text.trim().length < 3}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              <span>{submitting ? "Posting..." : "Post Update"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs">
          <p className="text-xs sm:text-sm text-[var(--muted)]">
            Sign in to share your visit experience or vote on community updates.
          </p>
          <Link
            href="/auth"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Sign In to Post
          </Link>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {error}
        </p>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 text-xs text-[var(--muted)]">
          Loading community updates...
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5 text-center text-xs sm:text-sm text-[var(--muted)]">
          No visitor updates yet. Be the first to share helpful info!
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => {
            const upvoted = user ? review.upvoterIds.includes(user.uid) : false;
            const downvoted = user ? review.downvoterIds.includes(user.uid) : false;
            const canDelete =
              Boolean(user && review.authorId === user.uid) || isAdmin;
            const dateLabel = review.createdAt
              ? new Date(review.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "";

            return (
              <article
                key={review.id}
                className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--foreground)]">
                        {review.authorName}
                      </p>
                      {dateLabel && (
                        <p className="text-[11px] text-[var(--muted)]">{dateLabel}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {review.tag && (
                      <span className="rounded-full bg-[var(--background)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--muted)] border border-[var(--border)]">
                        {review.tag}
                      </span>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(review.id)}
                        aria-label="Delete review"
                        className="rounded-full p-1 text-[var(--muted)] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--foreground)]/90 whitespace-pre-line">
                  {review.text}
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleVote(review, "up")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      upvoted
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>Helpful</span>
                    <span className="font-semibold">{review.upvoterIds.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVote(review, "down")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                      downvoted
                        ? "border-rose-300 bg-rose-50 text-rose-800"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:bg-[var(--surface-muted)]"
                    )}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>Disagree</span>
                    <span className="font-semibold">{review.downvoterIds.length}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
