import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const products = await prisma.product.findMany({ select: { slug: true } });
  const staticRoutes = [
    "",
    "/products",
    "/prescription",
    "/enquiry",
    "/about",
    "/contact",
    "/services",
    "/legal/privacy",
    "/legal/terms",
    "/legal/refund",
    "/legal/shipping",
    "/legal/prescription-policy",
    "/legal/grievance",
  ];
  return [
    ...staticRoutes.map((path) => ({
      url: `${site}${path}`,
      lastModified: "2026-12-29",
    })),
    ...products.map((product) => ({
      url: `${site}/products/${product.slug}`,
      lastModified: "2026-12-29",
    })),
  ];
}
