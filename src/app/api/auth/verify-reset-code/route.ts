import { NextResponse } from "next/server";
import { requestAuthApi } from "@/lib/auth-session";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const resetCode =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).resetCode
      : null;

  if (typeof resetCode !== "string" || !/^\d{6}$/.test(resetCode.trim())) {
    return NextResponse.json(
      { message: "Please enter the 6-digit verification code." },
      { status: 400 },
    );
  }

  const result = await requestAuthApi("/auth/verifyResetCode", {
    resetCode: resetCode.trim(),
  });

  return NextResponse.json(
    { message: result.message },
    { status: result.ok ? 200 : 400 },
  );
}
