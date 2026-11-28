import { forwardCommerceRequest } from "@/lib/commerce-proxy";

type Context = { params: Promise<{ addressId: string }> };

export async function DELETE(_request: Request, { params }: Context) {
  const { addressId } = await params;
  if (!/^[a-f\d]{24}$/i.test(addressId)) {
    return Response.json({ message: "Invalid address ID." }, { status: 400 });
  }
  return forwardCommerceRequest(`/api/v1/addresses/${addressId}`, "DELETE");
}
