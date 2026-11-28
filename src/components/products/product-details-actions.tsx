"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch } from "@/lib/store/hooks";
import { fetchCart } from "@/lib/store/features/cart/cart-slice";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { WishlistButton } from "@/components/commerce/wishlist-button";

type Props = { productId: string; unitPrice: number; stock: number };

export function ProductDetailsActions({ productId, unitPrice, stock }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const total = unitPrice * quantity;

  async function addToCart(goToCart = false) {
    setBusy(true);
    setNotice("");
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
        const message = typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string" ? payload.message : "Could not add this product to your cart.";
        throw new Error(message);
      }
      if (quantity > 1) {
        const updateResponse = await fetch(`/api/commerce/cart/${encodeURIComponent(productId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ count: quantity }),
        });
        if (!updateResponse.ok) throw new Error("The product was added, but its quantity could not be updated. Please review your cart.");
      }
      await dispatch(fetchCart()).unwrap();
      setNotice("Product added to your cart.");
      if (goToCart) router.push("/cart");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not add this product to your cart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-7 border-t border-border pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold">Quantity</span>
        <span className="text-xs text-muted-foreground">{stock.toLocaleString("en-EG")} available</span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex h-11 items-center rounded-lg border border-border">
          <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="grid size-10 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"><Minus className="size-4" /></button>
          <output aria-live="polite" className="min-w-9 text-center text-sm font-semibold">{quantity}</output>
          <button type="button" aria-label="Increase quantity" disabled={quantity >= stock} onClick={() => setQuantity((value) => Math.min(stock, value + 1))} className="grid size-10 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
        <p className="text-sm">Total Price: <strong className="text-base">{total.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EGP</strong></p>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button type="button" disabled={stock <= 0 || busy} onClick={() => void addToCart()} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"><ShoppingCart className="size-4" />{busy ? "Adding…" : "Add to Cart"}</button>
        <button type="button" disabled={stock <= 0 || busy} onClick={() => void addToCart(true)} className="h-12 rounded-lg border border-primary px-5 text-sm font-bold text-primary transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50">Buy Now</button>
      </div>
      <div className="mt-4"><WishlistButton productId={productId} label="Add to Wishlist" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-red-500 disabled:opacity-50" /></div>
      {notice && <p role="status" className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs leading-5 text-foreground">{notice}</p>}
    </div>
  );
}
