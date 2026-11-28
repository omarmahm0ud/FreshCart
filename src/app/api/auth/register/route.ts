import { NextResponse } from "next/server";
import { requestAuthApi } from "@/lib/auth-api";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { name, email, password, rePassword, phone } = body as Record<string, unknown>;
  if ([name, email, password, rePassword, phone].some((value) => typeof value !== "string" || !value.trim())) {
    return NextResponse.json({ message: "Please complete all required fields." }, { status: 400 });
  }
  if (password !== rePassword) {
    return NextResponse.json({ message: "Passwords do not match." }, { status: 400 });
  }

  const result = await requestAuthApi("/auth/signup", {
    name: (name as string).trim(),
    email: (email as string).trim(),
    password: password as string,
    rePassword: rePassword as string,
    phone: (phone as string).trim(),
  });
  if (!result.ok) return NextResponse.json({ message: result.message }, { status: 400 });
  return NextResponse.json({ message: "Account created successfully." });
}
