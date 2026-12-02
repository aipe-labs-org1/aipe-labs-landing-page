#!/usr/bin/env node
// Local Postgres for development and testing. Production is Supabase Postgres; this runs a plain
// PostgreSQL 17 on your machine (no Docker needed) with the same schema from db/migrations/.
//
// Usage: npm run db -- <start|stop|status|reset|seed|psql|url>
//   start   first run: creates .local/pgdata and database "aipe", applies migrations, writes .env.local if missing
//   reset   drops the database, recreates it, migrates and seeds (clean slate for testing)
//   seed    (re)loads the test members and applications (idempotent)
//
// Needs PostgreSQL 15+ binaries (macOS: brew install postgresql@17). Prefer Docker? Use docker-compose.yml:
// `docker compose up -d` gives the same URL on the same port.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, ".local", "pgdata");
const LOG = path.join(ROOT, ".local", "postgres.log");
const ENV_FILE = path.join(ROOT, ".env.local");
const PORT = Number(process.env.LOCAL_PG_PORT ?? 54322); // Supabase's local default; avoids clashing with a system Postgres on 5432
const DB = "aipe";
export const LOCAL_URL = `postgres://postgres:postgres@127.0.0.1:${PORT}/${DB}`;

function findBin() {
  const candidates = [process.env.PG_BIN, "/opt/homebrew/opt/postgresql@17/bin", "/opt/homebrew/opt/postgresql@16/bin",
    "/opt/homebrew/opt/postgresql@15/bin", "/usr/local/opt/postgresql@17/bin", "/usr/lib/postgresql/17/bin",
    "/usr/lib/postgresql/16/bin", "/usr/lib/postgresql/15/bin"].filter(Boolean);
  const dir = candidates.find((d) => fs.existsSync(path.join(d, "initdb")));
  if (!dir) {
    console.error("  ✗ PostgreSQL binaries not found. Install them (macOS: brew install postgresql@17) or set PG_BIN=/path/to/bin.");
    process.exit(1);
  }
  return dir;
}
const BIN = findBin();
const bin = (name) => path.join(BIN, name);
const run = (name, args, opts = {}) => execFileSync(bin(name), args, { stdio: "pipe", encoding: "utf8", ...opts });
const ok = (m) => console.log(`  ✓ ${m}`);

function isUp() {
  return spawnSync(bin("pg_isready"), ["-h", "127.0.0.1", "-p", String(PORT)]).status === 0;
}

function start() {
  if (isUp()) {
    ok(`Postgres already running on port ${PORT}`);
  } else {
    fs.mkdirSync(path.dirname(DATA), { recursive: true });
    if (!fs.existsSync(path.join(DATA, "PG_VERSION"))) {
      const pw = path.join(path.dirname(DATA), ".pgpass-init");
      fs.writeFileSync(pw, "postgres\n");
      run("initdb", ["-D", DATA, "-U", "postgres", "--auth=scram-sha-256", "--pwfile", pw, "-E", "UTF8"]);
      fs.rmSync(pw);
      ok("initialised .local/pgdata");
    }
    // Sockets live inside the data dir's parent so nothing leaks into /tmp; TCP on localhost only.
    run("pg_ctl", ["-D", DATA, "-l", LOG, "-w", "-o", `-p ${PORT} -c listen_addresses=127.0.0.1 -c unix_socket_directories=${path.dirname(DATA)}`, "start"]);
    ok(`Postgres started on port ${PORT} (log: .local/postgres.log)`);
  }
  const exists = psql("postgres", `select 1 from pg_database where datname = '${DB}'`).trim() === "1";
  if (!exists) {
    psql("postgres", `create database ${DB}`);
    ok(`created database ${DB}`);
  }
  migrate();
  writeEnv();
  console.log(`\nDATABASE_URL=${LOCAL_URL}\nNext: npm run db -- seed   then   npm run local:start`);
}

function psql(db, sql) {
  return run("psql", ["-h", "127.0.0.1", "-p", String(PORT), "-U", "postgres", "-d", db, "-tAqc", sql], { env: { ...process.env, PGPASSWORD: "postgres" } });
}

function migrate() {
  const out = execFileSync(process.execPath, [path.join(ROOT, "scripts", "migrate.mjs")], { env: { ...process.env, DATABASE_URL: LOCAL_URL }, encoding: "utf8" });
  ok(out.trim().split("\n").join(" · "));
}

function seed() {
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "seed.mjs")], { env: { ...process.env, DATABASE_URL: LOCAL_URL }, stdio: "inherit" });
}

/** Creates .env.local pointing at the local database. Never overwrites an existing file. */
function writeEnv() {
  if (fs.existsSync(ENV_FILE)) {
    const has = fs.readFileSync(ENV_FILE, "utf8").includes(`DATABASE_URL=${LOCAL_URL}`);
    console.log(has ? "  ✓ .env.local already points at the local database" : "  ! .env.local exists and points elsewhere. Set DATABASE_URL to the URL below to use the local database.");
    return;
  }
  fs.writeFileSync(ENV_FILE, `# Local testing only. Created by npm run db -- start. Not committed.
APP_URL=http://localhost:3000
DATABASE_URL=${LOCAL_URL}
ADMIN_EMAILS=admin@seed.test
`);
  ok("wrote .env.local (admin login: admin@seed.test)");
}

function stop() {
  if (!fs.existsSync(path.join(DATA, "PG_VERSION")) || !isUp()) return console.log("  Postgres is not running");
  run("pg_ctl", ["-D", DATA, "-m", "fast", "-w", "stop"]);
  ok("stopped");
}

const cmd = process.argv[2] ?? "help";
switch (cmd) {
  case "start": start(); break;
  case "stop": stop(); break;
  case "status": console.log(isUp() ? `running on port ${PORT}` : "not running"); break;
  case "url": console.log(LOCAL_URL); break;
  case "seed": if (!isUp()) start(); seed(); break;
  case "reset":
    if (!isUp()) start();
    psql("postgres", `drop database if exists ${DB} with (force)`);
    psql("postgres", `create database ${DB}`);
    migrate(); seed();
    break;
  case "psql":
    spawnSync(bin("psql"), [LOCAL_URL], { stdio: "inherit" });
    break;
  default:
    console.log("Usage: npm run db -- <start|stop|status|reset|seed|psql|url>");
}
