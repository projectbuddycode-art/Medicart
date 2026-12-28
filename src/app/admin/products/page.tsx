import Link from "next/link";
import { prisma } from "@/lib/db";
import { Badge, Button } from "@/components/ui";
import { formatInrPaise } from "@/lib/utils";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { name: "asc" },
  });
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-serif text-4xl text-emerald">Products</h1>
        <Button href="/admin/products/new">New product</Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink/8 text-mute">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Class</th>
              <th className="px-4 py-3 font-medium">Price</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-ink/5">
                <td className="px-4 py-3">
                  <Link className="text-teal" href={`/admin/products/${product.id}`}>
                    {product.name}
                  </Link>
                  <div className="text-xs text-mute">{product.category.name}</div>
                </td>
                <td className="px-4 py-3">{product.sku}</td>
                <td className="px-4 py-3">
                  <Badge tone={product.requiresPrescription ? "rx" : "emerald"}>
                    {product.classification}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  {formatInrPaise(product.priceInPaise) ?? "On review"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
