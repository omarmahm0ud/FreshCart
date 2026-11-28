import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { getPublicResource } from "@/lib/api";
import { ProductDetailsActions } from "@/components/products/product-details-actions";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductDetailsTabs } from "@/components/products/product-details-tabs";
import { RelatedProductsCarousel } from "@/components/products/related-products-carousel";
import type { Product } from "@/types/catalog";

type ProductDetails = Product & { description?: string; sold?: number };
type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const response = await getPublicResource<ProductDetails>(`/products/${encodeURIComponent(id)}`);
  return {
    title: response?.data?.title ?? "Product Details",
    description: response?.data?.description ?? "Explore product details at FreshCart.",
  };
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const response = await getPublicResource<ProductDetails>(`/products/${encodeURIComponent(id)}`);
  const product = response?.data;

  if (response && !product) notFound();
  if (!response) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Product details are unavailable</h1>
        <p className="mt-3 text-sm text-muted-foreground">We couldn’t load this product right now. Please try again later.</p>
        <Link href="/products" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white">Back to All Products</Link>
      </div>
    );
  }
  if (!product) notFound();
  const stock = product.quantity ?? 0;

  const relatedResponse = await getPublicResource<Product[]>("/products?limit=6");
  const relatedProducts = (relatedResponse?.data ?? [])
    .filter((item) => item._id !== product._id)
    .slice(0, 5);
  const images = product.images?.length ? product.images : product.imageCover ? [product.imageCover] : [];
  const hasDiscount = typeof product.priceAfterDiscount === "number" && product.priceAfterDiscount < product.price;
  const price = hasDiscount ? product.priceAfterDiscount! : product.price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-9">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="size-3" aria-hidden="true" />
        {product.category?.name && <><Link href="/categories" className="hover:text-primary">{product.category.name}</Link><ChevronRight className="size-3" aria-hidden="true" /></>}
        <span aria-current="page" className="max-w-[60vw] truncate font-medium text-foreground">{product.title}</span>
      </nav>

      <section className="grid items-start gap-5 lg:grid-cols-[minmax(250px,0.72fr)_minmax(0,2fr)] lg:gap-5">
        <ProductGallery title={product.title} images={images} discount={hasDiscount ? Math.round((1 - price / product.price) * 100) : undefined} />

        <div className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {product.category?.name && <span>{product.category.name}</span>}
            {product.brand?.name && <><span aria-hidden="true">•</span><span>{product.brand.name}</span></>}
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{product.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1 text-amber-500"><Star className="size-4 fill-current" /><strong className="text-foreground">{typeof product.ratingsAverage === "number" ? product.ratingsAverage.toFixed(1) : "—"}</strong></span>
            <span className="text-muted-foreground">({product.ratingsQuantity ?? 0} reviews)</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-foreground">{price.toLocaleString("en-EG")} EGP</span>
            {hasDiscount && <span className="text-base text-muted-foreground line-through">{product.price.toLocaleString("en-EG")} EGP</span>}
          </div>
          <p className={`mt-3 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${stock > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
            <span className={`size-1.5 rounded-full ${stock > 0 ? "bg-emerald-500" : "bg-red-500"}`} />
            {stock > 0 ? "In Stock" : "Out of Stock"}
          </p>
          {product.description && <p className="mt-5 max-w-2xl text-sm leading-7 text-muted-foreground">{product.description}</p>}

          <ProductDetailsActions productId={product._id} unitPrice={price} stock={stock} />

          <div className="mt-7 grid grid-cols-3 divide-x divide-border rounded-xl border border-border py-4">
            {[{ title: "Free Delivery", detail: "Orders over 500 EGP" }, { title: "30 Days Return", detail: "Money back" }, { title: "Secure Payment", detail: "100% Protected" }].map((item) => (
              <div key={item.title} className="px-2 text-center"><p className="text-[11px] font-bold text-foreground sm:text-xs">{item.title}</p><p className="mt-1 text-[10px] text-muted-foreground sm:text-xs">{item.detail}</p></div>
            ))}
          </div>
        </div>
      </section>

      <ProductDetailsTabs product={product} />

      <RelatedProductsCarousel products={relatedProducts} />
    </div>
  );
}
