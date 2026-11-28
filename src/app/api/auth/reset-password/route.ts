import { NextResponse } from "next/server";
import { requestAuthApi } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }
  const { email, newPassword } = body as Record<string, unknown>;
  if (typeof email !== "string" || typeof newPassword !== "string" || !email.trim() || !newPassword) {
    return NextResponse.json({ message: "Email and new password are required." }, { status: 400 });
  }
  const result = await requestAuthApi("/auth/resetPassword", { email: email.trim(), newPassword }, "PUT");
  return NextResponse.json({ message: result.message }, { status: result.ok ? 200 : 400 });
}
