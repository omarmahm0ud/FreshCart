import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth-session";

const API_BASE_URL = "https://ecommerce.routemisr.com";

export async function forwardCommerceRequest(
  path: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: Record<string, unknown>,
) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Please sign in to continue." }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        token,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    return NextResponse.json(payload ?? { message: "The service returned an empty response." }, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "The commerce service is temporarily unavailable. Please try again." },
      { status: 503 },
    );
  }
}
