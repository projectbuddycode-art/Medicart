import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";

function ensureDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = "file:./dev.db";
  }

  const url = process.env.DATABASE_URL;
  if (!process.env.VERCEL || !url.startsWith("file:")) return;

  // Vercel's runtime filesystem is read-only except /tmp. SQLite also needs a
  // writable journal, so copy the demonstration database there on cold start.
  const tmp = "/tmp/medicart.db";
  if (!fs.existsSync(tmp)) {
    const source = [
      path.join(process.cwd(), "prisma", "dev.db"),
      path.join(process.cwd(), "dev.db"),
    ].find((file) => fs.existsSync(file));
    if (source) fs.copyFileSync(source, tmp);
  }
  if (fs.existsSync(tmp)) {
    process.env.DATABASE_URL = `file:${tmp}`;
  }
}

ensureDatabaseUrl();

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
