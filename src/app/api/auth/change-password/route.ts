import { NextResponse } from "next/server";
import { getAuthToken } from "@/lib/auth-session";

const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export async function PUT(request: Request) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ message: "Please sign in to change your password." }, { status: 401 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { currentPassword, password, rePassword } = body as Record<string, unknown>;
  if ([currentPassword, password, rePassword].some((value) => typeof value !== "string" || !value)) {
    return NextResponse.json({ message: "Please complete all password fields." }, { status: 400 });
  }
  if (password !== rePassword) {
    return NextResponse.json({ message: "New passwords do not match." }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users/changeMyPassword`, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        token,
      },
      body: JSON.stringify({ currentPassword, password, rePassword }),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const message =
      payload && typeof payload === "object" && "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : response.ok
          ? "Password updated successfully."
          : "Unable to update your password.";

    return NextResponse.json({ message }, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: "We could not connect to the service. Please try again." },
      { status: 503 },
    );
  }
}
