import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { CatalogHero } from "@/components/catalog/catalog-hero";
import { ProductCard } from "@/components/products/product-card";
import { getPublicResource } from "@/lib/api";
import type { Brand, Product } from "@/types/catalog";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const response = await getPublicResource<Brand>(`/brands/${encodeURIComponent(id)}`);
  return {
    title: response?.data?.name ? `${response.data.name} Products` : "Brand Details",
    description: response?.data?.name ? `Explore products from ${response.data.name} at FreshCart.` : "Explore brand products at FreshCart.",
  };
}

export default async function BrandDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const [brandResponse, productsResponse] = await Promise.all([
    getPublicResource<Brand>(`/brands/${encodeURIComponent(id)}`),
    getPublicResource<Product[]>(`/products?brand=${encodeURIComponent(id)}&limit=40`),
  ]);
  const brand = brandResponse?.data;
  const products = productsResponse?.data;

  if (brandResponse && !brand) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Brand not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This brand may have been removed or the link may be incorrect.</p>
        <Link href="/brands" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Back to Brands</Link>
      </div>
    );
  }

  if (!brand) {
    return (
      <div role="alert" className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Brand details are unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">We couldn’t reach the catalog service. Please try again later.</p>
        <Link href="/brands" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Back to Brands</Link>
      </div>
    );
  }

  return (
    <div>
      <CatalogHero eyebrow={brand.name} title={brand.name} description={`Explore products from ${brand.name}`} tone="purple" />
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">
        <section className="mb-8 flex flex-col items-center gap-5 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:p-7">
          <div className="relative flex h-32 w-full max-w-56 items-center justify-center overflow-hidden rounded-xl bg-muted/30 p-4 sm:h-36">
            {brand.image ? <Image src={brand.image} alt={`${brand.name} logo`} fill sizes="224px" className="object-contain p-4" unoptimized /> : <span className="text-center text-2xl font-extrabold">{brand.name}</span>}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold">{brand.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Discover the available products from this brand.</p>
            {typeof products?.length === "number" && <p className="mt-3 text-xs font-semibold text-primary">{products.length} products available</p>}
          </div>
        </section>

        <section aria-labelledby="brand-products-heading">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div><h2 id="brand-products-heading" className="text-xl font-bold">{brand.name} Products</h2><p className="mt-1 text-sm text-muted-foreground">Browse the products in this collection</p></div>
            <Link href="/products" className="text-xs font-semibold text-primary hover:underline">All Products</Link>
          </div>
          {products ? products.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center"><PackageSearch className="mx-auto size-8 text-muted-foreground" aria-hidden="true" /><h3 className="mt-3 font-semibold">No products found</h3><p className="mt-1 text-sm text-muted-foreground">There are currently no products listed for this brand.</p></div>
          ) : (
            <div role="alert" className="rounded-xl border border-dashed border-border px-5 py-16 text-center"><h3 className="font-semibold">Products are unavailable</h3><p className="mt-2 text-sm text-muted-foreground">The brand loaded, but its products could not be retrieved. Please try again later.</p></div>
          )}
        </section>
      </div>
    </div>
  );
}
