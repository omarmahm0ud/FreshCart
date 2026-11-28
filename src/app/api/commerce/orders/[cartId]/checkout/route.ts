import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

type Context = { params: Promise<{ cartId: string }> };

export async function POST(request: Request, { params }: Context) {
  const { cartId } = await params;
  if (!/^[a-f\d]{24}$/i.test(cartId)) {
    return NextResponse.json({ message: "A valid cart ID is required." }, { status: 400 });
  }
  const body: unknown = await request.json().catch(() => null);
  const input = typeof body === "object" && body !== null && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const address = input.shippingAddress;
  if (typeof address !== "object" || address === null || Array.isArray(address)) {
    return NextResponse.json({ message: "Shipping address is required." }, { status: 400 });
  }
  const value = address as Record<string, unknown>;
  if (["details", "phone", "city"].some((key) => typeof value[key] !== "string" || !(value[key] as string).trim())) {
    return NextResponse.json({ message: "City, street address, and phone number are required." }, { status: 400 });
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return NextResponse.json({ message: "Online checkout is not configured. Set NEXT_PUBLIC_SITE_URL to the public application URL." }, { status: 503 });
  }
  let origin: string;
  try { origin = new URL(siteUrl).origin; }
  catch { return NextResponse.json({ message: "NEXT_PUBLIC_SITE_URL is invalid." }, { status: 500 }); }

  const shippingAddress = {
    details: (value.details as string).trim(),
    phone: (value.phone as string).trim(),
    city: (value.city as string).trim(),
    ...(typeof value.postalCode === "string" && value.postalCode.trim() ? { postalCode: value.postalCode.trim() } : {}),
  };
  return forwardCommerceRequest(`/api/v1/orders/checkout-session/${encodeURIComponent(cartId)}?url=${encodeURIComponent(origin)}`, "POST", { shippingAddress });
}
