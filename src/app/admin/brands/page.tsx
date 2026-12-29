import { prisma } from "@/lib/db";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { canManageCatalogue } from "@/lib/permissions";
import { Button, Field, Notice } from "@/components/ui";

async function createBrand(formData: FormData) {
  "use server";
  const user = await requireAdmin();
  if (!canManageCatalogue(user.role)) return;
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  if (!name || !slug) return;
  await prisma.brand.create({ data: { name, slug, isDemo: true } });
  updateTag("brands");
  revalidatePath("/admin/brands");
}

export default async function BrandsAdminPage() {
  const user = await requireAdmin();
  const brands = await prisma.brand.findMany({ orderBy: { name: "asc" } });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Brands</h1>
      <ul className="mt-6 space-y-2 text-sm">
        {brands.map((brand) => (
          <li key={brand.id} className="rounded-xl bg-white px-4 py-3">
            {brand.name} · {brand.slug}
          </li>
        ))}
      </ul>
      {canManageCatalogue(user.role) ? (
        <form action={createBrand} className="mt-8 max-w-md space-y-5 rounded-2xl bg-white p-5">
          <Field label="Brand name" name="name" required />
          <Field label="Web address name" name="slug" placeholder="for example, careline" required />
          <Button type="submit">Add brand</Button>
        </form>
      ) : (
        <div className="mt-8 max-w-md">
          <Notice>Your role can view brands but not add them.</Notice>
        </div>
      )}
    </div>
  );
}
