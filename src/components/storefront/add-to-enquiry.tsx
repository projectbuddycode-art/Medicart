"use client";

import { useActionState } from "react";
import { addToEnquiryAction, type BasketState } from "@/actions/basket";
import { Button, Notice } from "@/components/ui";

async function wrapped(_state: BasketState, formData: FormData): Promise<BasketState> {
  return addToEnquiryAction(formData);
}

export function AddToEnquiry({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(wrapped, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <label className="block text-sm">
        Quantity
        <input
          name="quantity"
          type="number"
          min={1}
          defaultValue={1}
          className="mt-1 w-24 rounded-full border border-ink/10 px-3 py-2"
        />
      </label>
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add to enquiry"}
      </Button>
      {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
      {state?.message ? <Notice tone="gold">{state.message}</Notice> : null}
    </form>
  );
}
