import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth-session";

const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export async function PUT(request: Request) {
  const token = await getAuthToken();
  if (!token) return NextResponse.json({ message: "Please sign in to update your profile." }, { status: 401 });
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ message: "Invalid profile details." }, { status: 400 });
  const { name, email, phone } = body as Record<string, unknown>;
  if ([name, email, phone].some((value) => typeof value !== "string" || !value.trim())) return NextResponse.json({ message: "Please provide your full name, email, and phone number." }, { status: 400 });
  try {
    const response = await fetch(`${API_BASE_URL}/users/updateMe/`, {
      method: "PUT",
      headers: { Accept: "application/json", "Content-Type": "application/json", token },
      body: JSON.stringify({ name: (name as string).trim(), email: (email as string).trim(), phone: (phone as string).trim() }),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const record = typeof payload === "object" && payload !== null && !Array.isArray(payload)
      ? payload as Record<string, unknown>
      : {};
    const upstreamMessage = typeof record.message === "string" ? record.message : "";
    const details = typeof record.errors === "string"
      ? record.errors
      : typeof record.errors === "object" && record.errors !== null
        ? Object.values(record.errors as Record<string, unknown>).filter((value): value is string => typeof value === "string").join(" ")
        : "";
    const backendRejected = ["fail", "error"].includes(upstreamMessage.trim().toLowerCase());
    const succeeded = response.ok && !backendRejected;
    const message = succeeded
      ? upstreamMessage && upstreamMessage !== "success" ? upstreamMessage : "Profile updated successfully."
      : [upstreamMessage || "Unable to update your profile.", details, `Backend HTTP ${response.status}`].filter(Boolean).join(" — ");
    const updatedName = typeof record.user === "object" && record.user !== null && "name" in record.user && typeof record.user.name === "string"
      ? record.user.name
      : undefined;
    return NextResponse.json({ message, ...(succeeded && updatedName ? { name: updatedName } : {}) }, { status: succeeded ? 200 : response.ok ? 502 : response.status });
  } catch {
    return NextResponse.json({ message: "We could not connect to the service. Please try again." }, { status: 503 });
  }
}
