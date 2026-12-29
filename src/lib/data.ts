import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";
import { isRestrictedSchedule, type Classification } from "./classifications";
import { rankProducts } from "./search";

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

export const PRODUCT_SORTS = ["relevance", "name", "price-asc", "price-desc"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

/**
 * Compact list used for live search suggestions. Cached with the catalogue,
 * so typing in the search box does not hit the database on every keystroke.
 */
export async function getSearchIndex() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const products = await prisma.product.findMany({
    include: { category: true, brand: true },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
  });
  return products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    sku: product.sku,
    genericName: product.genericName,
    manufacturer: product.manufacturer,
    brand: product.brand.name,
    category: product.category.name,
    categorySlug: product.category.slug,
    packSize: product.packSize,
    image: product.image,
    restricted: product.requiresPrescription || isRestrictedSchedule(product.classification),
  }));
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
  sort?: ProductSort;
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

  // Structured filters run in the database. The free-text query is then
  // ranked in memory (see lib/search.ts) so that word order, everyday
  // synonyms and single typing mistakes are all handled the same way here
  // and in the live suggestions.
  const filtered = await prisma.product.findMany({
    where,
    include: { category: true, brand: true },
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
  });

  const query = input.q?.trim() ?? "";
  const matched = query
    ? rankProducts(
        query,
        filtered.map((product) => ({
          id: product.id,
          name: product.name,
          sku: product.sku,
          genericName: product.genericName,
          manufacturer: product.manufacturer,
          brand: product.brand.name,
          category: product.category.name,
          product,
        })),
      ).map((entry) => entry.product)
    : filtered;

  const sort = input.sort ?? "relevance";
  if (sort === "name") {
    return [...matched].sort((a, b) => a.name.localeCompare(b.name));
  }
  if (sort === "price-asc" || sort === "price-desc") {
    const direction = sort === "price-asc" ? 1 : -1;
    // Items without a published price always sort last.
    return [...matched].sort((a, b) => {
      if (a.priceInPaise === null && b.priceInPaise === null) return 0;
      if (a.priceInPaise === null) return 1;
      if (b.priceInPaise === null) return -1;
      return (a.priceInPaise - b.priceInPaise) * direction;
    });
  }
  return matched;
}

export async function getSitePage(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("pages");
  return prisma.sitePage.findUnique({ where: { slug } });
}
