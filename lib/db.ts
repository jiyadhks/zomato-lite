import { neon } from "@neondatabase/serverless";

// One shared way for the backend to reach Postgres.
// The connection string is read from the environment, never written in code.
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}
