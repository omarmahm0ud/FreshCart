import { NextResponse } from "next/server";
import { requestAuthApi } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const email = body && typeof body === "object" ? (body as Record<string, unknown>).email : null;
  if (typeof email !== "string" || !email.trim()) {
    return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
  }
  const result = await requestAuthApi("/auth/forgotPasswords", { email: email.trim() });
  return NextResponse.json({ message: result.message }, { status: result.ok ? 200 : 400 });
}
