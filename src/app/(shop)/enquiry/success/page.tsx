import Link from "next/link";
import { Notice, PageHeader } from "@/components/ui";
import { getParam } from "@/lib/utils";

export const instant = false;
export const metadata = { title: "Enquiry received" };

export default async function EnquirySuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const ref = getParam((await searchParams).ref);
  return (
    <div className="container-page pb-24 sm:pb-32">
      <PageHeader eyebrow="Received" title="We have your enquiry." />
      <div className="mt-10 max-w-xl space-y-6">
        <Notice tone="gold">
          Reference <strong className="font-semibold text-forest">{ref || "issued"}</strong>. This is
          not a confirmed order or a medicine supply.
        </Notice>
        <p className="text-sm leading-7 text-mute">
          The pharmacy will confirm availability and price using the contact details you
          provided.
        </p>
        <Link href="/products" className="btn btn-emerald">
          Continue browsing
        </Link>
      </div>
    </div>
  );
}
