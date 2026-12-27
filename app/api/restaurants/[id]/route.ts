import { getSql } from "@/lib-db";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const restaurantId = Number(id);
  if (!Number.isInteger(restaurantId) || restaurantId < 1) return Response.json({ error: "Restaurant not found." }, { status: 404 });
  const sql = getSql();
  const found = await sql`SELECT id, name, cuisine, area FROM restaurants WHERE id = ${restaurantId} LIMIT 1`;
  if (!found.length) return Response.json({ error: "Restaurant not found." }, { status: 404 });
  const [stats] = await sql`SELECT ROUND(AVG(rating)::numeric, 1) AS "averageRating", COUNT(*)::int AS "totalReviews" FROM reviews WHERE restaurant_id = ${restaurantId}`;
  const rows = await sql`SELECT id, rating, comment, created_at AS "createdAt" FROM reviews WHERE restaurant_id = ${restaurantId} ORDER BY created_at DESC, id DESC`;
  const reviews = rows.map((row) => ({ id: Number(row.id), rating: Number(row.rating), comment: row.comment, createdAt: new Date(row.createdAt).toISOString() }));
  const latestReview = reviews.shift() ?? null;
  const averageRating = stats.averageRating === null ? null : Number(stats.averageRating);
  return Response.json({ name: found[0].name, cuisine: found[0].cuisine, area: found[0].area, averageRating, totalReviews: Number(stats.totalReviews), latestReview, reviews });
}
