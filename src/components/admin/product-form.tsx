"use client";

import { useActionState } from "react";
import type { Brand, Category, Product } from "@prisma/client";
import { saveProductAction } from "@/actions/admin";
import { CLASSIFICATIONS } from "@/lib/classifications";
import { Button, Field, Notice } from "@/components/ui";

export function ProductForm({
  product,
  categories,
  brands,
}: {
  product?: Product;
  categories: Category[];
  brands: Brand[];
}) {
  const [state, action, pending] = useActionState(
    saveProductAction,
    {},
  );
  return (
    <form action={action} className="max-w-2xl space-y-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <Field label="Name" name="name" required defaultValue={product?.name} />
      <Field label="Slug" name="slug" required defaultValue={product?.slug} />
      <Field label="SKU" name="sku" required defaultValue={product?.sku} />
      <Field label="Generic name" name="genericName" defaultValue={product?.genericName} />
      <Field
        label="Manufacturer"
        name="manufacturer"
        required
        defaultValue={product?.manufacturer}
      />
      <Field label="Pack size" name="packSize" required defaultValue={product?.packSize} />
      <label className="block text-sm">
        Description
        <textarea
          name="description"
          required
          defaultValue={product?.description}
          className="mt-1 w-full rounded-xl border px-3 py-2"
          rows={5}
        />
      </label>
      <label className="block text-sm">
        Warning
        <textarea
          name="warning"
          defaultValue={product?.warning}
          className="mt-1 w-full rounded-xl border px-3 py-2"
          rows={3}
        />
      </label>
      <Field label="Image path" name="image" required defaultValue={product?.image} />
      <label className="block text-sm">
        Category
        <select
          name="categoryId"
          defaultValue={product?.categoryId}
          className="mt-1 w-full rounded-xl border px-3 py-2"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Brand
        <select
          name="brandId"
          defaultValue={product?.brandId}
          className="mt-1 w-full rounded-xl border px-3 py-2"
        >
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Classification
        <select
          name="classification"
          defaultValue={product?.classification ?? "WELLNESS"}
          className="mt-1 w-full rounded-xl border px-3 py-2"
        >
          {CLASSIFICATIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Price in paise (empty = on review)"
        name="priceInPaise"
        defaultValue={product?.priceInPaise?.toString() ?? ""}
      />
      <Field
        label="MRP in paise"
        name="mrpInPaise"
        defaultValue={product?.mrpInPaise?.toString() ?? ""}
      />
      <Field
        label="Inventory status"
        name="inventoryStatus"
        defaultValue={product?.inventoryStatus ?? "ENQUIRY"}
      />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isNew" defaultChecked={product?.isNew} /> New
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured} /> Featured
      </label>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save product"}
      </Button>
    </form>
  );
}
