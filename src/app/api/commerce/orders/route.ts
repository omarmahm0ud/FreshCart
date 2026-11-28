import { NextResponse } from "next/server";
import { getAuthToken, getVerifiedSession } from "@/lib/auth-session";

const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

function getVerifiedUserId(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as unknown;
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return null;
    const id = (payload as Record<string, unknown>).id;
    return typeof id === "string" && /^[a-f\d]{24}$/i.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const token = await getAuthToken();
  if (!token) return NextResponse.json({ message: "Please sign in to view your orders." }, { status: 401 });

  const session = await getVerifiedSession();
  if (session === "unauthenticated") return NextResponse.json({ message: "Your session has expired. Please sign in again." }, { status: 401 });
  if (session === "unavailable") return NextResponse.json({ message: "We could not verify your session. Please try again." }, { status: 503 });

  const userId = getVerifiedUserId(token);
  if (!userId) return NextResponse.json({ message: "The verified session does not contain a supported user ID." }, { status: 422 });

  try {
    // Postman documents this user-scoped route but hard-codes a sample ID.
    // The ID here comes only from the JWT after the backend verifyToken check.
    const response = await fetch(`${API_BASE_URL}/orders/user/${userId}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    return NextResponse.json(payload ?? { message: "The orders service returned an empty response." }, { status: response.status });
  } catch {
    return NextResponse.json({ message: "The orders service is temporarily unavailable." }, { status: 503 });
  }
}
