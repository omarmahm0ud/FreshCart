import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

export async function GET() {
  return forwardCommerceRequest("/api/v1/wishlist", "GET");
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body) || typeof (body as Record<string, unknown>).productId !== "string") {
    return NextResponse.json({ message: "A valid productId is required." }, { status: 400 });
  }
  return forwardCommerceRequest("/api/v1/wishlist", "POST", { productId: (body as { productId: string }).productId });
}
