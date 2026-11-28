import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

export async function GET() {
  return forwardCommerceRequest("/api/v2/cart", "GET");
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body) || typeof (body as Record<string, unknown>).productId !== "string") {
    return NextResponse.json({ message: "A valid productId is required." }, { status: 400 });
  }
  return forwardCommerceRequest("/api/v2/cart", "POST", { productId: (body as { productId: string }).productId });
}

export async function DELETE() {
  return forwardCommerceRequest("/api/v2/cart", "DELETE");
}
