"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StarIcon from "@/components/StarIcon";
import type { RestaurantPageData, Review } from "@/lib/types";

// Display formatting only: turns the stored timestamp into a readable date.
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RatingPill({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-accent-soft px-2.5 py-1 text-sm font-semibold text-accent">
      {rating}
      <StarIcon filled className="h-3.5 w-3.5" />
    </span>
  );
}

function ReviewBody({ review }: { review: Review }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <RatingPill rating={review.rating} />
        <span className="text-xs text-muted">{formatDate(review.createdAt)}</span>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed">{review.comment}</p>
    </div>
  );
}

export default function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string | null>(null);
  const [data, setData] = useState<RestaurantPageData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    fetch(`/api/restaurants/${id}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not load this page.");
        if (active) setData(body);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return <main className="mx-auto max-w-[560px] px-6 py-16 text-muted">{error}</main>;
  }

  if (!data) {
    return <main className="mx-auto max-w-[560px] px-6 py-16 text-muted">Loading…</main>;
  }

  return (
    <main className="mx-auto max-w-[560px] pb-14">
      <header className="border-t-4 border-accent bg-header px-6 pt-10 pb-16 text-white">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
          Zomato Lite
        </p>
        <h1 className="mt-3 text-[34px] font-semibold leading-tight tracking-tight">
          {data.name}
        </h1>
        <p className="mt-2 text-sm text-white/70">
          {data.cuisine} · {data.area}
        </p>
      </header>

      <div className="-mt-8 px-4">
        <section className="card flex items-center gap-4 p-5">
          <div className="flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-white">
            <span className="text-[32px] font-bold leading-none">{data.averageRating ?? "—"}</span>
            <StarIcon filled tone="white" className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[15px] font-semibold">Diner rating</p>
            <p className="mt-0.5 text-sm text-muted">
              {data.totalReviews} {data.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-4 w-1 rounded-full bg-accent" />
            <h2 className="text-sm font-semibold uppercase tracking-wider">Latest review</h2>
          </div>
          {data.latestReview ? (
            <div className="card border-l-4 border-l-accent p-5">
              <ReviewBody review={data.latestReview} />
            </div>
          ) : (
            <div className="card border-accent-soft bg-accent-soft p-5">
              <p className="text-[15px] leading-relaxed">
                No reviews yet. Be the first to write one.
              </p>
            </div>
          )}
        </section>

        {data.reviews.length > 0 && (
          <section className="mt-7">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-line" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
                Earlier reviews
              </h2>
            </div>
            <div className="card divide-y divide-line px-5">
              {data.reviews.map((review) => (
                <div key={review.id} className="py-5">
                  <ReviewBody review={review} />
                </div>
              ))}
            </div>
          </section>
        )}

        <Link
          href={`/review/${id}`}
          className="mt-8 flex w-full items-center justify-center rounded-xl bg-accent px-5 py-4 text-[15px] font-semibold text-white"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
