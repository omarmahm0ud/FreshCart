"use client";

import Image from "next/image";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Thumbs } from "swiper/modules";
import type { Swiper as SwiperInstance } from "swiper";

type Props = { title: string; images: string[]; discount?: number };

export function ProductGallery({ title, images, discount }: Props) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperInstance | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const usableThumbs = thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null;

  if (!images.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-2xl border border-border bg-white text-sm text-muted-foreground">
        Image unavailable
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="relative aspect-[4/5] min-w-0 overflow-hidden rounded-xl border border-border bg-white">
        <Swiper
          modules={[Thumbs]}
          thumbs={{ swiper: usableThumbs }}
          onSlideChange={(swiper) => setActiveImage(swiper.activeIndex)}
          initialSlide={activeImage}
          className="freshcart-product-main h-full w-full"
        >
          {images.map((image, index) => (
            <SwiperSlide key={`${image}-main-${index}`} className="relative h-full w-full">
              <Image src={image} alt={`${title} image ${index + 1}`} fill priority={index === 0} sizes="(max-width: 1024px) 90vw, 30vw" className="object-contain p-4 sm:p-6" unoptimized />
            </SwiperSlide>
          ))}
        </Swiper>
        {typeof discount === "number" && discount > 0 && <span className="absolute left-3 top-3 z-10 rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-600">-{discount}%</span>}
      </div>

      {images.length > 1 && (
        <Swiper
          onSwiper={setThumbsSwiper}
          direction="horizontal"
          slidesPerView="auto"
          spaceBetween={8}
          watchSlidesProgress
          className="freshcart-product-thumbs w-full min-w-0"
        >
          {images.slice(0, 5).map((image, index) => (
            <SwiperSlide key={`${image}-${index}`} className="!h-[68px] !w-[68px]">
              <button
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`Show product image ${index + 1}`}
                aria-pressed={activeImage === index}
                className={`relative size-full overflow-hidden rounded-md border bg-white transition ${activeImage === index ? "border-slate-500 ring-1 ring-slate-500" : "border-border hover:border-primary/50"}`}
              >
                <Image src={image} alt={`${title} thumbnail ${index + 1}`} fill sizes="68px" className="object-contain p-1" unoptimized />
              </button>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
}
