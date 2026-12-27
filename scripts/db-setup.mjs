import { neon } from "@neondatabase/serverless";

process.loadEnvFile(".env.local");
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is missing. Add it to .env.local first.");
const sql = neon(url);

const schema = await (await import("node:fs/promises")).readFile("db/schema.sql", "utf8");
for (const statement of schema.split(";").map((part) => part.trim()).filter(Boolean)) {
  await sql.query(statement);
}

let rows = await sql`SELECT id FROM restaurants WHERE name = 'Ludhiana Burrito' LIMIT 1`;
let restaurantId = rows[0]?.id;
if (!restaurantId) {
  const inserted = await sql`INSERT INTO restaurants (name, cuisine, area) VALUES ('Ludhiana Burrito', 'Indian', 'Sector 32') RETURNING id`;
  restaurantId = inserted[0].id;
}
const existing = await sql`SELECT COUNT(*)::int AS count FROM reviews WHERE restaurant_id = ${restaurantId}`;
if (existing[0].count === 0) {
  await sql`INSERT INTO reviews (restaurant_id, rating, comment, created_at) VALUES
    (${restaurantId}, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
    (${restaurantId}, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
    (${restaurantId}, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days')`;
}
const restaurants = await sql`SELECT id, name, cuisine, area FROM restaurants WHERE id = ${restaurantId}`;
const reviews = await sql`SELECT id, restaurant_id, rating, comment, created_at FROM reviews WHERE restaurant_id = ${restaurantId} ORDER BY created_at`;
console.log(JSON.stringify({ restaurants, reviews }, null, 2));
