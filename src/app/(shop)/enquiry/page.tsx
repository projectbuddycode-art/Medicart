import Image from "next/image";
import Link from "next/link";
import { removeFromEnquiryAction, updateEnquiryQtyAction } from "@/actions/basket";
import { IconArrow } from "@/components/icons";
import { EnquiryForm } from "@/components/storefront/forms";
import { PageHeader } from "@/components/ui";
import { getBasketItems } from "@/lib/basket";
import { prisma } from "@/lib/db";
import { formatInrPaise } from "@/lib/utils";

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
    <div className="container-wide pb-24 sm:pb-32">
      <PageHeader
        eyebrow="Enquiry basket"
        title="Ask the pharmacy."
        lead="This is not a checkout. Send the pharmacy a list and they will confirm availability and price. Prescription medicines cannot be added here."
      />

      {rows.length === 0 ? (
        <div className="mt-12 grid items-center gap-x-16 gap-y-12 md:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)]">
        <div className="max-w-xl">
          <p className="display-sm font-serif text-forest">Your basket is empty.</p>
          <p className="mt-3 text-sm leading-7 text-mute">
            Browse the collection and add everyday items, or submit a prescription for
            medicines that need one.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href="/products" className="btn btn-emerald">
              Browse the collection
              <IconArrow size={16} className="btn-arrow" />
            </Link>
            <Link
              href="/prescription"
              className="link-line text-[0.8125rem] font-semibold tracking-wide text-emerald"
            >
              Submit a prescription
            </Link>
          </div>
        </div>
          <div className="arch relative aspect-[4/5] max-md:max-w-xs" data-reveal="clip">
            <Image
              src="/images/niches/essentials.webp"
              alt="A paper pharmacy bag beside plain everyday care products on a lit marble shelf."
              fill
              sizes="(min-width: 768px) 34vw, 80vw"
              className="object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="mt-12 grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
          <section aria-labelledby="basket-heading">
            <h2 id="basket-heading" className="eyebrow text-brass-ink">
              {rows.length} {rows.length === 1 ? "item" : "items"}
            </h2>
            <ul className="mt-6 border-t border-ink/12">
              {rows.map((row) => (
                <li key={row.productId} className="flex gap-5 border-b border-ink/12 py-5">
                  <div className="relative h-20 w-[6.5rem] flex-none bg-ivory-2">
                    <Image src={row.product.image} alt="" fill sizes="104px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-[1.25rem] leading-tight text-forest">
                      <Link href={`/products/${row.product.slug}`}>{row.product.name}</Link>
                    </h3>
                    <p className="mt-1.5 text-[0.8125rem] leading-5 text-mute">
                      {row.product.packSize} · SKU {row.product.sku}
                    </p>
                    {row.product.priceInPaise ? (
                      <p className="mt-1 text-[0.8125rem] leading-5 text-mute">
                        {formatInrPaise(row.product.priceInPaise)} each
                        {row.product.isDemonstration ? " · demonstration price" : ""}
                      </p>
                    ) : null}
                    <form
                      key={row.quantity}
                      action={updateEnquiryQtyAction}
                      className="mt-3 flex items-end gap-4"
                    >
                      <input type="hidden" name="productId" value={row.productId} />
                      <label className="flex items-baseline gap-3 text-[0.8125rem] text-mute">
                        Quantity
                        <input
                          name="quantity"
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={99}
                          defaultValue={row.quantity}
                          aria-label={`Quantity of ${row.product.name}`}
                          className="field-input w-14 text-center"
                        />
                      </label>
                      <button
                        type="submit"
                        aria-label={`Update quantity of ${row.product.name}`}
                        className="py-2 text-xs font-semibold text-emerald underline underline-offset-4"
                      >
                        Update
                      </button>
                    </form>
                  </div>
                  <form action={removeFromEnquiryAction} className="flex-none">
                    <input type="hidden" name="productId" value={row.productId} />
                    <button
                      type="submit"
                      className="py-1 text-xs font-semibold text-mute underline underline-offset-4 transition-colors hover:text-rx"
                      aria-label={`Remove ${row.product.name}`}
                    >
                      Remove
                    </button>
                  </form>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-5 text-mute">
              No total is shown because nothing is being sold here: the pharmacy confirms
              price and availability when it replies.
            </p>
          </section>

          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="eyebrow mb-8 text-brass-ink">
              Your details
            </h2>
            <EnquiryForm />
          </section>
        </div>
      )}
    </div>
  );
}
