"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import {
  createListingReview,
  fetchListingReviews,
  type ListingReview,
} from "@/lib/api/http";

type ListingReviewsProps = {
  listingId: string;
  listingTitle: string;
  onSummaryChange?: (summary: { rating: number; reviewCount: number }) => void;
};

function reviewDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function RatingStars({
  value,
  onChange,
}: {
  value: number;
  onChange?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value;
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            disabled={!onChange}
            className="rounded-full p-0.5 transition-transform enabled:hover:scale-110 disabled:cursor-default"
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
          >
            <Star
              className={`h-5 w-5 ${
                active ? "fill-accent text-accent" : "text-muted-foreground/40"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export function ListingReviews({
  listingId,
  listingTitle,
  onSummaryChange,
}: ListingReviewsProps) {
  const { session, loading } = useSeekerSession();
  const [reviews, setReviews] = useState<ListingReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const returnTo = `/pg/${encodeURIComponent(listingId)}`;
  const existingReview = useMemo(
    () =>
      session?.user.email
        ? reviews.find((review) => review.reviewerName === session.user.email?.split("@")[0])
        : undefined,
    [reviews, session?.user.email],
  );

  useEffect(() => {
    let cancelled = false;
    setReviewsLoading(true);
    void fetchListingReviews(listingId).then((rows) => {
      if (cancelled) return;
      setReviews(rows);
      setReviewsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  useEffect(() => {
    if (!existingReview) return;
    setRating(existingReview.rating);
    setComment(existingReview.comment);
  }, [existingReview]);

  async function submitReview() {
    const token = session?.access_token;
    if (!token) {
      toast.error("Please sign in to review this place.");
      return;
    }
    const trimmed = comment.trim();
    if (trimmed.length < 10) {
      toast.error("Write at least 10 characters for your review.");
      return;
    }

    setSubmitting(true);
    const result = await createListingReview(token, {
      listingId,
      rating,
      comment: trimmed,
    });
    setSubmitting(false);

    if (result.ok === false) {
      toast.error(result.error);
      return;
    }

    setReviews((current) => {
      const withoutExisting = current.filter((review) => review.id !== result.data.review.id);
      return [result.data.review, ...withoutExisting];
    });
    onSummaryChange?.({
      rating: result.data.rating,
      reviewCount: result.data.reviewCount,
    });
    toast.success(existingReview ? "Review updated." : "Review posted. Thanks for sharing it.");
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-display font-semibold text-foreground">Reviews</h2>
          <p className="mt-1 text-sm text-muted-foreground">{listingTitle}</p>
        </div>
      </div>

      <div className="mb-6 rounded-2xl border border-border bg-card p-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Checking your session…</p>
        ) : !session ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">Sign in to write a review for this place.</p>
            <Button asChild>
              <Link href={`/sign-in?returnTo=${encodeURIComponent(returnTo)}`}>Sign in to review</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-foreground">
                {existingReview ? "Update your review" : "Rate your stay"}
              </span>
              <RatingStars value={rating} onChange={setRating} />
            </div>
            <Textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what future residents should know..."
              maxLength={2000}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{comment.trim().length}/2000</span>
              <Button type="button" onClick={() => void submitReview()} disabled={submitting}>
                {submitting ? "Posting…" : existingReview ? "Update review" : "Post review"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {reviewsLoading ? (
        <p className="text-sm text-muted-foreground">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-5 text-sm text-muted-foreground">
          No reviews yet. Be the first to share your experience.
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-foreground">{review.reviewerName}</p>
                  <p className="text-xs text-muted-foreground">{reviewDate(review.createdAt)}</p>
                </div>
                <RatingStars value={review.rating} />
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
