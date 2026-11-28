"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { useSession } from "next-auth/react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { clearCart, fetchCart } from "@/lib/store/features/cart/cart-slice";
import { clearWishlist, fetchWishlist } from "@/lib/store/features/wishlist/wishlist-slice";

export function HeaderCommerceActions() {
  const { status } = useSession();
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const cartStatus = useAppSelector((state) => state.cart.status);
  const wishlistProducts = useAppSelector((state) => state.wishlist.products);
  const wishlistStatus = useAppSelector((state) => state.wishlist.status);

  useEffect(() => {
    if (status === "authenticated") {
      if (cartStatus === "idle") void dispatch(fetchCart());
      if (wishlistStatus === "idle") void dispatch(fetchWishlist());
      return;
    }

    if (status === "unauthenticated") {
      dispatch(clearCart());
      dispatch(clearWishlist());
    }
  }, [status, cartStatus, wishlistStatus, dispatch]);

  const cartCount = cart?.items.reduce((total, item) => total + Math.max(0, item.count), 0) ?? 0;
  const wishlistCount = wishlistProducts.length;

  return (
    <div className="hidden shrink-0 items-center gap-4 text-slate-500 md:flex">
      <Link href="/wishlist" aria-label={`Wishlist${status === "authenticated" ? `, ${wishlistCount} products` : ""}`} className="relative transition hover:text-[#16a34a]">
        <Heart className="size-[19px]" />
        {status === "authenticated" && wishlistCount > 0 && <span aria-hidden="true" className="absolute -right-2 -top-2 flex min-w-[17px] h-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white">{wishlistCount > 99 ? "99+" : wishlistCount}</span>}
      </Link>
      <Link href="/cart" aria-label={`Shopping cart${status === "authenticated" ? `, ${cartCount} items` : ""}`} className="relative transition hover:text-[#16a34a]">
        <ShoppingCart className="size-[20px] fill-current" />
        {status === "authenticated" && cartCount > 0 && <span aria-hidden="true" className="absolute -right-2 -top-2 flex min-w-[17px] h-[17px] items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-semibold leading-none text-white">{cartCount > 99 ? "99+" : cartCount}</span>}
      </Link>
    </div>
  );
}
