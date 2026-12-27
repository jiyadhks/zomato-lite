"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Review = { id: number; rating: number; comment: string; createdAt: string };
type Restaurant = { name: string; cuisine: string; area: string; averageRating: number | null; totalReviews: number; latestReview: Review | null; reviews: Review[] };

function ReviewCard({ review, latest = false }: { review: Review; latest?: boolean }) {
  return <article className={`rounded-2xl border p-5 ${latest ? "border-[#e5c8bb] bg-[#f2e9e2]" : "border-stone-200 bg-white"}`}>
    {latest && <p className="mb-3 text-xs uppercase tracking-[0.18em] text-[#9a4a34]">Latest review</p>}
    <div className="flex items-center justify-between gap-3"><span className="text-lg tracking-widest text-[#b44b32]">{"★".repeat(review.rating)}<span className="text-stone-300">{"★".repeat(5 - review.rating)}</span></span><time className="text-xs text-stone-500">{new Date(review.createdAt).toLocaleDateString()}</time></div>
    <p className="mt-4 leading-7">{review.comment}</p>
  </article>;
}

export default function RestaurantPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState("1");
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void params.then(({ id: routeId }) => setId(routeId)); }, [params]);
  useEffect(() => {
    let active = true;
    fetch(`/api/restaurants/${id}`).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load this restaurant.");
      return data as Restaurant;
    }).then((data) => { if (active) setRestaurant(data); }).catch((reason: Error) => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [id]);
  if (error) return <main className="mx-auto max-w-[560px] px-6 py-20"><p>{error}</p></main>;
  if (!restaurant) return <main className="mx-auto max-w-[560px] px-6 py-20 text-sm text-stone-500">Loading restaurant…</main>;
  return <main className="mx-auto min-h-screen max-w-[560px] px-6 py-12 sm:py-20">
    <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Restaurant notes · Ludhiana</p>
    <h1 className="mt-5 text-3xl font-semibold tracking-tight">{restaurant.name}</h1>
    <p className="mt-2 text-sm text-stone-500">{restaurant.cuisine} · {restaurant.area}</p>
    <section className="mt-10 border-y border-stone-200 py-7" aria-label="Restaurant rating">
      <div className="flex items-baseline gap-3"><p className="text-6xl font-semibold tracking-tight">{restaurant.averageRating === null ? "—" : restaurant.averageRating.toFixed(1)}</p><span className="text-sm text-stone-500">{restaurant.totalReviews} {restaurant.totalReviews === 1 ? "review" : "reviews"}</span></div>
    </section>
    <section className="mt-8 space-y-4" aria-label="Reviews">
      {restaurant.latestReview && <ReviewCard review={restaurant.latestReview} latest />}
      {restaurant.reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
      {restaurant.totalReviews === 0 && <div className="rounded-2xl border border-dashed border-stone-300 px-5 py-8 text-center"><p className="text-stone-700">No reviews yet. You can be the first to share one.</p></div>}
    </section>
    <Link href={`/review/${id}`} className="mt-8 inline-flex rounded-full bg-[#b44b32] px-5 py-3 text-sm font-medium text-white">Write a review</Link>
  </main>;
}
