"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { ProductCard } from "@/components/products/product-card";
import type { Product } from "@/types/catalog";

type Props = { products: Product[] };

export function RelatedProductsCarousel({ products }: Props) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);

  if (!products.length) return null;

  return (
    <section className="mt-12 border-t border-border pt-8">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="border-l-4 border-primary pl-3 text-xl font-bold">You May Also Like</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => swiper?.slidePrev()} aria-label="Previous recommended products" className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={() => swiper?.slideNext()} aria-label="Next recommended products" className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-foreground transition hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <Swiper
        onSwiper={setSwiper}
        slidesPerView={2}
        rewind
        spaceBetween={12}
        breakpoints={{ 640: { slidesPerView: 3, spaceBetween: 16 }, 1024: { slidesPerView: 5, spaceBetween: 16 } }}
        className="freshcart-related-swiper"
      >
        {products.map((product) => (
          <SwiperSlide key={product._id} className="!h-auto">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
