"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { clearCart, fetchCart } from "@/lib/store/features/cart/cart-slice";
import type { CartItem } from "@/lib/store/features/cart/cart-slice";
import { ArrowLeft, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck } from "lucide-react";

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

export function CartView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const cartStatus = useAppSelector((state) => state.cart.status);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [clearBusy, setClearBusy] = useState(false);
  const [couponName, setCouponName] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState("");
  const [couponExpanded, setCouponExpanded] = useState(false);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await dispatch(fetchCart()).unwrap();
      return true;
    } catch (reason) {
      const failure = record(reason);
      if (failure?.name === "ConditionError") {
        // Another component (or a second Strict Mode effect) already started this request.
        // Keep the loading state tied to Redux until that in-flight request settles.
        return true;
      }
      if (failure?.status === 401) { router.replace("/login"); return false; }
      setError(typeof failure?.message === "string" ? failure.message : reason instanceof Error ? reason.message : "We couldn’t load your cart.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [dispatch, router]);

  // This effect starts an async request; state updates occur as the request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadCart(); }, [loadCart]);

  async function updateItem(productId: string, method: "PUT" | "DELETE", count?: number) {
    setBusyId(productId);
    setError("");
    try {
      const response = await fetch(`/api/commerce/cart/${encodeURIComponent(productId)}`, {
        method,
        ...(method === "PUT" ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ count }) } : {}),
      });
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) {
        const payload: unknown = await response.json().catch(() => null);
        const message = record(payload)?.message;
        throw new Error(typeof message === "string" ? message : "Cart update failed.");
      }
      await loadCart();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Cart update failed.");
    } finally {
      setBusyId("");
    }
  }

  async function clearAllItems() {
    setClearBusy(true);
    setError("");
    try {
      const response = await fetch("/api/commerce/cart", { method: "DELETE" });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) {
        const message = record(payload)?.message;
        throw new Error(typeof message === "string" ? message : "Your cart could not be cleared.");
      }
      dispatch(clearCart());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your cart could not be cleared.");
    } finally {
      setClearBusy(false);
    }
  }

  async function applyCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCoupon = couponName.trim();
    if (!normalizedCoupon) {
      setCouponFeedback("Enter a coupon code first.");
      return;
    }

    setCouponBusy(true);
    setError("");
    setCouponFeedback("");
    try {
      const response = await fetch("/api/commerce/cart/coupon", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponName: normalizedCoupon }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) {
        router.replace("/login");
        return;
      }
      if (!response.ok) {
        const message = record(payload)?.message;
        throw new Error(typeof message === "string" ? message : "This coupon could not be applied.");
      }
      const refreshed = await loadCart();
      setCouponFeedback(refreshed
        ? "Coupon accepted. Your cart has been refreshed."
        : "Coupon accepted, but the updated cart could not be loaded. Refresh the page to confirm the total.");
    } catch (reason) {
      setCouponFeedback(reason instanceof Error ? reason.message : "This coupon could not be applied.");
    } finally {
      setCouponBusy(false);
    }
  }

  const calculatedTotal = useMemo(() => cart?.items.reduce((sum: number, item: CartItem) => sum + (item.price ?? item.product.priceAfterDiscount ?? item.product.price ?? 0) * item.count, 0) ?? 0, [cart]);
  const total = cart?.total ?? calculatedTotal;

  if (loading || cartStatus === "loading") return <div className="mx-auto max-w-6xl px-4 py-16"><div className="h-8 w-48 animate-pulse rounded bg-muted" /><div className="mt-8 h-48 animate-pulse rounded-xl bg-muted" /></div>;

  const itemCount = cart?.items.length ?? 0;
  const qualifiesForFreeShipping = total > 500;

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="transition hover:text-primary">Home</Link>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-foreground">Shopping Cart</span>
      </nav>

      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-white"><ShoppingBag className="size-5" /></span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Shopping Cart</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">You have <strong className="text-primary">{itemCount} {itemCount === 1 ? "item" : "items"}</strong> in your cart</p>
        </div>
      </div>

      {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      {!cart || cart.items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <ShoppingBag className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">Find something you love and add it to your cart.</p>
          <Link href="/products" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white">Continue Shopping</Link>
        </div>
      ) : (
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_308px] xl:gap-8">
          <div className="min-w-0 space-y-3">
            {cart.items.map((item) => {
              const price = item.price ?? item.product.priceAfterDiscount ?? item.product.price ?? 0;
              const lineTotal = price * item.count;
              return (
                <article key={item.product._id} className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-border bg-white p-3 shadow-sm sm:flex-nowrap sm:gap-4 sm:p-4">
                  <div className="relative size-[76px] shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50 sm:size-[84px]">
                    {item.product.imageCover && <Image src={item.product.imageCover} alt={item.product.title} fill sizes="84px" className="object-contain p-2" unoptimized />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.product._id}`} className="line-clamp-2 text-sm font-semibold text-slate-900 transition hover:text-primary">{item.product.title}</Link>
                    <p className="mt-2 text-sm font-bold text-primary">{price.toLocaleString("en-EG")} EGP <span className="ml-1 text-[10px] font-normal text-muted-foreground">per unit</span></p>
                    <div className="mt-3 inline-flex h-8 items-center gap-2 rounded-lg border border-border px-1">
                      <button type="button" aria-label="Decrease quantity" disabled={busyId === item.product._id || item.count <= 1} onClick={() => void updateItem(item.product._id, "PUT", item.count - 1)} className="grid size-7 place-items-center rounded-md transition hover:bg-muted disabled:opacity-40"><Minus className="size-3.5" /></button>
                      <span className="min-w-5 text-center text-xs font-semibold tabular-nums">{item.count}</span>
                      <button type="button" aria-label="Increase quantity" disabled={busyId === item.product._id} onClick={() => void updateItem(item.product._id, "PUT", item.count + 1)} className="grid size-7 place-items-center rounded-md bg-primary text-white transition hover:opacity-90 disabled:opacity-40"><Plus className="size-3.5" /></button>
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-3 sm:ml-0 sm:flex-col sm:items-end sm:gap-2">
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground">Total</p>
                      <p className="text-sm font-bold tabular-nums text-slate-900">{lineTotal.toLocaleString("en-EG")} <span className="text-[10px] font-normal text-muted-foreground">EGP</span></p>
                    </div>
                    <button type="button" aria-label={`Remove ${item.product.title}`} disabled={busyId === item.product._id} onClick={() => void updateItem(item.product._id, "DELETE")} className="grid size-9 place-items-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100 disabled:opacity-40"><Trash2 className="size-4" /></button>
                  </div>
                </article>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Link href="/products" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"><ArrowLeft className="size-3.5" /> Continue Shopping</Link>
              <button type="button" onClick={() => void clearAllItems()} disabled={clearBusy || Boolean(busyId)} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"><Trash2 className="size-3.5" />{clearBusy ? "Clearing…" : "Clear all items"}</button>
            </div>
          </div>

          <aside className="h-fit overflow-hidden rounded-xl border border-border bg-white shadow-sm">
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 text-white">
              <h2 className="flex items-center gap-2 text-sm font-bold"><ShoppingBag className="size-4" /> Order Summary</h2>
              <p className="mt-1 text-[10px] text-green-50">{itemCount} {itemCount === 1 ? "item" : "items"} in your cart</p>
            </div>
            <div className="p-4">
              <div className={`flex items-center gap-3 rounded-lg px-3 py-3 ${qualifiesForFreeShipping ? "bg-green-50" : "bg-slate-50"}`}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full ${qualifiesForFreeShipping ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"}`}><Truck className="size-4" /></span>
                <div>
                  <p className="text-xs font-semibold text-slate-900">{qualifiesForFreeShipping ? "Free Shipping!" : "Shipping calculated at delivery"}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{qualifiesForFreeShipping ? "You qualify for free delivery" : "Free shipping on orders over 500 EGP"}</p>
                </div>
              </div>

              <div className="mt-5 flex justify-between text-xs"><span className="text-muted-foreground">Subtotal</span><strong className="tabular-nums">{total.toLocaleString("en-EG")} EGP</strong></div>
              <div className="mt-3 flex justify-between border-b border-dashed border-border pb-3 text-xs"><span className="text-muted-foreground">Shipping</span><strong className={qualifiesForFreeShipping ? "text-primary" : "text-muted-foreground"}>{qualifiesForFreeShipping ? "FREE" : "Calculated at delivery"}</strong></div>
              <div className="mt-3 flex items-end justify-between"><span className="text-sm font-semibold">Total</span><strong className="text-lg font-bold tabular-nums">{total.toLocaleString("en-EG")} <span className="text-[10px] font-normal text-muted-foreground">EGP</span></strong></div>

              <div className="mt-4">
                {!couponExpanded ? (
                  <button type="button" onClick={() => setCouponExpanded(true)} className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-[11px] font-medium text-slate-600 transition hover:border-primary hover:text-primary"><Tag className="size-3.5" /> Apply Promo Code</button>
                ) : (
                  <form onSubmit={applyCoupon}>
                    <label htmlFor="cart-coupon" className="text-xs font-medium">Have a coupon?</label>
                    <div className="mt-2 flex gap-2">
                      <input id="cart-coupon" value={couponName} onChange={(event) => setCouponName(event.target.value)} placeholder="Enter coupon code" autoComplete="off" className="h-9 min-w-0 flex-1 rounded-lg border border-border px-3 text-xs outline-none focus:border-primary" />
                      <button type="submit" disabled={couponBusy || !couponName.trim()} className="rounded-lg bg-primary px-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{couponBusy ? "Applying…" : "Apply"}</button>
                    </div>
                    <button type="button" onClick={() => setCouponExpanded(false)} className="mt-2 text-[10px] text-muted-foreground hover:text-foreground">Cancel</button>
                  </form>
                )}
                {couponFeedback && <p role="status" className="mt-2 text-[10px] text-muted-foreground">{couponFeedback}</p>}
              </div>

              <Link href="/checkout" className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-green-700 text-xs font-bold text-white shadow-md shadow-green-700/15 transition hover:brightness-105"><ShieldCheck className="size-4" /> Secure Checkout</Link>
              <div className="mt-4 flex items-center justify-center gap-4 text-[10px] text-muted-foreground"><span className="inline-flex items-center gap-1"><ShieldCheck className="size-3 text-green-600" /> Secure Payment</span><span className="inline-flex items-center gap-1"><Truck className="size-3 text-blue-500" /> Fast Delivery</span></div>
              <Link href="/products" className="mt-4 block text-center text-[11px] font-medium text-primary hover:underline">← Continue Shopping</Link>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
