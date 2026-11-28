import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Tags } from "lucide-react";
import { CatalogHero } from "@/components/catalog/catalog-hero";
import { getPublicResource } from "@/lib/api";
import type { Brand } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Top Brands",
  description: "Explore your favorite brands at FreshCart.",
};

export default async function BrandsPage() {
  const response = await getPublicResource<Brand[]>("/brands");
  const brands = response?.data;

  return (
    <div>
      <CatalogHero eyebrow="Brands" title="Top Brands" description="Shop from your favorite brands" tone="purple" icon="brands" />
      <section aria-label="All brands" className="mx-auto min-h-[420px] max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        {brands ? brands.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
            {brands.map((brand) => (
              <Link key={brand._id} href={`/brands/${brand._id}`} className="group flex min-h-36 flex-col rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:min-h-40 sm:p-4">
                <span className="relative flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-muted/30 p-3 sm:h-24">
                  {brand.image ? (
                    <Image src={brand.image} alt={`${brand.name} logo`} fill sizes="(max-width: 640px) 42vw, (max-width: 1024px) 22vw, 15vw" className="object-contain p-3" unoptimized />
                  ) : (
                    <span className="line-clamp-2 text-center text-lg font-extrabold tracking-tight text-foreground/80">{brand.name}</span>
                  )}
                </span>
                <span className="mt-3 text-center text-xs font-semibold text-foreground sm:text-sm">{brand.name}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
            <Tags className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">No brands available</h2>
            <p className="mt-1 text-sm text-muted-foreground">Please check back later.</p>
          </div>
        ) : (
          <div role="alert" className="rounded-xl border border-dashed border-border px-5 py-16 text-center">
            <h2 className="font-semibold">We couldn’t load the brands</h2>
            <p className="mt-2 text-sm text-muted-foreground">Please refresh the page and try again.</p>
          </div>
        )}
      </section>
    </div>
  );
}
