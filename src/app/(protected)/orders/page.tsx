import type { Metadata } from "next";
import { OrdersView } from "@/components/commerce/orders-view";

export const metadata: Metadata = { title: "My Orders | FreshCart" };
export default function OrdersPage() { return <OrdersView />; }
