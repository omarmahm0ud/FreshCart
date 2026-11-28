import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { CatalogHero } from "@/components/catalog/catalog-hero";
import { getPublicResource } from "@/lib/api";
import type { Category } from "@/types/catalog";

export const metadata: Metadata = {
  title: "All Categories",
  description: "Browse the wide range of product categories at FreshCart.",
};

export default async function CategoriesPage() {
  const response = await getPublicResource<Category[]>("/categories");
  const categories = response?.data;

  return (
    <div>
      <CatalogHero eyebrow="Categories" title="All Categories" description="Browse our wide range of product categories" icon="categories" />
      <section aria-label="All categories" className="mx-auto min-h-[420px] max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        {categories ? categories.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {categories.map((category) => (
              <Link key={category._id} href={`/categories/${category._id}`} className="group rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:p-4">
                <span className="relative block aspect-square overflow-hidden rounded-lg bg-muted/40">
                  {category.image ? (
                    <Image src={category.image} alt={category.name} fill sizes="(max-width: 640px) 44vw, (max-width: 1024px) 28vw, 19vw" className="object-cover transition-transform duration-300 group-hover:scale-105" unoptimized />
                  ) : (
                    <span className="flex h-full items-center justify-center"><Layers3 className="size-10 text-muted-foreground/50" aria-hidden="true" /></span>
                  )}
                </span>
                <span className="mt-3 block text-center text-xs font-bold text-foreground sm:text-sm">{category.name}</span>
                <span className="mt-1 flex items-center justify-center gap-1 text-[10px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:text-xs">
                  View Subcategories <ArrowUpRight className="size-3" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
            <Layers3 className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">No categories available</h2>
            <p className="mt-1 text-sm text-muted-foreground">Please check back later.</p>
          </div>
        ) : (
          <div role="alert" className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
            <h2 className="font-semibold">We couldn’t load the categories</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please refresh the page and try again.</p>
          </div>
        )}
      </section>
    </div>
  );
}
