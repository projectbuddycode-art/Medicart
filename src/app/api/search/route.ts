import { NextResponse, type NextRequest } from "next/server";
import { getCategories, getSearchIndex } from "@/lib/data";
import { rankProducts, tokenise } from "@/lib/search";

const MAX_QUERY = 80;
const MAX_PRODUCTS = 6;

/**
 * Live suggestions for the search box.
 *
 * Returns public catalogue fields only: no prices (those are shown, with
 * their demonstration label, on the product itself) and no stock claims.
 */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, MAX_QUERY).trim();
  if (tokenise(query).length === 0) {
    return NextResponse.json({ query: "", products: [], categories: [], total: 0 });
  }

  const [index, categories] = await Promise.all([getSearchIndex(), getCategories()]);
  const ranked = rankProducts(query, index);

  const wanted = tokenise(query);
  const matchingCategories = categories
    .filter((category) => {
      const words = tokenise(category.name);
      return wanted.every((token) => words.some((word) => word.startsWith(token)));
    })
    .slice(0, 3)
    .map((category) => ({ slug: category.slug, name: category.name }));

  return NextResponse.json({
    query,
    total: ranked.length,
    categories: matchingCategories,
    products: ranked.slice(0, MAX_PRODUCTS).map((product) => ({
      slug: product.slug,
      name: product.name,
      category: product.category,
      packSize: product.packSize,
      image: product.image,
      restricted: product.restricted,
    })),
  });
}
