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
import { AdminModal } from "@/components/admin/AdminModal";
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
  const [modalOpen, setModalOpen] = useState(false);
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
      setModalOpen(false);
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
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] truncate">
            Reviews
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted)] truncate">
            {reviews.length} {reviews.length === 1 ? "update" : "updates"} from visitors
          </p>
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

      {/* Write Review Modal */}
      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Review ${templeName}`}
        subtitle="Share live darshan wait times, crowd status or helpful tips."
        size="md"
      >
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {REVIEW_TAGS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTag(item)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                    tag === item
                      ? "bg-[#111111] text-white"
                      : "bg-[#f2f2f0] text-[#555555] hover:text-[#111111]"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={`Share live darshan wait time, crowd status, footwear/parking tips for ${templeName}...`}
              className="w-full rounded-xl border border-[var(--border)] bg-[#f7f7f6] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[var(--muted)] focus:border-[#111111] focus:bg-white focus:outline-none"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[var(--muted)] truncate">
                Posting as {user.displayName || user.email?.split("@")[0] || "Devotee"}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#e5e5e2] bg-white px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || text.trim().length < 3}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50 cursor-pointer"
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" />
                  <span>{submitting ? "Posting..." : "Post Update"}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-[#555555]">
              Sign in to share your visit experience or vote on updates for{" "}
              <strong className="text-[#111111]">{templeName}</strong>.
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
