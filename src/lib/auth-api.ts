export type AuthResult = { ok: boolean; message: string; token?: string };

export async function requestAuthApi(
  path: string,
  body: Record<string, string>,
  method: "POST" | "PUT" = "POST",
): Promise<AuthResult> {
  try {
    const response = await fetch(`https://ecommerce.routemisr.com/api/v1${path}`, {
      method,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const data = typeof payload === "object" && payload !== null && !Array.isArray(payload)
      ? payload as Record<string, unknown>
      : {};
    const token = typeof data.token === "string" ? data.token : undefined;
    const message = typeof data.message === "string" ? data.message : "";
    if (!response.ok) return { ok: false, message: message || "The request could not be completed." };
    return { ok: true, message: message || "Request completed successfully.", token };
  } catch {
    return { ok: false, message: "We could not connect to the service. Please try again." };
  }
}
