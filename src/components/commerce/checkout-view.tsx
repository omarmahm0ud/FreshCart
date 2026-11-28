"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { clearCart, fetchCart } from "@/lib/store/features/cart/cart-slice";
import type { CartItem } from "@/lib/store/features/cart/cart-slice";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CreditCard, ShieldCheck, Truck, ClipboardList, Wallet, LockKeyhole, MapPin, Plus } from "lucide-react";
import { checkoutAddressSchema, type CheckoutAddressValues } from "@/lib/checkout.schema";

type Item = CartItem;
type Cart = { id: string; items: Item[]; total: number };
type Address = { city: string; details: string; phone: string; postalCode: string };
type SavedAddress = Address & { id: string; name?: string };

function parseAddresses(value: unknown): SavedAddress[] | null {
  const root = asRecord(value);
  if (!root) return null;
  const nested = asRecord(root.data);
  const rows = Array.isArray(root.data)
    ? root.data
    : Array.isArray(nested?.addresses)
      ? nested.addresses
      : Array.isArray(root.addresses)
        ? root.addresses
        : null;
  if (!rows) return null;

  return rows.flatMap((entry) => {
    const row = asRecord(entry);
    const id = row?._id ?? row?.id;
    if (typeof id !== "string") return [];
    return [{
      id,
      name: typeof row?.name === "string" ? row.name : undefined,
      city: typeof row?.city === "string" ? row.city : "",
      details: typeof row?.details === "string" ? row.details : "",
      phone: typeof row?.phone === "string" ? row.phone : "",
      postalCode: typeof row?.postalCode === "string" ? row.postalCode : "",
    }];
  });
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function findCheckoutUrl(value: unknown, depth = 0): string | null {
  if (depth > 4) return null;
  if (typeof value === "string") {
    try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : null; } catch { return null; }
  }
  const object = asRecord(value);
  if (!object) return null;
  for (const key of ["session", "data", "url"]) {
    const found = findCheckoutUrl(object[key], depth + 1);
    if (found) return found;
  }
  return null;
}

export function CheckoutView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cartData = useAppSelector((state) => state.cart.cart);
  const cartStatus = useAppSelector((state) => state.cart.status);
  const cartLoadError = useAppSelector((state) => state.cart.error);
  const cart: Cart | null = cartData?.cartId ? {
    id: cartData.cartId,
    items: cartData.items,
    total: cartData.total ?? cartData.items.reduce((sum, item) => sum + (item.price ?? item.product.priceAfterDiscount ?? item.product.price ?? 0) * item.count, 0),
  } : null;
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressesError, setAddressesError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [payment, setPayment] = useState<"cash" | "online">("cash");
  const [error, setError] = useState("");
  const { control, handleSubmit, formState: { errors: addressErrors } } = useForm<CheckoutAddressValues>({
    resolver: zodResolver(checkoutAddressSchema),
    mode: "onTouched",
    defaultValues: { city: "", details: "", phone: "", postalCode: "" },
  });
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/commerce/addresses", { cache: "no-store" })
      .then(async (response) => {
        const payload: unknown = await response.json().catch(() => null);
        if (response.status === 401) { router.replace("/login"); return null; }
        if (!response.ok) throw new Error("Saved addresses are currently unavailable.");
        const parsed = parseAddresses(payload);
        if (!parsed) throw new Error("The saved addresses response format is not recognized yet.");
        return parsed;
      })
      .then((result) => {
        if (!active || !result) return;
        setSavedAddresses(result);
        setSelectedAddressId(result[0]?.id ?? "");
      })
      .catch((reason) => {
        if (active) setAddressesError(reason instanceof Error ? reason.message : "Saved addresses are currently unavailable.");
      })
      .finally(() => { if (active) setAddressesLoading(false); });

    if (cartStatus === "idle") {
      dispatch(fetchCart()).unwrap().catch((reason: unknown) => {
        const failure = asRecord(reason);
        // Another shared component or Strict Mode effect may already own the request.
        // The Redux status below remains the source of truth for the in-flight result.
        if (failure?.name === "ConditionError") return;
        if (failure?.status === 401) { router.replace("/login"); return; }
        if (active) setError(typeof failure?.message === "string" ? failure.message : reason instanceof Error ? reason.message : "Unable to load checkout.");
      });
    }
    return () => { active = false; };
  }, [dispatch, router, cartStatus]);

  const loading = cartStatus !== "succeeded" && cartStatus !== "failed";
  const checkoutError = error || (cartStatus === "failed" ? cartLoadError : "");

  const itemCount = useMemo(() => cart?.items.reduce((sum, item) => sum + item.count, 0) ?? 0, [cart?.items]);
  // The shared storefront policy advertises free delivery on orders over 500 EGP.
  // No fixed fee is documented for orders below that threshold.
  const qualifiesForFreeShipping = (cart?.total ?? 0) > 500;
  async function submitOrder(shippingAddress: Address) {
    if (!cart) return;
    setSubmitting(true); setError("");
    try {
      const endpoint = payment === "cash" ? "cash" : "checkout";
      const response = await fetch(`/api/commerce/orders/${encodeURIComponent(cart.id)}/${endpoint}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingAddress: { city: shippingAddress.city.trim(), details: shippingAddress.details.trim(), phone: shippingAddress.phone.trim(), ...(shippingAddress.postalCode.trim() ? { postalCode: shippingAddress.postalCode.trim() } : {}) } }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) {
        const message = asRecord(payload)?.message;
        throw new Error(typeof message === "string" ? message : "We couldn’t place your order. Please try again.");
      }
      if (payment === "online") {
        const checkoutUrl = findCheckoutUrl(payload);
        if (!checkoutUrl) throw new Error("The payment session was created, but its redirect URL was not found in the API response. Please contact support before retrying.");
        window.location.assign(checkoutUrl);
        return;
      }
      // The backend accepted the cash order; clear the stale client cart so the
      // header and any subsequent cart visit reflect the completed checkout.
      dispatch(clearCart());
      setSuccess(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Checkout failed."); }
    finally { setSubmitting(false); }
  }

  function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selectedAddress = !useNewAddress ? savedAddresses.find((item) => item.id === selectedAddressId) : undefined;
    if (selectedAddress) {
      if (!selectedAddress.city.trim() || !selectedAddress.details.trim() || !/^01[0125][0-9]{8}$/.test(selectedAddress.phone)) {
        setError("Please choose a saved address with complete, valid delivery details.");
        return;
      }
      void submitOrder(selectedAddress);
      return;
    }
    void handleSubmit((values) => submitOrder(values))(event);
  }

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-16"><div className="h-8 w-48 animate-pulse rounded bg-muted" /><div className="mt-8 h-64 animate-pulse rounded-xl bg-muted" /></div>;
  if (success) return <section className="mx-auto max-w-2xl px-4 py-24 text-center"><div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><ShieldCheck className="size-8" /></div><h1 className="mt-5 text-3xl font-bold">Order placed successfully</h1><p className="mt-3 text-muted-foreground">Your cash-on-delivery order has been submitted.</p><Link href="/products" className="mt-8 inline-flex rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white">Continue Shopping</Link></section>;
  if (!cart || cart.items.length === 0) return <section className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Your cart is empty</h1><p className="mt-2 text-muted-foreground">Add products before checking out.</p><Link href="/products" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white">Browse Products</Link></section>;

  return <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-muted-foreground"><Link href="/" className="hover:text-primary">Home</Link><span>/</span><Link href="/cart" className="hover:text-primary">Cart</Link><span>/</span><span className="font-medium text-foreground">Checkout</span></nav>
        <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"><ClipboardList className="size-6" /></span><div><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Complete Your Order</h1><p className="mt-1 text-sm text-muted-foreground">Review your items and complete your purchase</p></div></div>
      </div>
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" /> Back to Cart</Link>
    </div>
    {checkoutError && <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{checkoutError}</p>}
    <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-7">
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"><div className="flex items-center gap-3 bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white sm:px-6"><Truck className="size-5 shrink-0" /><div><h2 className="font-bold">Shipping Address</h2><p className="mt-1 text-xs text-green-50">Where should we deliver your order?</p></div></div><div className="p-5 sm:p-6">
          {addressesLoading ? <p className="mt-5 text-sm text-muted-foreground">Loading saved addresses…</p> : null}
          {addressesError ? <p role="status" className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">{addressesError} You can still enter a new address below.</p> : null}
          {savedAddresses.length > 0 && !addressesLoading ? <div className="mt-5 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-green-600" />Saved Addresses</h3>
            <p className="mt-1 text-xs text-muted-foreground">Select a saved address or enter a new one below</p>
            {savedAddresses.map((saved) => <label key={saved.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 transition hover:border-green-300 sm:p-4">
              <input type="radio" name="savedAddress" value={saved.id} checked={!useNewAddress && selectedAddressId === saved.id} onChange={() => { setSelectedAddressId(saved.id); setUseNewAddress(false); setError(""); }} className="sr-only" />
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><MapPin className="size-4" /></span>
              <span className="min-w-0 flex-1"><strong className="block text-sm">{saved.name || saved.city || "Saved address"}</strong><span className="mt-1 block text-xs text-muted-foreground">{saved.details}</span><span className="mt-2 block text-xs text-muted-foreground">{saved.phone} <span className="px-1">·</span> {saved.city}</span></span>
            </label>)}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-green-500 bg-green-50/30 p-3 transition hover:bg-green-50/70 dark:bg-green-950/10 sm:p-4">
              <input type="radio" name="savedAddress" checked={useNewAddress} onChange={() => { setUseNewAddress(true); setError(""); }} className="sr-only" />
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-green-600 text-white"><Plus className="size-5" /></span>
              <span><strong className="block text-sm font-semibold text-green-700 dark:text-green-400">Use a different address</strong><span className="mt-1 block text-xs text-muted-foreground">Enter a new shipping address manually</span></span>
            </label>
          </div> : null}
          <div className="mt-6">
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-sky-100 bg-sky-50/80 p-3 text-sky-700 dark:border-sky-900 dark:bg-sky-950/20 dark:text-sky-300"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300">i</span><span><strong className="block text-xs">Delivery Information</strong><span className="mt-0.5 block text-[11px]">Please ensure your address is accurate for smooth delivery</span></span></div>
            <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium">City *<Controller control={control} name="city" render={({ field }) => <input {...field} placeholder="e.g. Cairo, Alexandria, Giza" aria-invalid={Boolean(addressErrors.city)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary" />} />{addressErrors.city?.message ? <span role="alert" className="mt-1 block text-xs font-normal text-destructive">{addressErrors.city.message}</span> : null}</label>
            <label className="text-sm font-medium sm:col-span-2">Street Address *<Controller control={control} name="details" render={({ field }) => <textarea {...field} placeholder="Street name, building number, floor, apartment..." rows={3} aria-invalid={Boolean(addressErrors.details)} className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 font-normal outline-none focus:border-primary" />} />{addressErrors.details?.message ? <span role="alert" className="mt-1 block text-xs font-normal text-destructive">{addressErrors.details.message}</span> : null}</label>
            <label className="text-sm font-medium sm:col-span-2">Phone Number *<Controller control={control} name="phone" render={({ field }) => <input {...field} inputMode="numeric" maxLength={11} onChange={(event) => field.onChange(event.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="01xxxxxxxxx" aria-invalid={Boolean(addressErrors.phone)} className="mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 font-normal outline-none focus:border-primary" />} />{addressErrors.phone?.message ? <span role="alert" className="mt-1 block text-xs font-normal text-destructive">{addressErrors.phone.message}</span> : null}<span className="mt-1 block text-xs text-muted-foreground">Egyptian numbers only</span></label>
            </div>
          </div>
        </div></section>
        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"><div className="flex items-center gap-3 bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white sm:px-6"><Wallet className="size-5 shrink-0" /><div><h2 className="font-bold">Payment Method</h2><p className="mt-1 text-xs text-green-50">Choose how you’d like to pay</p></div></div><div className="space-y-3 p-5 sm:p-6">
          <button type="button" aria-pressed={payment === "cash"} onClick={() => setPayment("cash")} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${payment === "cash" ? "border-green-500 bg-green-50/70 ring-1 ring-green-500 dark:bg-green-950/20" : "border-border hover:border-primary/50"}`}><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${payment === "cash" ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}><Wallet className="size-5" /></span><span className="min-w-0 flex-1"><strong className="block text-sm">Cash on Delivery</strong><span className="mt-1 block text-xs text-muted-foreground">Pay when your order arrives at your doorstep</span></span><span className={`grid size-5 shrink-0 place-items-center rounded-full border ${payment === "cash" ? "border-green-600 bg-green-600 text-white" : "border-border"}`}>{payment === "cash" ? <span className="text-xs">✓</span> : null}</span></button>
          <button type="button" aria-pressed={payment === "online"} onClick={() => setPayment("online")} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition sm:p-4 ${payment === "online" ? "border-green-500 bg-green-50/70 ring-1 ring-green-500 dark:bg-green-950/20" : "border-border hover:border-primary/50"}`}><span className={`grid size-10 shrink-0 place-items-center rounded-lg ${payment === "online" ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"}`}><CreditCard className="size-5" /></span><span className="min-w-0 flex-1"><strong className="block text-sm">Pay Online</strong><span className="mt-1 block text-xs text-muted-foreground">Secure payment with Credit/Debit Card via Stripe</span><span className="mt-2 flex gap-1.5 text-[10px] font-bold text-muted-foreground"><span className="rounded border bg-white px-1.5 py-0.5">VISA</span><span className="rounded border bg-white px-1.5 py-0.5">MC</span><span className="rounded border bg-white px-1.5 py-0.5">AMEX</span></span></span><span className={`grid size-5 shrink-0 place-items-center rounded-full border ${payment === "online" ? "border-green-600 bg-green-600 text-white" : "border-border"}`}>{payment === "online" ? <span className="text-xs">✓</span> : null}</span></button>
          <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50/80 p-3 text-green-700 dark:border-green-900 dark:bg-green-950/20 dark:text-green-400"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-green-100 dark:bg-green-900"><LockKeyhole className="size-4" /></span><span><strong className="block text-xs">Secure &amp; Encrypted</strong><span className="mt-0.5 block text-[11px]">Your payment info is protected with 256-bit SSL encryption</span></span></div>
        </div></section>
      </div>
      <aside className="h-fit overflow-hidden rounded-xl border border-border bg-card shadow-sm"><div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-4 text-white"><h2 className="font-bold">Order Summary</h2><p className="mt-1 text-xs text-green-50">{itemCount} {itemCount === 1 ? "item" : "items"}</p></div><div className="p-4 sm:p-5"><div className="max-h-64 space-y-3 overflow-auto">{cart.items.map((item) => <div key={item.product._id} className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-3 text-sm"><div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-border bg-background">{item.product.imageCover ? <Image src={item.product.imageCover} alt={item.product.title} fill sizes="44px" className="object-contain p-1" unoptimized /> : <span aria-hidden="true" className="grid size-full place-items-center text-[10px] text-muted-foreground">FC</span>}</div><span className="min-w-0 flex-1"><span className="line-clamp-2 font-medium">{item.product.title}</span><span className="mt-1 block text-xs text-muted-foreground">{item.count} × {(item.price ?? item.product.priceAfterDiscount ?? item.product.price ?? 0).toLocaleString("en-EG")} EGP</span></span><strong className="whitespace-nowrap text-sm">{((item.price ?? item.product.priceAfterDiscount ?? item.product.price ?? 0) * item.count).toLocaleString("en-EG")} EGP</strong></div>)}</div><div className="mt-5 flex justify-between border-t border-border pt-4 text-sm"><span className="text-muted-foreground">Subtotal</span><strong>{cart.total.toLocaleString("en-EG")} EGP</strong></div><div className="mt-3 flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span>{qualifiesForFreeShipping ? <strong className="text-green-600">FREE</strong> : <strong className="text-xs font-medium text-muted-foreground">Calculated at delivery</strong>}</div><div className="mt-4 flex justify-between border-t border-border pt-4"><span className="font-semibold">{qualifiesForFreeShipping ? "Total" : "Subtotal"}</span><strong className="text-lg text-green-600">{cart.total.toLocaleString("en-EG")} <span className="text-xs font-medium">EGP</span></strong></div>{!qualifiesForFreeShipping ? <p className="mt-1 text-right text-[11px] text-muted-foreground">Shipping is not included in this amount.</p> : null}<button type="submit" disabled={submitting} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-green-700 text-sm font-bold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Processing..." : "Place Order"}</button><p className="mt-3 flex items-center justify-center gap-2 text-center text-[11px] text-muted-foreground"><ShieldCheck className="size-3 text-green-600" />Secure <span>·</span><Truck className="size-3 text-blue-500" />Fast Delivery <span>·</span>Easy Returns</p></div></aside>
    </form>
  </main>;
}
