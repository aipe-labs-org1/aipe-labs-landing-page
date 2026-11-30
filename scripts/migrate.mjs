// Applies db/migrations/*.sql in order, once each, inside the "cohort" schema.
// Usage: DATABASE_URL=... npm run db:migrate
// All app tables live in their own schema so they can share a database with other apps.
import { readdir, readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, onnotice: () => {} });
const dir = new URL("../db/migrations/", import.meta.url);

try {
  await sql`create schema if not exists cohort`;
  await sql`create table if not exists cohort.schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set((await sql`select name from cohort.schema_migrations`).map((r) => r.name));
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (done.has(file)) continue;
    const body = await readFile(new URL(file, dir), "utf8");
    await sql.begin(async (tx) => {
      // Unqualified names in the .sql files resolve to the cohort schema.
      await tx.unsafe("set local search_path to cohort, public");
      await tx.unsafe(body);
      await tx`insert into cohort.schema_migrations (name) values (${file})`;
    });
    console.log("applied", file);
  }
  console.log("migrations up to date");
} finally {
  await sql.end();
}
