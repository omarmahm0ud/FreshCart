"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { fetchWishlist } from "@/lib/store/features/wishlist/wishlist-slice";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";

type Props = { productId: string; initialActive?: boolean; className?: string; label?: string };

export function WishlistButton({ productId, initialActive = false, className = "", label }: Props) {
  const { status: sessionStatus } = useSession();
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.wishlist.products);
  const wishlistStatus = useAppSelector((state) => state.wishlist.status);
  const active = products.some((product) => product._id === productId) || (wishlistStatus !== "succeeded" && initialActive);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (sessionStatus === "authenticated" && wishlistStatus === "idle") {
      void dispatch(fetchWishlist());
    }
  }, [dispatch, sessionStatus, wishlistStatus]);

  async function toggle() {
    if (sessionStatus !== "authenticated") {
      router.push("/login");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(active ? `/api/commerce/wishlist/${encodeURIComponent(productId)}` : "/api/commerce/wishlist", {
        method: active ? "DELETE" : "POST",
        ...(active ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok) {
        const text = typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string" ? payload.message : "Wishlist update failed.";
        throw new Error(text);
      }
      await dispatch(fetchWishlist()).unwrap();
      router.refresh();
    } catch (error) {
      const isConditionRejection = typeof error === "object" && error !== null && "name" in error && error.name === "ConditionError";
      if (!isConditionRejection) setMessage(error instanceof Error ? error.message : "Wishlist update failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-center">
      <button type="button" onClick={toggle} disabled={busy || sessionStatus === "loading" || wishlistStatus === "loading"} aria-label={active ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={active} title={active ? "Remove from wishlist" : "Add to wishlist"} className={className || "absolute right-5 top-5 grid size-8 place-items-center rounded-full bg-background/90 text-muted-foreground shadow-sm transition hover:text-red-500 disabled:opacity-50"}>
        <Heart className={`size-4 ${active ? "fill-red-500 text-red-500" : ""}`} />{label && <span>{active ? "Remove from Wishlist" : label}</span>}
      </button>
      {message && <span role="status" className="sr-only">{message}</span>}
    </span>
  );
}
