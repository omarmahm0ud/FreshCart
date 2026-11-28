import { redirect } from "next/navigation";

// The commerce API's observed Stripe return path is /allorders.
// Keep this compatibility route mapped to the project's canonical Orders page.
export default function AllOrdersCompatibilityPage() {
  redirect("/orders");
}
