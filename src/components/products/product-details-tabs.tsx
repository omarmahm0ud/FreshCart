"use client";

import { useState } from "react";
import type { Product } from "@/types/catalog";
import { ProductReviews } from "@/components/products/product-reviews";

type Props = { product: Product & { description?: string; sold?: number } };
type Tab = "details" | "reviews" | "shipping";

export function ProductDetailsTabs({ product }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("details");
  const tabs: { id: Tab; label: string }[] = [
    { id: "details", label: "Product Details" },
    { id: "reviews", label: `Reviews (${product.ratingsQuantity ?? 0})` },
    { id: "shipping", label: "Shipping & Returns" },
  ];

  return (
    <section className="mt-12 border-t border-border pt-7">
      <div role="tablist" aria-label="Product information" className="flex gap-6 overflow-x-auto border-b border-border">
        {tabs.map((tab) => <button key={tab.id} id={`tab-${tab.id}`} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`panel-${tab.id}`} onClick={() => setActiveTab(tab.id)} className={`relative -mb-px shrink-0 border-b-2 px-1 pb-4 text-sm font-semibold transition ${activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{tab.label}</button>)}
      </div>
      <div id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`} className="py-7">
        {activeTab === "details" && <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div><h2 className="text-lg font-bold">About this Product</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{product.description || "Product information is not available."}</p>
            <h3 className="mt-7 text-base font-bold">Product Information</h3><dl className="mt-3 divide-y divide-border rounded-lg border border-border px-4">
              {[{ label: "Category", value: product.category?.name }, { label: "Brand", value: product.brand?.name }, { label: "Items Sold", value: typeof product.sold === "number" ? product.sold.toLocaleString("en-EG") : undefined }].filter((item) => item.value).map((item) => <div key={item.label} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-muted-foreground">{item.label}</dt><dd className="text-right font-medium">{item.value}</dd></div>)}
            </dl>
          </div>
          <aside className="rounded-xl bg-[#f3fbf6] p-5"><h3 className="font-bold text-emerald-950">Key Features</h3><ul className="mt-4 space-y-3 text-sm text-emerald-900/80">{["Premium quality product", "Carefully selected products", "Fast & secure packaging", "Quality checked"].map((feature) => <li key={feature} className="flex gap-2"><span className="text-primary">✓</span>{feature}</li>)}</ul></aside>
        </div>}
        {activeTab === "reviews" && <ProductReviews productId={product._id} expectedCount={product.ratingsQuantity} />}
        {activeTab === "shipping" && <div className="grid gap-4 sm:grid-cols-2"><article className="rounded-xl border border-border p-5"><h2 className="font-bold">Shipping Information</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Free delivery is available on qualifying orders over 500 EGP. Delivery timing depends on your address.</p></article><article className="rounded-xl border border-border p-5"><h2 className="font-bold">Returns & Refunds</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Eligible items can be returned within 30 days, subject to the store return policy.</p></article></div>}
      </div>
    </section>
  );
}
