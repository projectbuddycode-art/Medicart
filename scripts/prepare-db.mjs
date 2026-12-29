/**
 * Makes `next build` succeed on a clean host such as Vercel, where `.env` and
 * `prisma/dev.db` are not in the repository.
 *
 * - Uses SQLite at prisma/dev.db when DATABASE_URL is unset.
 * - Creates the schema, then seeds only when pharmacy settings are missing.
 * - Never wipes an existing database.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

function loadEnvFile(file) {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:./dev.db";
  console.log("DATABASE_URL is unset; using SQLite file:./dev.db for this demonstration build.");
}

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env: process.env,
  });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(process.execPath, ["node_modules/prisma/build/index.js", "generate"]);
run(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"]);

const prisma = new PrismaClient();
try {
  const settings = await prisma.pharmacySettings.findUnique({ where: { id: "default" } });
  await prisma.$disconnect();
  if (!settings) {
    console.log("Database is empty; seeding the demonstration catalogue.");
    run(process.execPath, ["node_modules/tsx/dist/cli.mjs", "prisma/seed.ts"]);
  }
} catch (error) {
  await prisma.$disconnect();
  throw error;
}
