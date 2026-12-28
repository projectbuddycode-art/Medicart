import { Button, Notice } from "@/components/ui";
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
    <div className="container-page py-16">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Received</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">We have your enquiry</h1>
      <div className="mt-6 max-w-xl space-y-4">
        <Notice tone="gold">
          Reference <strong className="text-forest">{ref || "issued"}</strong>. This
          is not a confirmed order or a medicine supply.
        </Notice>
        <Button href="/products">Continue browsing</Button>
      </div>
    </div>
  );
}
