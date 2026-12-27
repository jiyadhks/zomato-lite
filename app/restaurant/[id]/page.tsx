"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { RestaurantPageData } from "@/lib/types";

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
    <main className="mx-auto max-w-[560px] px-6 py-12 sm:py-16">
      <header>
        <h1 className="text-[32px] font-medium leading-tight tracking-tight">{data.name}</h1>
        <p className="mt-2 text-sm text-muted">
          {data.cuisine}, {data.area}
        </p>
      </header>

      <section className="mt-12 flex items-baseline gap-3">
        <span className="text-[72px] font-light leading-none tracking-tight">
          {data.averageRating}
        </span>
        <span className="text-sm text-muted">
          {data.totalReviews} {data.totalReviews === 1 ? "review" : "reviews"}
        </span>
      </section>

      {data.latestReview ? (
        <section className="mt-12 rounded-xl border border-line bg-[#efeae1] p-6">
          <p className="text-xs font-medium uppercase tracking-widest text-accent">
            Latest review
          </p>
          <p className="mt-3 text-sm font-medium">{data.latestReview.rating} / 5</p>
          <p className="mt-2 text-[15px] leading-relaxed">{data.latestReview.comment}</p>
        </section>
      ) : (
        <section className="mt-12 rounded-xl border border-line p-6">
          <p className="text-[15px] leading-relaxed text-muted">
            No reviews yet. Be the first to write one.
          </p>
        </section>
      )}

      {data.reviews.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xs font-medium uppercase tracking-widest text-muted">
            Earlier reviews
          </h2>
          <ul className="mt-2">
            {data.reviews.map((review) => (
              <li key={review.id} className="border-b border-line py-5">
                <p className="text-sm font-medium">{review.rating} / 5</p>
                <p className="mt-1 text-[15px] leading-relaxed">{review.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-12">
        <Link
          href={`/review/${id}`}
          className="inline-block rounded-lg bg-ink px-5 py-3 text-sm font-medium text-paper"
        >
          Write a review
        </Link>
      </div>
    </main>
  );
}
