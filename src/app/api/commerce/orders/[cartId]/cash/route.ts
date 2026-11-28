import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

type Context = { params: Promise<{ cartId: string }> };

export async function POST(request: Request, { params }: Context) {
  const { cartId } = await params;
  if (!/^[a-f\d]{24}$/i.test(cartId)) {
    return NextResponse.json({ message: "A valid cart ID is required." }, { status: 400 });
  }

  const body: unknown = await request.json().catch(() => null);
  const address = typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>).shippingAddress
    : null;
  if (typeof address !== "object" || address === null || Array.isArray(address)) {
    return NextResponse.json({ message: "Shipping address is required." }, { status: 400 });
  }
  const value = address as Record<string, unknown>;
  if (["details", "phone", "city"].some((key) => typeof value[key] !== "string" || !(value[key] as string).trim())) {
    return NextResponse.json({ message: "City, street address, and phone number are required." }, { status: 400 });
  }
  const shippingAddress = {
    details: (value.details as string).trim(),
    phone: (value.phone as string).trim(),
    city: (value.city as string).trim(),
    ...(typeof value.postalCode === "string" && value.postalCode.trim() ? { postalCode: value.postalCode.trim() } : {}),
  };
  return forwardCommerceRequest(`/api/v2/orders/${encodeURIComponent(cartId)}`, "POST", { shippingAddress });
}
