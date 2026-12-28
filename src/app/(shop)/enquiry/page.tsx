import Image from "next/image";
import { prisma } from "@/lib/db";
import { getBasketItems } from "@/lib/basket";
import { EnquiryForm } from "@/components/storefront/forms";
import { Button, Notice } from "@/components/ui";
import { formatInrPaise } from "@/lib/utils";
import { removeFromEnquiryAction } from "@/actions/basket";

export const metadata = {
  title: "Enquiry basket",
  description: "Review wellness and healthcare items before sending an enquiry to the pharmacy.",
};

export const instant = false;

export default async function EnquiryPage() {
  const items = await getBasketItems();
  const products = items.length
    ? await prisma.product.findMany({
        where: { id: { in: items.map((item) => item.productId) } },
      })
    : [];
  const rows = items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });

  return (
    <div className="container-wide py-10 sm:py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Enquiry-first</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">Your enquiry basket</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-mute">
        This is not a checkout. Online dispensing is disabled until the client&apos;s
        licensing conditions are reviewed. Restricted medicines cannot be added here.
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {rows.length === 0 ? (
            <Notice>
              Your basket is empty. Browse the catalogue and add wellness or device
              items, or upload a prescription for medicines.
            </Notice>
          ) : (
            rows.map((row) => (
              <article
                key={row.productId}
                className="flex gap-4 rounded-2xl border border-ink/8 bg-white p-4"
              >
                <div className="relative h-20 w-24 overflow-hidden rounded-xl bg-ivory">
                  <Image src={row.product.image} alt="" fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h2 className="font-medium">{row.product.name}</h2>
                  <p className="text-xs text-mute">
                    Qty {row.quantity} · {row.product.sku}
                    {row.product.priceInPaise
                      ? ` · ${formatInrPaise(row.product.priceInPaise)} demo`
                      : ""}
                  </p>
                  <form action={removeFromEnquiryAction} className="mt-2">
                    <input type="hidden" name="productId" value={row.productId} />
                    <button className="text-xs text-teal underline" type="submit">
                      Remove
                    </button>
                  </form>
                </div>
              </article>
            ))
          )}
        </div>
        <div className="rounded-[1.4rem] border border-ink/8 bg-white p-6">
          {rows.length ? (
            <EnquiryForm />
          ) : (
            <div className="space-y-3">
              <Button href="/products">Browse products</Button>
              <Button href="/prescription" variant="ghost">
                Upload a prescription
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
