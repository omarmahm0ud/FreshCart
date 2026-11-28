import { NextResponse } from "next/server";
import { forwardCommerceRequest } from "@/lib/commerce-proxy";

const API_BASE_URL = "https://ecommerce.routemisr.com";
const OBJECT_ID = /^[a-f\d]{24}$/i;
type RouteContext = { params: Promise<{ productId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { productId } = await params;
  if (!OBJECT_ID.test(productId)) {
    return NextResponse.json({ message: "A valid product ID is required." }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/products/${productId}/reviews`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    return NextResponse.json(payload ?? { message: "The reviews service returned an empty response." }, { status: response.status });
  } catch {
    return NextResponse.json({ message: "Reviews are temporarily unavailable. Please try again." }, { status: 503 });
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  const { productId } = await params;
  if (!OBJECT_ID.test(productId)) {
    return NextResponse.json({ message: "A valid product ID is required." }, { status: 400 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ message: "A review and rating are required." }, { status: 400 });
  }

  const values = body as Record<string, unknown>;
  const review = typeof values.review === "string" ? values.review.trim() : "";
  const rating = values.rating;
  if (!review || review.length > 1000 || typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ message: "Enter a review and choose a rating from 1 to 5." }, { status: 400 });
  }

  return forwardCommerceRequest(`/api/v1/products/${productId}/reviews`, "POST", { review, rating });
}
