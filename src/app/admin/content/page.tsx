import { prisma } from "@/lib/db";
import { savePageAction } from "@/actions/admin";
import { Button } from "@/components/ui";

export default async function ContentPage() {
  const pages = await prisma.sitePage.findMany({ orderBy: { slug: "asc" } });
  return (
    <div>
      <h1 className="font-serif text-4xl text-emerald">Website content</h1>
      <div className="mt-8 space-y-8">
        {pages.map((page) => (
          <form
            key={page.id}
            action={savePageAction}
            className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5"
          >
            <input type="hidden" name="slug" value={page.slug} />
            <label className="block text-sm">
              Title
              <input
                name="title"
                defaultValue={page.title}
                className="mt-1 w-full rounded-xl border px-3 py-2"
              />
            </label>
            <label className="block text-sm">
              Body
              <textarea
                name="body"
                defaultValue={page.body}
                rows={8}
                className="mt-1 w-full rounded-xl border px-3 py-2"
              />
            </label>
            <Button type="submit">Save {page.slug}</Button>
          </form>
        ))}
      </div>
    </div>
  );
}
