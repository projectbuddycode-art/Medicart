import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice, PageHeader } from "@/components/ui";
import { getSitePage } from "@/lib/data";
import { cn } from "@/lib/utils";

export const instant = false;

const PAGES = [
  { slug: "privacy", label: "Privacy" },
  { slug: "terms", label: "Terms" },
  { slug: "prescription-policy", label: "Prescriptions" },
  { slug: "refund", label: "Refunds" },
  { slug: "shipping", label: "Delivery" },
  { slug: "grievance", label: "Grievances" },
] as const;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const page = await getSitePage((await params).slug);
  return { title: page?.title ?? "Policy" };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!PAGES.some((page) => page.slug === slug)) notFound();
  const page = await getSitePage(slug);
  if (!page) notFound();

  return (
    <div className="container-page pb-24 sm:pb-32">
      <PageHeader eyebrow="Policies" title={page.title} />
      <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Policies" className="hide-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">
          <ul className="flex gap-x-6 text-[0.8125rem] lg:flex-col lg:gap-y-3">
            {PAGES.map((item) => (
              <li key={item.slug} className="flex-none">
                <Link
                  href={`/legal/${item.slug}`}
                  aria-current={item.slug === slug ? "page" : undefined}
                  className={cn(
                    "transition-colors duration-500",
                    item.slug === slug ? "font-semibold text-emerald" : "text-mute hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-2xl">
          <Notice>
            Draft policy for the pharmacy&rsquo;s review. Not a substitute for legal advice,
            and not final until verified.
          </Notice>
          <div className="mt-8 space-y-5 text-[0.9375rem] leading-8 text-ink/80">
            {page.body.split("\n\n").map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
