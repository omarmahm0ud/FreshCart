import type { Metadata } from "next";
import { WishlistView } from "@/components/commerce/wishlist-view";

export const metadata: Metadata = { title: "My Wishlist | FreshCart" };
export default function WishlistPage() { return <WishlistView />; }
