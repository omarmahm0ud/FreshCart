import Image from "next/image";
import Link from "next/link";
import { Eye, Star } from "lucide-react";
import { WishlistButton } from "@/components/commerce/wishlist-button";
import { ProductCardCartButton } from "@/components/products/product-card-cart-button";
import type { Product } from "@/types/catalog";

type ProductCardProps = { product: Product; variant?: "default" | "catalog" };

export function ProductCard({ product, variant = "default" }: ProductCardProps) {
  const image = product.imageCover || product.images?.[0];
  const hasDiscount = typeof product.priceAfterDiscount === "number" && product.priceAfterDiscount < product.price;
  const catalog = variant === "catalog";

  return (
    <article className={`group relative flex min-w-0 flex-col rounded-xl border border-border bg-card transition-shadow hover:shadow-md ${catalog ? "p-2.5 sm:p-3" : "p-3 sm:p-4"}`}>
      <Link href={`/products/${product._id}`} className={`relative block overflow-hidden rounded-lg bg-muted/40 ${catalog ? "aspect-[4/5]" : "aspect-square"}`} aria-label={`View ${product.title}`}>
        {image ? (
          <Image src={image} alt={product.title} fill sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 18vw" className="object-contain p-2 transition-transform duration-300 group-hover:scale-105" unoptimized />
        ) : (
          <span className="flex h-full items-center justify-center text-xs text-muted-foreground">Image unavailable</span>
        )}
      </Link>
      {hasDiscount && <span className="absolute left-3 top-3 rounded-sm bg-red-500 px-1.5 py-1 text-[9px] font-semibold text-white">-{Math.round((1 - product.priceAfterDiscount! / product.price) * 100)}%</span>}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5">
        <WishlistButton productId={product._id} className="grid size-7 place-items-center rounded-full bg-background/95 text-muted-foreground shadow-sm transition hover:text-red-500" />
        {catalog && (
          <Link href={`/products/${product._id}`} aria-label={`View ${product.title}`} title="View product" className="grid size-7 place-items-center rounded-full bg-background/95 text-muted-foreground shadow-sm transition hover:text-primary">
            <Eye className="size-3.5" />
          </Link>
        )}
      </div>
      <div className="mt-2.5 flex flex-1 flex-col">
        {product.category?.name && <p className="truncate text-[10px] text-muted-foreground">{product.category.name}</p>}
        <Link href={`/products/${product._id}`} className={`mt-1 line-clamp-2 font-medium leading-4 hover:text-primary ${catalog ? "min-h-8 text-xs" : "min-h-10 text-sm leading-5"}`}>{product.title}</Link>
        <div className="mt-1.5 flex items-center gap-1 text-amber-500">
          <Star className="size-3 fill-current" />
          <span className="text-[10px] font-medium text-foreground">{typeof product.ratingsAverage === "number" ? product.ratingsAverage.toFixed(1) : "—"}</span>
          {typeof product.ratingsQuantity === "number" && <span className="text-[10px] text-muted-foreground">({product.ratingsQuantity})</span>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
            <span className={`${catalog ? "text-xs" : "text-sm"} font-bold text-foreground`}>{(hasDiscount ? product.priceAfterDiscount! : product.price).toLocaleString("en-EG")} EGP</span>
            {hasDiscount && <span className="text-[10px] text-muted-foreground line-through">{product.price.toLocaleString("en-EG")} EGP</span>}
          </div>
          {catalog && <ProductCardCartButton productId={product._id} />}
        </div>
      </div>
    </article>
  );
}
