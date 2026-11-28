import { headers } from "next/headers";
import { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export const AUTH_COOKIE_NAME = "freshcart_session";
const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

export async function getAuthToken(): Promise<string | undefined> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const request = new NextRequest(`${protocol}://${host}/`, { headers: requestHeaders });
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    cookieName: AUTH_COOKIE_NAME,
    secureCookie: process.env.NODE_ENV === "production",
  });

  return typeof token?.backendToken === "string" ? token.backendToken : undefined;
}

export type VerifiedSession = "authenticated" | "unauthenticated" | "unavailable";

export async function getVerifiedSession(): Promise<VerifiedSession> {
  const token = await getAuthToken();
  if (!token) return "unauthenticated";

  try {
    const response = await fetch(`${API_BASE_URL}/auth/verifyToken`, {
      method: "GET",
      headers: { Accept: "application/json", token },
      cache: "no-store",
    });

    if (response.ok) return "authenticated";
    if (response.status === 401 || response.status === 403) return "unauthenticated";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}

export { requestAuthApi } from "@/lib/auth-api";
