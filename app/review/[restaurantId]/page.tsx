"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ReviewPage({ params }: { params: Promise<{ restaurantId: string }> }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const [restaurantId, setRestaurantId] = useState("1");
  useEffect(() => { void params.then((value) => setRestaurantId(value.restaurantId)); }, [params]);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ restaurantId: Number(restaurantId), rating, comment }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error); return; }
      router.push(`/restaurant/${restaurantId}`);
    } catch { setError("Could not reach the server. Please try again."); }
    finally { setBusy(false); }
  };
  return <main className="mx-auto min-h-screen max-w-[560px] px-6 py-12 sm:py-20">
    <Link href={`/restaurant/${restaurantId}`} className="text-sm text-stone-500">← Back to restaurant</Link>
    <p className="mt-12 text-xs uppercase tracking-[0.2em] text-stone-500">Your review</p>
    <h1 className="mt-3 text-3xl font-semibold tracking-tight">Ludhiana Burrito</h1>
    <p className="mt-2 text-sm text-stone-500">Indian · Sector 32</p>
    <form onSubmit={submit} className="mt-10 space-y-8">
      <fieldset><legend className="text-sm font-medium">Your rating</legend><div className="mt-3 flex gap-2" aria-label="Choose a rating">
        {[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" onClick={() => setRating(star)} aria-label={`${star} star${star > 1 ? "s" : ""}`} aria-pressed={rating === star} className={`h-12 w-12 rounded-full border text-xl transition-colors ${rating >= star ? "border-[#b44b32] bg-[#b44b32] text-white" : "border-stone-300 text-stone-500 hover:border-[#b44b32]"}`}>★</button>)}
      </div></fieldset>
      <label className="block text-sm font-medium">Your comment<textarea value={comment} onChange={(event) => setComment(event.target.value)} rows={5} placeholder="What should other people know?" className="mt-3 block w-full resize-y rounded-xl border border-stone-300 bg-white px-4 py-3 text-base outline-none focus:border-[#b44b32]" /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={!rating || !comment.trim() || busy} className="rounded-full bg-[#b44b32] px-6 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Sending…" : "Submit review"}</button>
    </form>
  </main>;
}
