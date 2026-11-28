import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

export async function PUT(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const couponName =
    typeof body === "object" && body !== null && !Array.isArray(body)
      ? (body as Record<string, unknown>).couponName
      : null;

  if (typeof couponName !== "string" || !couponName.trim()) {
    return NextResponse.json({ message: "Enter a valid coupon code." }, { status: 400 });
  }

  return forwardCommerceRequest("/api/v2/cart/applyCoupon", "PUT", {
    couponName: couponName.trim(),
  });
}
