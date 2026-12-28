import { prisma } from "@/lib/db";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { canManageCatalogue } from "@/lib/permissions";
import { Button, Notice } from "@/components/ui";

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
      image: String(formData.get("image") || "/images/categories/devices.jpg"),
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
        <form action={createCategory} className="mt-8 max-w-md space-y-3 rounded-2xl bg-white p-5">
          <input name="name" placeholder="Name" className="w-full rounded-xl border px-3 py-2" required />
          <input name="slug" placeholder="slug" className="w-full rounded-xl border px-3 py-2" required />
          <input name="description" placeholder="Description" className="w-full rounded-xl border px-3 py-2" />
          <input name="image" placeholder="Image path" className="w-full rounded-xl border px-3 py-2" />
          <Button type="submit">Add category</Button>
        </form>
      ) : (
        <Notice>Staff and owner may add categories. Pharmacist review is not required here.</Notice>
      )}
    </div>
  );
}
