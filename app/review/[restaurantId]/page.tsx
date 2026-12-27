"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
      <path
        d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.46L12 17.3l-5.8 3.06 1.11-6.46-4.7-4.58 6.49-.94L12 2.5z"
        fill={filled ? "var(--accent)" : "none"}
        stroke={filled ? "var(--accent)" : "var(--muted)"}
        strokeWidth="1.4"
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

  const canSubmit = rating >= 1 && rating <= 5 && comment.trim().length > 0 && !submitting;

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
    <main className="mx-auto max-w-[560px] px-6 py-12 sm:py-16">
      <header>
        <p className="text-xs font-medium uppercase tracking-widest text-muted">Write a review</p>
        <h1 className="mt-2 text-[32px] font-medium leading-tight tracking-tight">
          {restaurantName || "Loading…"}
        </h1>
      </header>

      <form onSubmit={handleSubmit} className="mt-10">
        <div>
          <p className="text-sm font-medium">Your rating</p>
          <div className="mt-3 flex gap-2" role="group" aria-label="Rating from 1 to 5 stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
                aria-pressed={rating === star}
                className="rounded-lg p-1"
              >
                <StarIcon filled={star <= rating} />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <label htmlFor="comment" className="block text-sm font-medium">
            Your comment
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            placeholder="What did you think?"
            className="mt-3 w-full rounded-lg border border-line bg-white px-4 py-3 text-[15px] leading-relaxed text-ink outline-none focus:border-accent"
          />
        </div>

        {error && <p className="mt-5 text-sm text-accent">{error}</p>}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-8 rounded-lg bg-ink px-6 py-3 text-sm font-medium text-paper disabled:opacity-40"
        >
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </form>
    </main>
  );
}
