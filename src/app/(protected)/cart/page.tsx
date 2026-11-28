import type { Metadata } from "next";
import { CartView } from "@/components/commerce/cart-view";

export const metadata: Metadata = { title: "Shopping Cart | FreshCart" };
export default function CartPage() { return <CartView />; }
