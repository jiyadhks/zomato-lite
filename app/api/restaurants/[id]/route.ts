import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Always compute fresh from the database; never cache a computed answer.
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const restaurantId = Number(id);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  try {
    const sql = getDb();

    const restaurants = (await sql.query(
      "SELECT name, cuisine, area FROM restaurants WHERE id = $1",
      [restaurantId]
    )) as Array<{ name: string; cuisine: string; area: string }>;

    if (restaurants.length === 0) {
      return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
    }

    // Store facts, compute answers: AVG and COUNT happen right now, on every load.
    const stats = (await sql.query(
      "SELECT AVG(rating) AS average_rating, COUNT(*) AS total_reviews FROM reviews WHERE restaurant_id = $1",
      [restaurantId]
    )) as Array<{ average_rating: string | null; total_reviews: string }>;

    const totalReviews = Number(stats[0]?.total_reviews ?? 0);
    const rawAverage = stats[0]?.average_rating;
    const averageRating = rawAverage === null ? null : Math.round(Number(rawAverage) * 10) / 10;

    const rows = (await sql.query(
      "SELECT id, rating, comment, created_at FROM reviews WHERE restaurant_id = $1 ORDER BY created_at DESC, id DESC",
      [restaurantId]
    )) as Array<{ id: number; rating: number; comment: string; created_at: string | Date }>;

    const allReviews = rows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: new Date(row.created_at).toISOString(),
    }));

    // The newest one gets its own highlighted slot; the rest are the older list.
    const latestReview = allReviews[0] ?? null;
    const olderReviews = allReviews.slice(1);

    return NextResponse.json({
      name: restaurants[0].name,
      cuisine: restaurants[0].cuisine,
      area: restaurants[0].area,
      averageRating,
      totalReviews,
      latestReview,
      reviews: olderReviews,
    });
  } catch {
    return NextResponse.json({ error: "Something went wrong on our side." }, { status: 500 });
  }
}
