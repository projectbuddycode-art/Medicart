"use client";

import Link from "next/link";
import { useActionState } from "react";
import { addToEnquiryAction, type BasketState } from "@/actions/basket";
import { Notice } from "@/components/ui";

async function wrapped(_state: BasketState, formData: FormData): Promise<BasketState> {
  return addToEnquiryAction(formData);
}

export function AddToEnquiry({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(wrapped, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <div className="flex flex-wrap items-end gap-4">
        <label className="block w-24">
          <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
            Quantity
          </span>
          <input
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            defaultValue={1}
            className="field-input mt-1"
          />
        </label>
        <button type="submit" disabled={pending} className="btn btn-emerald min-w-[13rem] flex-1 sm:flex-none">
          {pending ? "Adding…" : "Add to enquiry"}
        </button>
      </div>
      <div aria-live="polite">
        {state?.error ? <Notice tone="rx">{state.error}</Notice> : null}
        {state?.message ? (
          <Notice tone="gold">
            {state.message}{" "}
            <Link href="/enquiry" className="font-semibold text-emerald underline underline-offset-4">
              View basket
            </Link>
          </Notice>
        ) : null}
      </div>
    </form>
  );
}
