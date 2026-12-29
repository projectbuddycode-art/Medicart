import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrow } from "@/components/icons";
import { AddToEnquiry } from "@/components/storefront/add-to-enquiry";
import { priceFacts } from "@/components/storefront/product-card";
import { Badge, Notice } from "@/components/ui";
import { classificationLabel, isRestrictedSchedule } from "@/lib/classifications";
import { getProductBySlug } from "@/lib/data";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

function parseGallery(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const restricted =
    isRestrictedSchedule(product.classification) || product.requiresPrescription;
  const { price, mrp, hasSaving, saving } = priceFacts(product);
  const gallery = parseGallery(product.gallery);

  const facts = [
    { label: "Manufacturer", value: product.manufacturer },
    { label: "Brand", value: `${product.brand.name}${product.brand.isDemo ? " (demonstration brand)" : ""}` },
    { label: "Pack size", value: product.packSize },
    ...(product.genericName ? [{ label: "Composition", value: product.genericName }] : []),
    { label: "SKU", value: product.sku },
    { label: "Classification", value: classificationLabel(product.classification) },
  ];

  return (
    <div className="container-wide pb-24 pt-8 sm:pb-32 sm:pt-12">
      <nav aria-label="Breadcrumb" className="text-xs text-mute">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/products" className="hover:text-emerald">
              The collection
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-emerald">
              {product.category.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start">
          <div className="relative aspect-[4/3] overflow-hidden bg-ivory-2" data-reveal="clip">
            <Image
              src={gallery[0] || product.image}
              alt={product.name}
              fill
              preload
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover"
            />
          </div>
          {gallery.length > 1 ? (
            <ul className="mt-3 grid grid-cols-4 gap-3">
              {gallery.slice(1, 5).map((src) => (
                <li key={src} className="relative aspect-[4/3] bg-ivory-2">
                  <Image src={src} alt="" fill sizes="14vw" className="object-cover" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <p className="eyebrow text-brass-ink">{product.category.name}</p>
          <h1 className="display-md mt-4 text-forest">{product.name}</h1>
          <div className="mt-5 flex flex-wrap gap-1.5">
            <Badge tone={restricted ? "rx" : "emerald"}>
              {classificationLabel(product.classification)}
            </Badge>
            {product.isDemonstration ? <Badge tone="ivory">Demonstration data</Badge> : null}
          </div>

          <p className="lead mt-7 text-ink/80">{product.description}</p>

          <div className="mt-9 border-y border-ink/12 py-7">
            {restricted ? (
              <>
                <p className="font-serif text-[1.6rem] leading-tight text-rx">
                  Prescription required
                </p>
                <p className="mt-2 max-w-md text-sm leading-6 text-mute">
                  This medicine is not sold through the website. It is supplied only
                  against a valid prescription, after review by a registered pharmacist.
                </p>
                <Link href={`/prescription?product=${product.slug}`} className="btn btn-emerald mt-6">
                  Submit a prescription for review
                  <IconArrow size={16} className="btn-arrow" />
                </Link>
              </>
            ) : (
              <>
                {price ? (
                  <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    {!hasSaving && mrp ? (
                      <span className="text-xs uppercase tracking-[0.14em] text-mute">MRP</span>
                    ) : null}
                    <span className="font-serif text-[2.4rem] leading-none text-ink">{price}</span>
                    {hasSaving ? (
                      <>
                        <span className="text-sm text-mute">
                          MRP <s>{mrp}</s>
                        </span>
                        <span className="text-sm font-semibold text-emerald">{saving}% off</span>
                      </>
                    ) : null}
                  </p>
                ) : (
                  <p className="font-serif text-[1.6rem] leading-tight text-forest">Price on enquiry</p>
                )}
                <p className="mt-2 text-xs leading-5 text-mute">
                  {product.isDemonstration ? "Demonstration price. " : ""}
                  Availability is confirmed by the pharmacy when you enquire.
                </p>
                <div className="mt-6">
                  <AddToEnquiry productId={product.id} />
                </div>
              </>
            )}
          </div>

          {product.usageNote ? (
            <section className="mt-8">
              <h2 className="eyebrow text-mute">How to use</h2>
              <p className="mt-3 text-sm leading-7 text-ink/80">{product.usageNote}</p>
            </section>
          ) : null}
          {product.warning ? (
            <div className="mt-8">
              <Notice tone="gold">{product.warning}</Notice>
            </div>
          ) : null}

          <dl className="mt-10 border-t border-ink/12 text-sm">
            {facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-ink/12 py-3.5">
                <dt className="text-mute">{fact.label}</dt>
                <dd className="text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-8 text-xs leading-5 text-mute">
            Online dispensing is disabled. Adding an item creates an enquiry for the
            pharmacy&rsquo;s staff, not a paid order. Information on this page is not
            medical advice; ask a pharmacist or your doctor if you are unsure.
          </p>
        </div>
      </div>
    </div>
  );
}
