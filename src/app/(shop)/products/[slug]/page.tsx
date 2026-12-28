import Image from "next/image";
import { notFound } from "next/navigation";

export const instant = false;
import { Badge, Button, Notice } from "@/components/ui";
import { AddToEnquiry } from "@/components/storefront/add-to-enquiry";
import { getProductBySlug } from "@/lib/data";
import {
  classificationLabel,
  isRestrictedSchedule,
} from "@/lib/classifications";
import { formatInrPaise } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const restricted =
    isRestrictedSchedule(product.classification) || product.requiresPrescription;
  const price = formatInrPaise(product.priceInPaise);
  const gallery = JSON.parse(product.gallery || "[]") as string[];

  return (
    <div className="container-wide py-10 sm:py-14">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem] bg-white">
          <Image
            src={gallery[0] || product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
            {product.category.name}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-emerald">{product.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={restricted ? "rx" : "emerald"}>
              {classificationLabel(product.classification)}
            </Badge>
            {product.isDemonstration ? <Badge tone="gold">Demonstration data</Badge> : null}
          </div>
          <p className="mt-4 text-sm text-mute">
            {product.manufacturer} · {product.packSize}
            {product.sku ? ` · SKU ${product.sku}` : ""}
            {product.brand.isDemo ? " · Demo brand" : ""}
          </p>
          <p className="mt-6 text-sm leading-7 text-ink/80">{product.description}</p>
          {product.warning ? (
            <div className="mt-6">
              <Notice tone="gold">{product.warning}</Notice>
            </div>
          ) : null}
          <div className="mt-8">
            {restricted || !price ? (
              <p className="text-lg text-emerald">Available only after pharmacist review</p>
            ) : (
              <p>
                <span className="text-2xl text-ink">{price}</span>
                <span className="ml-2 text-xs text-mute">Demonstration price</span>
              </p>
            )}
          </div>
          <div className="mt-8">
            {restricted ? (
              <Button href={`/prescription?product=${product.slug}`}>
                Upload prescription for review
              </Button>
            ) : (
              <AddToEnquiry productId={product.id} />
            )}
          </div>
          <p className="mt-6 text-xs leading-5 text-mute">
            Online dispensing is disabled. Adding an item creates a staff enquiry,
            not a paid order. Restricted schedules cannot use this basket.
          </p>
        </div>
      </div>
    </div>
  );
}
