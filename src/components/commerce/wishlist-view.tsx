"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchWishlist } from "@/lib/store/features/wishlist/wishlist-slice";
import { fetchCart } from "@/lib/store/features/cart/cart-slice";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function isConditionRejection(value: unknown): boolean {
  return record(value)?.name === "ConditionError";
}

export function WishlistView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.wishlist.products);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await dispatch(fetchWishlist()).unwrap();
    } catch (reason) {
      // Redux Toolkit uses ConditionError when an equivalent wishlist request
      // is already in flight. That intentional deduplication is not a user error.
      if (isConditionRejection(reason)) return;
      const failure = record(reason);
      if (failure?.status === 401) { router.replace("/login"); return; }
      setError(typeof failure?.message === "string" ? failure.message : reason instanceof Error ? reason.message : "We couldn’t load your wishlist.");
    } finally {
      setLoading(false);
    }
  }, [dispatch, router]);

  // This effect starts an async request; state updates occur as the request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function addToCart(productId: string) {
    setBusyId(productId);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/commerce/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) {
        const message = record(payload)?.message;
        throw new Error(typeof message === "string" ? message : "Could not add this product to your cart.");
      }
      await dispatch(fetchCart()).unwrap();
      setNotice("Product added to your cart.");
    } catch (reason) {
      const failure = record(reason);
      setError(typeof failure?.message === "string" ? failure.message : reason instanceof Error ? reason.message : "Could not add this product to your cart.");
    } finally {
      setBusyId("");
    }
  }

  async function remove(productId: string) {
    setBusyId(productId);
    setError("");
    try {
      const response = await fetch(`/api/commerce/wishlist/${encodeURIComponent(productId)}`, { method: "DELETE" });
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error("Could not remove this product from your wishlist.");
      await dispatch(fetchWishlist()).unwrap();
    } catch (reason) {
      if (isConditionRejection(reason)) return;
      const failure = record(reason);
      setError(typeof failure?.message === "string" ? failure.message : reason instanceof Error ? reason.message : "Wishlist update failed.");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <div className="mx-auto max-w-7xl px-4 py-16"><div className="h-8 w-48 animate-pulse rounded bg-muted" /><div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-muted" />)}</div></div>;

  return <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
    <div className="flex items-center gap-3"><Heart className="size-6 text-primary" /><div><h1 className="text-2xl font-bold">My Wishlist</h1><p className="mt-1 text-xs text-muted-foreground">{products.length} items saved</p></div></div>
    {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-3 text-sm text-emerald-700">{notice}</p>}
    {products.length === 0 ? <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-16 text-center"><Heart className="mx-auto size-10 text-muted-foreground" /><h2 className="mt-4 text-lg font-semibold">Your wishlist is empty</h2><p className="mt-2 text-sm text-muted-foreground">Save products here to find them easily later.</p><Link href="/products" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white">Explore Products</Link></div> :
      <div className="mt-7 overflow-hidden rounded-xl border border-border bg-card">
        <div className="hidden grid-cols-[minmax(0,1fr)_140px_140px_180px] bg-muted/40 px-4 py-3 text-xs font-medium text-muted-foreground sm:grid sm:px-5">
          <span>Product</span><span>Price</span><span>Status</span><span className="text-center">Actions</span>
        </div>
        {products.map((product) => {
          const inStock = typeof product.quantity === "number" ? product.quantity > 0 : null;
          return <article key={product._id} className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 border-t border-border px-4 py-4 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_140px_140px_180px] sm:px-5">
            <div className="flex min-w-0 items-center gap-3 sm:col-auto">
              <Link href={`/products/${product._id}`} className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/30 sm:size-16">{product.imageCover && <Image src={product.imageCover} alt={product.title} fill sizes="64px" className="object-contain p-1" unoptimized />}</Link>
              <div className="min-w-0"><Link href={`/products/${product._id}`} className="line-clamp-2 text-sm font-semibold hover:text-primary">{product.title}</Link>{product.category?.name && <p className="mt-1 text-xs text-muted-foreground">{product.category.name}</p>}</div>
            </div>
            <p className="col-start-2 row-start-1 text-sm font-semibold sm:col-auto sm:row-auto">{(product.priceAfterDiscount ?? product.price).toLocaleString("en-EG")} EGP{typeof product.priceAfterDiscount === "number" && product.priceAfterDiscount < product.price && <span className="ml-2 text-xs font-normal text-muted-foreground line-through">{product.price.toLocaleString("en-EG")} EGP</span>}</p>
            <p className="col-start-2 row-start-2 text-xs sm:col-auto sm:row-auto"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 ${inStock === true ? "bg-emerald-50 text-emerald-700" : inStock === false ? "bg-red-50 text-red-700" : "bg-muted text-muted-foreground"}`}><span className={`size-1.5 rounded-full ${inStock === true ? "bg-emerald-500" : inStock === false ? "bg-red-500" : "bg-current"}`} />{inStock === true ? "In Stock" : inStock === false ? "Out of Stock" : "Availability unknown"}</span></p>
            <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
              <button type="button" disabled={busyId === product._id || inStock === false} onClick={() => void addToCart(product._id)} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"><ShoppingCart className="size-3.5" />{busyId === product._id ? "Please wait…" : "Add to Cart"}</button>
              <button type="button" aria-label={`Remove ${product.title} from wishlist`} disabled={busyId === product._id} onClick={() => void remove(product._id)} className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><Trash2 className="size-4" /></button>
            </div>
          </article>;
        })}
      </div>}
    <Link href="/products" className="mt-6 inline-flex text-sm font-medium text-muted-foreground hover:text-primary">← Continue Shopping</Link>
  </section>;
}
