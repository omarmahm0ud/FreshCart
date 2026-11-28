"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight, Banknote, CalendarDays, ChevronDown, ChevronUp, ClipboardList,
  CreditCard, MapPin, Package, PackageCheck, Phone, ShoppingBag, Truck,
} from "lucide-react";

type OrderProduct = {
  id: string;
  title: string;
  image?: string;
  price?: number;
  count: number;
};

type Order = {
  id: string;
  createdAt?: string;
  total?: number;
  paymentMethod?: string;
  paid?: boolean;
  delivered?: boolean;
  products: OrderProduct[];
  itemsCount: number;
  city?: string;
  address?: string;
  phone?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function numberValue(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function parseOrders(value: unknown): Order[] | null {
  const root = asRecord(value);
  const data = root?.data;
  const nested = asRecord(data);
  const rows = Array.isArray(value)
    ? value
    : Array.isArray(data)
      ? data
      : Array.isArray(nested?.orders)
        ? nested.orders
        : Array.isArray(root?.orders)
          ? root.orders
          : null;
  if (!rows) return null;

  return rows.flatMap((entry, index) => {
    const item = asRecord(entry);
    if (!item) return [];
    const id = stringValue(item.id) ?? stringValue(item._id) ?? `order-${index}`;
    const rawProducts = Array.isArray(item.cartItems)
      ? item.cartItems
      : Array.isArray(asRecord(item.cart)?.cartItems)
        ? asRecord(item.cart)?.cartItems as unknown[]
        : [];
    const products = rawProducts.flatMap((rawProduct, productIndex) => {
      const row = asRecord(rawProduct);
      if (!row) return [];
      const product = asRecord(row.product) ?? row;
      const productId = stringValue(product._id) ?? stringValue(product.id) ?? `${id}-product-${productIndex}`;
      const image = Array.isArray(product.images) ? stringValue(product.images[0]) : undefined;
      const count = numberValue(row.count) ?? numberValue(row.quantity) ?? 1;
      return [{
        id: productId,
        title: stringValue(product.title) ?? stringValue(product.name) ?? "Product",
        image: stringValue(product.imageCover) ?? image,
        price: numberValue(row.price) ?? numberValue(product.price),
        count,
      }];
    });
    const shipping = asRecord(item.shippingAddress);
    const total = numberValue(item.totalOrderPrice) ?? numberValue(item.total);
    const itemsCount = products.reduce((sum, product) => sum + product.count, 0);
    return [{
      id,
      createdAt: stringValue(item.createdAt),
      total,
      paymentMethod: stringValue(item.paymentMethodType) ?? stringValue(item.paymentMethod),
      paid: typeof item.isPaid === "boolean" ? item.isPaid : undefined,
      delivered: typeof item.isDelivered === "boolean" ? item.isDelivered : undefined,
      products,
      itemsCount,
      city: stringValue(shipping?.city),
      address: stringValue(shipping?.details),
      phone: stringValue(shipping?.phone),
    }];
  });
}

function money(value: number | undefined) {
  return value === undefined ? "—" : `${value.toLocaleString("en-EG")} EGP`;
}

function dateLabel(value: string | undefined) {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function orderReference(id: string) {
  // Keep a compact, traceable reference without inventing a separate order number.
  return id.length > 6 ? id.slice(-6).toUpperCase() : id.toUpperCase();
}

function orderStatus(order: Order) {
  if (order.delivered) return { label: "Delivered", style: "bg-emerald-100 text-emerald-700", icon: "check" as const };
  if (order.paid === true) return { label: "Processing", style: "bg-amber-100 text-amber-700", icon: "clock" as const };
  if (order.paid === false) return { label: "Pending", style: "bg-slate-100 text-slate-600", icon: "dot" as const };
  return { label: "Status unavailable", style: "bg-slate-100 text-slate-500", icon: "dot" as const };
}


function isCashPayment(method: string | undefined) {
  return method?.toLowerCase().includes("cash") ?? false;
}

export function OrdersView() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/commerce/orders", { cache: "no-store" });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) {
        const message = asRecord(payload)?.message;
        throw new Error(typeof message === "string" ? message : "We couldn’t load your orders.");
      }
      const parsed = parseOrders(payload);
      if (!parsed) throw new Error("The orders response format is not recognized yet.");
      setOrders(parsed);
      setExpandedOrder((current) => current && parsed.some((order) => order.id === current) ? current : null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn’t load your orders.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  // This effect starts an async request; state updates occur as the request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadOrders(); }, [loadOrders]);

  return (
    <main className="mx-auto min-h-[55vh] w-full max-w-[1600px] px-5 py-8 sm:px-6 lg:py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-sm text-muted-foreground">Home <span className="px-1 text-slate-300">/</span> <span className="text-slate-900">My Orders</span></p>
          <div className="flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white shadow-sm sm:size-16"><Package className="size-6" /></span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">My Orders</h1>
              <p className="mt-1 text-sm text-muted-foreground sm:text-base">Track and manage your {orders?.length ?? 0} orders</p>
            </div>
          </div>
        </div>
        <Link href="/products" className="mb-1 hidden items-center gap-3 text-base font-semibold text-emerald-600 transition hover:text-emerald-700 sm:inline-flex"> <ArrowRight className="size-5" />Continue Shopping</Link>
      </div>

      <div className="mb-5 flex justify-end sm:hidden">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600">Continue Shopping <ArrowRight className="size-4" /></Link>
      </div>

      {error && <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><p>{error}</p><button type="button" onClick={() => void loadOrders()} className="mt-3 font-semibold underline">Try again</button></div>}

      {loading ? (
        <div className="space-y-4" aria-label="Loading orders">{[1, 2, 3].map((item) => <div key={item} className="h-40 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />)}</div>
      ) : orders && orders.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-200 px-6 py-16 text-center"><ClipboardList className="mx-auto size-11 text-muted-foreground" /><h2 className="mt-4 text-xl font-semibold">No orders yet</h2><p className="mt-2 text-sm text-muted-foreground">Your purchases will appear here once you place an order.</p><Link href="/products" className="mt-6 inline-flex h-11 items-center rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700">Start shopping</Link></section>
      ) : orders && orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => {
            const expanded = expandedOrder === order.id;
            const status = orderStatus(order);
            const firstProduct = order.products[0];
            const extraProducts = Math.max(0, order.products.length - 1);
            const cash = isCashPayment(order.paymentMethod);
            return (
              <article key={order.id} className={`overflow-hidden rounded-xl border bg-white transition ${expanded ? "border-emerald-200 shadow-[0_2px_5px_rgba(15,23,42,0.08)]" : "border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.08)]"}`}>
                <div className="relative flex min-h-[190px] flex-col gap-4 p-4 sm:min-h-[205px] sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-5">
                  <div className="relative size-20 shrink-0 self-start rounded-xl border border-slate-100 bg-white p-2 sm:size-24">
                    <div className="grid size-full place-items-center overflow-hidden rounded-lg bg-slate-50">
                      {firstProduct?.image ? <div role="img" aria-label={firstProduct.title} className="size-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${firstProduct.image}")` }} /> : <ShoppingBag className="size-8 text-slate-400" />}
                    </div>
                    {extraProducts > 0 && <span className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-md">+{extraProducts}</span>}
                  </div>

                  <div className="min-w-0 flex-1 self-stretch py-0.5 sm:py-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${status.style}`}>
                        {status.icon === "clock" ? <span className="grid size-3.5 place-items-center rounded-full bg-current/10">◷</span> : status.icon === "check" ? <PackageCheck className="size-3.5" /> : <span className="size-2 rounded-full bg-current" />}
                        {status.label}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-base font-bold text-slate-900 sm:text-lg"><span className="text-slate-400">#</span>{orderReference(order.id)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 sm:text-sm">
                      <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-slate-400" />{dateLabel(order.createdAt)}</span>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-2"><ShoppingBag className="size-4 text-slate-400" />{order.itemsCount} {order.itemsCount === 1 ? "item" : "items"}</span>
                      {order.city && <><span className="text-slate-300">•</span><span className="inline-flex items-center gap-2"><MapPin className="size-4 text-slate-400" />{order.city}</span></>}
                    </div>
                    <p className="mt-3 text-2xl font-bold leading-none text-slate-900">{order.total === undefined ? "—" : order.total.toLocaleString("en-EG")} <span className="text-base font-medium text-slate-400">EGP</span></p>
                  </div>

                  <div className="absolute right-4 top-4 sm:right-6 sm:top-5">
                    <span aria-label={cash ? "Cash payment" : "Card payment"} title={cash ? "Cash payment" : "Card payment"} className={`grid size-10 place-items-center rounded-xl ${cash ? "bg-slate-100 text-slate-600" : "bg-purple-100 text-purple-600"}`}>
                      {cash ? <Banknote className="size-5" strokeWidth={2.3} /> : <CreditCard className="size-5" strokeWidth={2.3} />}
                    </span>
                  </div>

                  <button type="button" aria-expanded={expanded} onClick={() => setExpandedOrder(expanded ? null : order.id)} className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 self-end rounded-xl px-4 text-sm font-semibold transition sm:absolute sm:bottom-5 sm:right-6 ${expanded ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                    {expanded ? "Hide" : "Details"}{expanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                  </button>
                </div>

                {expanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 p-4 sm:p-5">
                    <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800"><span className="grid size-5 place-items-center rounded-md bg-emerald-100 text-emerald-700"><PackageCheck className="size-3.5" /></span>Order Items</h2>
                    {order.products.length > 0 ? <div className="space-y-2">
                      {order.products.map((product) => <div key={product.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-3">
                        <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-md bg-slate-50">
                          {product.image ? <div role="img" aria-label={product.title} className="size-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${product.image}")` }} /> : <ShoppingBag className="size-6 text-slate-300" />}
                        </div>
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-slate-800">{product.title}</p><p className="mt-1 text-xs text-slate-500">{product.count} × {money(product.price)}</p></div>
                        <p className="shrink-0 text-right text-sm font-bold text-slate-800">{product.price === undefined ? "—" : money(product.price * product.count)}</p>
                      </div>)}
                    </div> : <p className="rounded-lg border border-slate-100 bg-white p-4 text-xs text-slate-500">Order item details are not available from the current response.</p>}

                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <section className="rounded-lg border border-slate-100 bg-white p-4">
                        <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-800"><MapPin className="size-4 text-emerald-600" />Delivery Address</h3>
                        <p className="text-sm font-semibold text-slate-700">{order.city ?? "Address unavailable"}</p>
                        {order.address && <p className="mt-1 text-xs text-slate-500">{order.address}</p>}
                        {order.phone && <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Phone className="size-4" />{order.phone}</p>}
                      </section>
                      <section className="rounded-lg border border-amber-200 bg-amber-100/70 p-4">
                        <h3 className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-800"><ClipboardList className="size-4 text-amber-600" />Order Summary</h3>
                        <div className="space-y-2 text-xs text-slate-600"><div className="flex justify-between gap-3"><span>Subtotal</span><span>{money(order.total)}</span></div><div className="flex justify-between gap-3"><span>Shipping</span><span>—</span></div><div className="mt-2 flex justify-between border-t border-amber-200 pt-2 text-sm font-bold text-slate-900"><span>Total</span><span>{money(order.total)}</span></div></div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-amber-200 pt-3 text-xs text-slate-600">{cash ? <Banknote className="size-4" /> : <CreditCard className="size-4" />}{order.paymentMethod ?? "Payment method unavailable"}<span className="ml-auto inline-flex items-center gap-1">{order.delivered ? <PackageCheck className="size-3.5" /> : <Truck className="size-4" />}{order.delivered ? "Delivered" : "Delivery status unavailable"}</span></div>
                      </section>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : null}

    </main>
  );
}
