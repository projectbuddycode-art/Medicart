import { Suspense } from "react";
import {
  CategoryGrid,
  FeaturedProducts,
  Hero,
  PrescriptionBand,
  SearchPanel,
  Services,
  Trust,
} from "@/components/storefront/home-sections";
import { getBrands, getCategories } from "@/lib/data";

async function DiscoveryPanel() {
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);
  return (
    <SearchPanel
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      brands={brands.map((b) => ({ slug: b.slug, name: b.name }))}
    />
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense
        fallback={
          <div className="container-wide -mt-5 h-16 rounded-2xl bg-white shadow-sm" />
        }
      >
        <DiscoveryPanel />
      </Suspense>
      <Suspense fallback={<div className="container-wide h-64" />}>
        <CategoryGrid />
      </Suspense>
      <Suspense fallback={<div className="h-96 bg-white" />}>
        <FeaturedProducts />
      </Suspense>
      <Services />
      <Trust />
      <PrescriptionBand />
    </>
  );
}
