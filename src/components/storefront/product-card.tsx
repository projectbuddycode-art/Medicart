import Image from "next/image";
import Link from "next/link";
import type { Brand, Category, Product } from "@prisma/client";
import { Badge } from "@/components/ui";
import { classificationShort, isRestrictedSchedule } from "@/lib/classifications";
import { formatInrPaise } from "@/lib/utils";

type Item = Product & { category: Category; brand: Brand };

/**
 * Price block shared by the card and the product page.
 *
 * A saving is shown only when the record carries an MRP that is genuinely
 * higher than the selling price; it is computed, never typed in. Restricted
 * medicines show no price at all.
 */
export function priceFacts(product: Pick<Product, "priceInPaise" | "mrpInPaise">) {
  const price = formatInrPaise(product.priceInPaise);
  const hasSaving =
    product.priceInPaise != null &&
    product.mrpInPaise != null &&
    product.mrpInPaise > product.priceInPaise;
  return {
    price,
    mrp: formatInrPaise(product.mrpInPaise),
    hasSaving,
    saving: hasSaving
      ? Math.round(
          ((product.mrpInPaise! - product.priceInPaise!) / product.mrpInPaise!) * 100,
        )
      : 0,
  };
}

export function ProductCard({ product, index = 0 }: { product: Item; index?: number }) {
  const restricted =
    isRestrictedSchedule(product.classification) || product.requiresPrescription;
  const { price, mrp, hasSaving, saving } = priceFacts(product);
  const href = `/products/${product.slug}`;

  return (
    <article
      className="group relative flex h-full flex-col"
      data-reveal="up"
      style={{ "--i": index % 4 } as React.CSSProperties}
    >
      <div className="img-zoom relative aspect-[4/3] bg-ivory-2">
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 46vw"
          className="object-cover"
        />
        <div className="product-badges absolute left-0 top-0 flex flex-nowrap">
          <Badge tone={restricted ? "rx" : "emerald"}>
            {classificationShort(product.classification)}
          </Badge>
          {product.isDemonstration ? <Badge tone="ivory">Demo data</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col border-b border-ink/12 pb-5 pt-5 transition-colors duration-700 group-hover:border-brass">
        <p className="eyebrow text-mute">{product.category.name}</p>
        <h3 className="mt-2.5 font-serif text-[1.12rem] font-medium leading-[1.2] text-forest sm:text-[1.35rem]">
          {/* The whole card is the link target; the heading carries its name. */}
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-[0.8125rem] leading-5 text-mute">
          {product.manufacturer} · {product.packSize}
        </p>

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          {restricted ? (
            <p className="text-[0.8125rem] leading-5 text-rx">
              Prescription required.
              <span className="block text-mute">Supplied only after pharmacist review.</span>
            </p>
          ) : price ? (
            <p className="text-[0.8125rem] leading-5 text-mute">
              {!hasSaving && mrp ? <span className="mr-2 text-[0.6875rem] uppercase tracking-[0.14em]">MRP</span> : null}
              <span className="font-serif text-[1.35rem] leading-none text-ink">{price}</span>
              {hasSaving ? (
                <>
                  <span className="ml-2">
                    MRP <s>{mrp}</s>
                  </span>
                  <span className="ml-2 font-semibold text-emerald">{saving}% off</span>
                </>
              ) : null}
              <span className="mt-1 hidden pt-1 text-[0.6875rem] sm:block">
                {product.isDemonstration ? "Demonstration price · " : ""}Availability confirmed on
                enquiry
              </span>
            </p>
          ) : (
            <p className="text-[0.8125rem] leading-5 text-mute">Price on enquiry</p>
          )}
          <span
            aria-hidden="true"
            className="eyebrow flex-none pb-0.5 text-emerald transition-transform duration-700 ease-luxe group-hover:translate-x-1"
          >
            View
          </span>
        </div>
      </div>
    </article>
  );
}
