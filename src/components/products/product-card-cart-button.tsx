"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/lib/store/hooks";
import { fetchCart } from "@/lib/store/features/cart/cart-slice";
import { Plus } from "lucide-react";

export function ProductCardCartButton({ productId }: { productId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();

  async function addToCart() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/commerce/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) {
        const errorMessage = typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string"
          ? payload.message
          : "Could not add this product to your cart.";
        throw new Error(errorMessage);
      }
      await dispatch(fetchCart()).unwrap();
      setMessage("Added to cart");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this product to your cart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => void addToCart()}
        disabled={busy}
        aria-label="Add to cart"
        title="Add to cart"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-[#079447] text-white transition hover:bg-[#067d3d] disabled:cursor-wait disabled:opacity-60"
      >
        <Plus className="size-4" strokeWidth={2.5} />
      </button>
      {message && <span role="status" className="sr-only">{message}</span>}
    </span>
  );
}
