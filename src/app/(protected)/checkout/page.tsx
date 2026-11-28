import type { Metadata } from "next";
import { CheckoutView } from "@/components/commerce/checkout-view";

export const metadata: Metadata = { title: "Checkout | FreshCart" };
export default function CheckoutPage() { return <CheckoutView />; }
