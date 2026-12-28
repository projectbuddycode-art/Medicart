import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <h1 className="mb-6 font-serif text-4xl text-emerald">New product</h1>
      <ProductForm categories={categories} brands={brands} />
    </div>
  );
}
