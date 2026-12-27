"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import StarIcon from "@/components/StarIcon";

const ratingLabels = ["", "Not good", "Could be better", "Good", "Very good", "Loved it"];

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M19 12H5m6-6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ReviewPage({
  params,
}: {
  params: Promise<{ restaurantId: string }>;
}) {
  const router = useRouter();
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string>("");
  const [rating, setRating] = useState<number>(0);
  const [hovered, setHovered] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    params.then(async (p) => {
      setRestaurantId(p.restaurantId);
      const response = await fetch(`/api/restaurants/${p.restaurantId}`);
      if (response.ok) {
        const body = await response.json();
        setRestaurantName(body.name);
      }
    });
  }, [params]);

  const backHref = restaurantId ? `/restaurant/${restaurantId}` : "/";
  const canSubmit = rating >= 1 && rating <= 5 && comment.trim().length > 0 && !submitting;
  const shownRating = hovered || rating;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!restaurantId || !canSubmit) return;
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        // Show exactly what the backend said, no invented messages.
        setError(body.error);
        setSubmitting(false);
        return;
      }
      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setError("Could not reach the server.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[560px] pb-14">
      <header className="border-t-4 border-accent bg-header px-6 pt-6 pb-14 text-white">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-lg py-1 text-sm font-medium text-white/80 hover:text-white"
        >
          <ArrowLeftIcon />
          Back to restaurant
        </Link>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
          Write a review
        </p>
        <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-tight">
          {restaurantName || "Loading…"}
        </h1>
        <p className="mt-2 text-sm text-white/70">How was your meal?</p>
      </header>

      <div className="-mt-6 px-4">
        <form onSubmit={handleSubmit} className="card p-6">
          <div>
            <p className="text-sm font-semibold">Rate your experience</p>
            <div
              className="mt-4 flex gap-2"
              role="group"
              aria-label="Rating from 1 to 5 stars"
              onMouseLeave={() => setHovered(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                  aria-pressed={rating === star}
                  className="rounded-lg p-1 transition-transform hover:scale-105"
                >
                  <StarIcon filled={star <= shownRating} className="h-9 w-9" />
                </button>
              ))}
            </div>
            <p className="mt-2 h-5 text-sm font-medium text-accent">
              {ratingLabels[shownRating]}
            </p>
          </div>

          <div className="mt-6">
            <label htmlFor="comment" className="block text-sm font-semibold">
              Tell us more
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              placeholder="What did you order, and how was it?"
              className="mt-3 w-full rounded-xl border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed text-ink outline-none focus:border-accent focus:bg-card"
            />
          </div>

          {error && (
            <p className="mt-5 rounded-lg border border-accent bg-accent-soft px-4 py-3 text-sm text-accent">
              {error}
            </p>
          )}

          <div className="mt-7 flex items-center gap-3">
            <Link
              href={backHref}
              className="rounded-xl border border-line px-5 py-4 text-sm font-semibold text-muted hover:text-ink"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex-1 rounded-xl bg-accent px-5 py-4 text-[15px] font-semibold text-white disabled:opacity-40"
            >
              {submitting ? "Submitting…" : "Submit review"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
