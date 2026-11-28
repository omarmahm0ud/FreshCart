import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

type Context = { params: Promise<{ itemId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { itemId } = await params;
  if (!itemId) return NextResponse.json({ message: "A wishlist item id is required." }, { status: 400 });
  return forwardCommerceRequest(`/api/v1/wishlist/${encodeURIComponent(itemId)}`, "DELETE");
}
