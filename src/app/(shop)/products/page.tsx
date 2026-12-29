import { Suspense } from "react";
import Link from "next/link";
import { IconSearch } from "@/components/icons";
import { FilterDisclosure } from "@/components/storefront/filter-disclosure";
import { ProductCard } from "@/components/storefront/product-card";
import { Notice, PageHeader } from "@/components/ui";
import {
  CLASSIFICATIONS,
  classificationLabel,
  type Classification,
} from "@/lib/classifications";
import {
  PRODUCT_SORTS,
  getBrands,
  getCategories,
  getSettings,
  searchProducts,
  type ProductSort,
} from "@/lib/data";
import { cn, getParam } from "@/lib/utils";

export const metadata = {
  title: "The collection",
  description:
    "Browse the Medicart catalogue by range, brand and need. Prescription medicines are supplied only after pharmacist review.",
};

type Params = Promise<Record<string, string | string[] | undefined>>;

const SORT_LABELS: Record<ProductSort, string> = {
  relevance: "Most relevant",
  name: "Name, A to Z",
  "price-asc": "Price, low to high",
  "price-desc": "Price, high to low",
};

async function Catalogue({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams;
  const q = getParam(sp.q).slice(0, 80);
  const category = getParam(sp.category);
  const brand = getParam(sp.brand);
  const sku = getParam(sp.sku);
  const rawClass = getParam(sp.classification);
  const classification = CLASSIFICATIONS.includes(rawClass as Classification)
    ? (rawClass as Classification)
    : "";
  const rawSort = getParam(sp.sort);
  const sort = PRODUCT_SORTS.includes(rawSort as ProductSort)
    ? (rawSort as ProductSort)
    : "relevance";
  const flags = {
    under1000: getParam(sp.under1000) === "1",
    featured: getParam(sp.featured) === "1",
    isNew: getParam(sp.new) === "1",
  };

  const [products, categories, brands, settings] = await Promise.all([
    searchProducts({ q, category, brand, sku, classification, sort, ...flags }),
    getCategories(),
    getBrands(),
    getSettings(),
  ]);

  /** Link to this page with one filter changed and the rest kept. */
  const hrefWith = (changes: Record<string, string>) => {
    const next = new URLSearchParams();
    const current: Record<string, string> = {
      q,
      category,
      brand,
      classification,
      sort: sort === "relevance" ? "" : sort,
      ...changes,
    };
    for (const [key, value] of Object.entries(current)) if (value) next.set(key, value);
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  };

  const activeCategory = categories.find((item) => item.slug === category);
  const filtered = Boolean(
    q || category || brand || sku || classification || flags.under1000 || flags.featured || flags.isNew,
  );
  const hasRestricted = products.some(
    (product) => product.requiresPrescription || product.classification.startsWith("SCHEDULE_"),
  );

  return (
    <>
      <nav aria-label="Ranges" className="hide-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]">
        <ul className="flex gap-x-7 border-b border-ink/12 text-[0.8125rem] font-medium">
          {[{ slug: "", name: "All ranges" }, ...categories].map((item) => {
            const current = item.slug === category;
            return (
              <li key={item.slug || "all"} className="flex-none">
                <Link
                  href={hrefWith({ category: item.slug })}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "-mb-px block border-b py-3 transition-colors duration-500",
                    current
                      ? "border-emerald text-emerald"
                      : "border-transparent text-mute hover:text-ink",
                  )}
                >
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form
        action="/products"
        className="catalogue-form mt-4 grid grid-cols-2 items-end gap-x-4 gap-y-2.5 sm:mt-5 sm:gap-x-6 sm:gap-y-3 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]"
        role="search"
        aria-label="Filter the catalogue"
      >
        {category ? <input type="hidden" name="category" value={category} /> : null}
        <label className="relative col-span-2 block lg:col-span-1">
          <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
            Search
          </span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={80}
            placeholder="Product, brand, need or SKU"
            className="field-input mt-1 pr-9"
          />
          <IconSearch size={17} className="pointer-events-none absolute bottom-3.5 right-0 text-mute" />
        </label>
        <FilterDisclosure active={Boolean(brand || classification || sort !== "relevance")}>
          <label className="mt-3 block lg:mt-0">
            <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
              Brand
            </span>
            <select name="brand" defaultValue={brand} className="field-input mt-1">
              <option value="">All brands</option>
              {brands.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block lg:mt-0">
            <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
              Type
            </span>
            <select name="classification" defaultValue={classification} className="field-input mt-1">
              <option value="">All types</option>
              {CLASSIFICATIONS.map((item) => (
                <option key={item} value={item}>
                  {classificationLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-3 block lg:mt-0">
            <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
              Sort
            </span>
            <select name="sort" defaultValue={sort} className="field-input mt-1">
              {PRODUCT_SORTS.map((item) => (
                <option key={item} value={item}>
                  {SORT_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-emerald mt-3 lg:col-span-1 lg:mt-0">
            Apply
          </button>
        </FilterDisclosure>
      </form>

      <div className="catalogue-count mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-[0.8125rem] text-mute" role="status">
          <span className="font-semibold text-ink">{products.length}</span>{" "}
          {products.length === 1 ? "product" : "products"}
          {activeCategory ? ` in ${activeCategory.name}` : ""}
          {q ? ` for “${q}”` : ""}
        </p>
        {filtered ? (
          <Link href="/products" className="link-line text-[0.8125rem] font-semibold text-emerald">
            Clear filters
          </Link>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="mt-10 max-w-2xl">
          <Notice>
            Nothing matches that yet. Try a broader word, another range, or{" "}
            <Link href="/contact" className="font-semibold text-emerald underline underline-offset-4">
              ask the pharmacy
            </Link>
            .
          </Notice>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-7 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}

      {settings.demoMode ? (
        <p className="mt-10 max-w-3xl text-xs leading-5 text-mute">
          Demonstration catalogue: products, brands and prices are illustrative until the
          pharmacy connects its own inventory. Availability is always confirmed by the
          pharmacy on enquiry.
        </p>
      ) : null}
      {hasRestricted ? (
        <div className="mt-6 max-w-3xl">
          <Notice tone="rx">
            Some results are prescription medicines (Schedule H, H1 or X). They cannot be
            added to a basket and are supplied only against a valid prescription after
            review by a registered pharmacist.
          </Notice>
        </div>
      ) : null}
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading the catalogue">
      <div className="skeleton h-12" />
      <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/3]" />
            <div className="skeleton mt-5 h-3 w-1/3" />
            <div className="skeleton mt-3 h-6 w-4/5" />
            <div className="skeleton mt-3 h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: Params }) {
  return (
    <div className="catalogue-page container-wide pb-24 sm:pb-32">
      <PageHeader
        eyebrow="The collection"
        title="Everything for everyday wellbeing."
        lead="Browse by range, brand or need. Everyday items go to an enquiry; prescription medicines go to the pharmacist."
        compact
      />
      <div className="mt-2">
        <Suspense fallback={<CatalogueSkeleton />}>
          <Catalogue searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
