import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import type { Classification } from "./classifications";

export async function getSettings() {
  "use cache";
  cacheLife("minutes");
  cacheTag("settings");
  const settings = await prisma.pharmacySettings.findUnique({
    where: { id: "default" },
  });
  if (!settings) {
    throw new Error("Pharmacy settings are not seeded.");
  }
  return settings;
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getBrands() {
  "use cache";
  cacheLife("hours");
  cacheTag("brands");
  return prisma.brand.findMany({ orderBy: { name: "asc" } });
}

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findMany({
    where: { isFeatured: true },
    include: { category: true, brand: true },
    orderBy: { name: "asc" },
    take: 8,
  });
}

export async function getCategoryBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  return prisma.category.findUnique({ where: { slug } });
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return prisma.product.findUnique({
    where: { slug },
    include: { category: true, brand: true },
  });
}

export async function searchProducts(input: {
  q?: string;
  category?: string;
  brand?: string;
  sku?: string;
  classification?: Classification | "";
  under1000?: boolean;
  featured?: boolean;
  isNew?: boolean;
}) {
  const where: Record<string, unknown> = {};

  if (input.category) {
    where.category = { slug: input.category };
  }
  if (input.brand) {
    where.brand = { slug: input.brand };
  }
  if (input.sku) {
    where.sku = { contains: input.sku };
  }
  if (input.classification) {
    where.classification = input.classification;
  }
  if (input.under1000) {
    where.priceInPaise = { lte: 100000, not: null };
  }
  if (input.featured) where.isFeatured = true;
  if (input.isNew) where.isNew = true;

  if (input.q) {
    const q = input.q.trim();
    where.OR = [
      { name: { contains: q } },
      { sku: { contains: q } },
      { genericName: { contains: q } },
      { manufacturer: { contains: q } },
      { brand: { name: { contains: q } } },
    ];
  }

  return prisma.product.findMany({
    where,
    include: { category: true, brand: true },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
  });
}

export async function getSitePage(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("pages");
  return prisma.sitePage.findUnique({ where: { slug } });
}
