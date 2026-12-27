import { getSql } from "@/lib-db";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const input = body as { restaurantId?: unknown; rating?: unknown; comment?: unknown };
  if (!Number.isInteger(input.rating) || Number(input.rating) < 1 || Number(input.rating) > 5) {
    return Response.json({ error: "Rating must be a whole number from 1 to 5." }, { status: 400 });
  }
  if (typeof input.comment !== "string" || input.comment.trim().length === 0) {
    return Response.json({ error: "Comment must not be empty." }, { status: 400 });
  }
  if (!Number.isInteger(input.restaurantId) || Number(input.restaurantId) < 1) {
    return Response.json({ error: "Restaurant does not exist." }, { status: 400 });
  }
  const sql = getSql();
  const restaurant = await sql`SELECT id FROM restaurants WHERE id = ${Number(input.restaurantId)} LIMIT 1`;
  if (!restaurant.length) return Response.json({ error: "Restaurant does not exist." }, { status: 400 });
  const inserted = await sql`INSERT INTO reviews (restaurant_id, rating, comment) VALUES (${Number(input.restaurantId)}, ${Number(input.rating)}, ${input.comment.trim()}) RETURNING id`;
  return Response.json({ success: true, reviewId: inserted[0].id }, { status: 201 });
}
