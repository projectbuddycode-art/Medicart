import { notFound } from "next/navigation";
import { getSitePage } from "@/lib/data";
import { Notice } from "@/components/ui";

export const instant = false;

const slugs = [
  "privacy",
  "terms",
  "refund",
  "shipping",
  "prescription-policy",
  "grievance",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const page = await getSitePage((await params).slug);
  return { title: page?.title ?? "Policy" };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!slugs.includes(slug as (typeof slugs)[number])) notFound();
  const page = await getSitePage(slug);
  if (!page) notFound();
  return (
    <div className="container-page py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Legal</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">{page.title}</h1>
      <div className="mt-6">
        <Notice>
          Draft policy for client review. Not a substitute for counsel. Do not
          publish as a final legal document until verified.
        </Notice>
      </div>
      <div className="mt-8 max-w-2xl space-y-4 text-sm leading-7 text-ink/80">
        {page.body.split("\n\n").map((para) => (
          <p key={para.slice(0, 24)}>{para}</p>
        ))}
      </div>
    </div>
  );
}
