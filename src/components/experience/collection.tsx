import { getCategories } from "@/lib/data";
import { CollectionGallery, type CollectionItem } from "./collection-gallery";

/**
 * The home page presents a curated edit of the catalogue, in this order.
 * Names, descriptions and photographs come from the live category records,
 * so anything changed in the admin area is reflected here.
 */
const EDIT = [
  "personal-care",
  "vitamins-supplements",
  "diabetes-care",
  "first-aid",
  "ayurvedic-products",
  "baby-care",
  "medical-devices",
];

export async function Collection() {
  const categories = await getCategories();
  const bySlug = new Map(categories.map((category) => [category.slug, category]));

  const items: CollectionItem[] = EDIT.flatMap((slug) => {
    const category = bySlug.get(slug);
    return category
      ? [
          {
            href: `/products?category=${category.slug}`,
            name: category.name,
            description: category.description,
            image: category.image,
          },
        ]
      : [];
  });

  // The eighth niche is the everyday range as a whole, not a single category.
  items.push({
    href: "/products",
    name: "Healthcare Essentials",
    description: "The everyday range, in full.",
    image: "/images/niches/essentials.webp",
  });

  return <CollectionGallery items={items} />;
}

export function CollectionFallback() {
  return <div className="h-[100svh] bg-deep" aria-hidden />;
}
