import { Suspense } from "react";
import { ProductCard } from "@/components/storefront/product-card";
import { getBrands, getCategories, searchProducts } from "@/lib/data";
import { getParam } from "@/lib/utils";
import type { Classification } from "@/lib/classifications";
import { CLASSIFICATIONS } from "@/lib/classifications";
import { Notice } from "@/components/ui";

export const metadata = {
  title: "Catalogue",
  description:
    "Browse demonstration healthcare products by category, brand and SKU. Prescription medicines remain enquiry-only.",
};

async function Results({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = getParam(sp.q);
  const category = getParam(sp.category);
  const brand = getParam(sp.brand);
  const sku = getParam(sp.sku);
  const classification = getParam(sp.classification) as Classification | "";
  const products = await searchProducts({
    q,
    category,
    brand,
    sku,
    classification: CLASSIFICATIONS.includes(classification as Classification)
      ? (classification as Classification)
      : "",
    under1000: getParam(sp.under1000) === "1",
    featured: getParam(sp.featured) === "1",
    isNew: getParam(sp.new) === "1",
  });
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);

  return (
    <>
      <form className="mb-8 grid gap-3 rounded-2xl border border-ink/8 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input
          name="q"
          defaultValue={q}
          placeholder="Name, brand or SKU"
          className="h-11 rounded-full border border-ink/10 px-4 text-sm lg:col-span-2"
        />
        <select name="category" defaultValue={category} className="h-11 rounded-full border border-ink/10 px-3 text-sm">
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select name="brand" defaultValue={brand} className="h-11 rounded-full border border-ink/10 px-3 text-sm">
          <option value="">All brands</option>
          {brands.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          name="classification"
          defaultValue={classification}
          className="h-11 rounded-full border border-ink/10 px-3 text-sm"
        >
          <option value="">All classes</option>
          {CLASSIFICATIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <button className="h-11 rounded-full bg-teal text-sm text-white" type="submit">
          Filter
        </button>
      </form>
      {products.length === 0 ? (
        <Notice>No matching products. Try a broader search or another category.</Notice>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="container-wide py-10 sm:py-14">
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold">Catalogue</p>
      <h1 className="mt-2 font-serif text-4xl text-emerald">Products</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-mute">
        Search by name, brand or SKU. Prices shown on wellness and device items
        are labelled demonstration data. Restricted medicines never enter checkout.
      </p>
      <Suspense
        fallback={
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton h-80 rounded-2xl" />
            ))}
          </div>
        }
      >
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
