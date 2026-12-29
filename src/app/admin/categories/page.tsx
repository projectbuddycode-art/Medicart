import { prisma } from "@/lib/db";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { canManageCatalogue } from "@/lib/permissions";
import { Button, Field, Notice } from "@/components/ui";

async function createCategory(formData: FormData) {
  "use server";
  const user = await requireAdmin();
  if (!canManageCatalogue(user.role)) return;
  const name = String(formData.get("name") || "").trim();
  const slug = String(formData.get("slug") || "").trim();
  if (!name || !slug) return;
  const count = await prisma.category.count();
  await prisma.category.create({
    data: {
      name,
      slug,
      description: String(formData.get("description") || ""),
      image: String(formData.get("image") || "/images/niches/essentials.webp"),
      sortOrder: count + 1,
    },
  });
  updateTag("categories");
  revalidatePath("/admin/categories");
}

export default async function CategoriesAdminPage() {
  const user = await requireAdmin();
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Categories</h1>
      <ul className="mt-6 space-y-2 text-sm">
        {categories.map((category) => (
          <li key={category.id} className="rounded-xl bg-white px-4 py-3">
            {category.name} · {category.slug}
          </li>
        ))}
      </ul>
      {canManageCatalogue(user.role) ? (
        <form action={createCategory} className="mt-8 max-w-md space-y-5 rounded-2xl bg-white p-5">
          <Field label="Name" name="name" required />
          <Field label="Web address name" name="slug" placeholder="for example, eye-care" required />
          <Field label="Description" name="description" />
          <Field label="Image path" name="image" placeholder="/images/niches/essentials.webp" />
          <Button type="submit">Add category</Button>
        </form>
      ) : (
        <Notice>Staff and owner may add categories. Pharmacist review is not required here.</Notice>
      )}
    </div>
  );
}
