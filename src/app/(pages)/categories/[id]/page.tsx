import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Layers3, PackageSearch } from "lucide-react";
import { CatalogHero } from "@/components/catalog/catalog-hero";
import { ProductCard } from "@/components/products/product-card";
import { getPublicResource } from "@/lib/api";
import type { Category, Product, Subcategory } from "@/types/catalog";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const response = await getPublicResource<Category>(`/categories/${encodeURIComponent(id)}`);
  return {
    title: response?.data?.name ? `${response.data.name} Products` : "Category Details",
    description: response?.data?.name ? `Browse products in ${response.data.name} at FreshCart.` : "Browse FreshCart product categories.",
  };
}

export default async function CategoryDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const [categoryResponse, subcategoriesResponse, productsResponse] = await Promise.all([
    getPublicResource<Category>(`/categories/${encodeURIComponent(id)}`),
    getPublicResource<Subcategory[]>(`/categories/${encodeURIComponent(id)}/subcategories`),
    getPublicResource<Product[]>(`/products?category%5Bin%5D=${encodeURIComponent(id)}&limit=40`),
  ]);
  const category = categoryResponse?.data;
  const subcategories = subcategoriesResponse?.data;
  const products = productsResponse?.data;

  if (categoryResponse && !category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This category may have been removed or the link may be incorrect.</p>
        <Link href="/categories" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Back to Categories</Link>
      </div>
    );
  }

  if (!category) {
    return (
      <div role="alert" className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Category details are unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">We couldn’t reach the catalog service. Please try again later.</p>
        <Link href="/categories" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Back to Categories</Link>
      </div>
    );
  }

  return (
    <div>
      <CatalogHero eyebrow={category.name} title={category.name} description={`Explore products in ${category.name}`} />
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9">

        <section className="mb-8 flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-7">
          <div className="relative aspect-[4/3] w-full max-w-64 overflow-hidden rounded-xl bg-muted/30">
            {category.image ? <Image src={category.image} alt={category.name} fill sizes="256px" className="object-cover" unoptimized /> : <span className="flex h-full items-center justify-center"><Layers3 className="size-12 text-muted-foreground/50" aria-hidden="true" /></span>}
          </div>
          <div><h2 className="text-xl font-bold">{category.name}</h2><p className="mt-1 text-sm text-muted-foreground">Browse products and subcategories in this department.</p></div>
        </section>

        {subcategoriesResponse && subcategories?.length ? (
          <section aria-labelledby="subcategories-heading" className="mb-9">
            <h2 id="subcategories-heading" className="mb-4 text-xl font-bold">Browse Subcategories</h2>
            <div className="flex flex-wrap gap-2">{subcategories.map((subcategory) => <span key={subcategory._id} className="rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground">{subcategory.name}</span>)}</div>
          </section>
        ) : null}

        <section aria-labelledby="category-products-heading">
          <div className="mb-5 flex items-end justify-between gap-3"><div><h2 id="category-products-heading" className="text-xl font-bold">{category.name} Products</h2><p className="mt-1 text-sm text-muted-foreground">Products available in this category</p></div><Link href="/products" className="text-xs font-semibold text-primary hover:underline">All Products</Link></div>
          {products ? products.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>
          ) : (
            <div className="rounded-xl border border-dashed border-border px-5 py-16 text-center"><PackageSearch className="mx-auto size-8 text-muted-foreground" aria-hidden="true" /><h3 className="mt-3 font-semibold">No products found</h3><p className="mt-1 text-sm text-muted-foreground">There are currently no products listed in this category.</p></div>
          ) : (
            <div role="alert" className="rounded-xl border border-dashed border-border px-5 py-16 text-center"><h3 className="font-semibold">Products are unavailable</h3><p className="mt-2 text-sm text-muted-foreground">The category loaded, but its products could not be retrieved. Please try again later.</p></div>
          )}
        </section>
      </div>
    </div>
  );
}
