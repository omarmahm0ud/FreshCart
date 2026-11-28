import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Headphones, RotateCcw, Truck } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { getPublicResource } from "@/lib/api";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "All Products",
  description: "Explore the complete FreshCart product collection.",
};

const benefits = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders over 500 EGP",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "14-day return policy",
  },
  {
    icon: BadgeCheck,
    title: "Secure Payment",
    description: "100% secure checkout",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Contact us anytime",
  },
];

export default async function ProductsPage() {
  const response = await getPublicResource<Product[]>("/products?limit=40");
  const products = response?.data;

  return (
    <div>
      <section className="bg-gradient-to-r from-[#079447] to-[#19c765] text-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
          <nav aria-label="Breadcrumb" className="mb-4 text-xs text-white/80">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-white">
                All Products
              </li>
            </ol>
          </nav>

          <div className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-6"
              >
                <path
                  d="M4 8.5 12 4l8 4.5v8L12 21l-8-4.5v-8Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m4.5 8.5 7.5 4 7.5-4M12 12.5V20"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <div>
              <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
                All Products
              </h1>
              <p className="mt-1 text-xs text-white/85 sm:text-sm">
                Explore our complete product collection
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="products-heading"
        className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9"
      >
        <h2 id="products-heading" className="sr-only">
          Product collection
        </h2>

        {products ? (
          products.length > 0 ? (
            <>
              <p className="mb-5 text-sm text-muted-foreground">
                Showing {products.length} products
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} variant="catalog" />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
              <h3 className="font-semibold">No products found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                There are no products to show right now. Please check back soon.
              </p>
            </div>
          )
        ) : (
          <div
            role="alert"
            className="rounded-xl border border-dashed border-border px-5 py-16 text-center"
          >
            <h3 className="font-semibold">We couldn’t load the products</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Please refresh the page and try again.
            </p>
          </div>
        )}
      </section>

      <section
        aria-label="Shopping benefits"
        className="border-y border-emerald-100 bg-[#effbf4]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-5 sm:grid-cols-4 sm:gap-4 sm:px-6">
          {benefits.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex items-center gap-3 px-1 py-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[#079447] shadow-sm">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-emerald-950 sm:text-sm">
                  {title}
                </h3>
                <p className="mt-1 text-[10px] text-emerald-900/65 sm:text-xs">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
