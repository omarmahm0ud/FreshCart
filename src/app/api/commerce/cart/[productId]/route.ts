import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

type Context = { params: Promise<{ productId: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { productId } = await params;
  const body: unknown = await request.json().catch(() => null);
  const count = typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>).count : undefined;
  if (!productId || typeof count !== "number" || !Number.isInteger(count) || count < 1) {
    return NextResponse.json({ message: "A valid productId and positive integer count are required." }, { status: 400 });
  }
  return forwardCommerceRequest(`/api/v2/cart/${encodeURIComponent(productId)}`, "PUT", { count });
}

export async function DELETE(_request: Request, { params }: Context) {
  const { productId } = await params;
  if (!productId) return NextResponse.json({ message: "A productId is required." }, { status: 400 });
  return forwardCommerceRequest(`/api/v2/cart/${encodeURIComponent(productId)}`, "DELETE");
}
