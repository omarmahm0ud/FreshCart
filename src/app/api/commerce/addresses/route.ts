import { forwardCommerceRequest } from "@/lib/commerce-proxy";

export async function GET() {
  return forwardCommerceRequest("/api/v1/addresses", "GET");
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ message: "Invalid address details." }, { status: 400 });
  }
  const { name, details, phone, city } = body as Record<string, unknown>;
  if ([name, details, phone, city].some((value) => typeof value !== "string" || !value.trim())) {
    return Response.json({ message: "Please complete all address fields." }, { status: 400 });
  }
  return forwardCommerceRequest("/api/v1/addresses", "POST", {
    name: (name as string).trim(), details: (details as string).trim(),
    phone: (phone as string).trim(), city: (city as string).trim(),
  });
}
