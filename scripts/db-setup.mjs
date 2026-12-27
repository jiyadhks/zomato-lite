import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

// Load the local secret file (plain text KEY=VALUE, no extra library needed).
for (const file of [".env.local", ".env"]) {
  const path = resolve(process.cwd(), file);
  if (!existsSync(path)) continue;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].trim();
    }
  }
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing from .env.local");
}

const sql = neon(databaseUrl);
const schema = readFileSync(resolve(process.cwd(), "db/schema.sql"), "utf8");

// Start from a clean slate so running npm run db:setup twice gives the same result.
await sql.query("DROP TABLE IF EXISTS reviews");
await sql.query("DROP TABLE IF EXISTS restaurants");

for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
  await sql.query(statement);
}

await sql.query(
  "INSERT INTO restaurants (id, name, cuisine, area) VALUES (1, 'Ludhiana Burrito', 'Indian', 'Sector 32')"
);
await sql.query("SELECT setval(pg_get_serial_sequence('restaurants', 'id'), 1)");

const seedReviews = [
  [101, 1, 5, "Paneer burrito is unreal", "NOW() - INTERVAL '8 days'"],
  [102, 1, 4, "Good, but slow service", "NOW() - INTERVAL '6 days'"],
  [103, 1, 4, "Solid. Would repeat.", "NOW() - INTERVAL '2 days'"],
];

for (const [id, restaurantId, rating, comment, createdAt] of seedReviews) {
  await sql.query(
    `INSERT INTO reviews (id, restaurant_id, rating, comment, created_at)
     VALUES ($1, $2, $3, $4, ${createdAt})`,
    [id, restaurantId, rating, comment]
  );
}
await sql.query("SELECT setval(pg_get_serial_sequence('reviews', 'id'), 103)");

console.log("--- restaurants ---");
console.table(await sql.query("SELECT * FROM restaurants ORDER BY id"));

const reviews = await sql.query(
  "SELECT id, restaurant_id, rating, comment, created_at FROM reviews ORDER BY created_at DESC"
);
console.log("--- reviews (newest first) ---");
console.table(reviews);
