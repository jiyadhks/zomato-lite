import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const input = body as Record<string, unknown> | null;
  const rating = input?.rating;
  const comment = input?.comment;
  const restaurantId = input?.restaurantId;

  // 1. Rating must be a whole number from 1 to 5.
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "Rating must be a whole number between 1 and 5." },
      { status: 400 }
    );
  }

  // 2. Comment must have something other than whitespace.
  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json({ error: "Comment cannot be empty." }, { status: 400 });
  }

  // 3. The restaurant must actually exist (a database lookup).
  if (typeof restaurantId !== "number" || !Number.isInteger(restaurantId)) {
    return NextResponse.json({ error: "Restaurant does not exist." }, { status: 400 });
  }

  try {
    const sql = getDb();
    const restaurant = await sql.query("SELECT id FROM restaurants WHERE id = $1", [restaurantId]);
    if (!Array.isArray(restaurant) || restaurant.length === 0) {
      return NextResponse.json({ error: "Restaurant does not exist." }, { status: 400 });
    }

    // Insert exactly one row into reviews. Nothing else in the database changes.
    const inserted = await sql.query(
      "INSERT INTO reviews (restaurant_id, rating, comment) VALUES ($1, $2, $3) RETURNING id",
      [restaurantId, rating, comment.trim()]
    );
    const reviewId = (inserted as Array<{ id: number }>)[0]?.id;

    return NextResponse.json({ success: true, reviewId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Something went wrong on our side." }, { status: 500 });
  }
}
