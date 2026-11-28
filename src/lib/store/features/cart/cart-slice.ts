import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

type CartProduct = { _id: string; title: string; imageCover?: string; price?: number; priceAfterDiscount?: number };
export type CartItem = { product: CartProduct; count: number; price?: number };
export type CartStateData = { items: CartItem[]; total?: number; cartId?: string };
type ApiFailure = { status: number; message: string };
type CartSliceState = { cart: CartStateData | null; status: "idle" | "loading" | "succeeded" | "failed"; error: string | null };

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function parseCart(value: unknown): CartStateData | null {
  const root = record(value);
  const data = record(root?.data) ?? root;
  if (!data) return null;
  const rawItems = Array.isArray(data.cartItems) ? data.cartItems : Array.isArray(data.products) ? data.products : null;
  if (!rawItems) return null;
  const items: CartItem[] = rawItems.flatMap((entry) => {
    const item = record(entry);
    const product = record(item?.product) ?? item;
    if (typeof product?._id !== "string" || typeof product.title !== "string") return [];
    return [{
      product: product as CartProduct,
      count: typeof item?.count === "number" ? item.count : 1,
      price: typeof item?.price === "number" ? item.price : undefined,
    }];
  });
  const nestedCart = record(data.cart);
  const cartId = typeof data._id === "string" ? data._id : typeof nestedCart?._id === "string" ? nestedCart._id : undefined;
  return { items, total: typeof data.totalCartPrice === "number" ? data.totalCartPrice : undefined, cartId };
}

export const fetchCart = createAsyncThunk<CartStateData, void, { rejectValue: ApiFailure }>(
  "cart/fetchCart",
  async (_, { rejectWithValue }) => {
    const response = await fetch("/api/commerce/cart", { cache: "no-store" });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const message = record(payload)?.message;
      return rejectWithValue({ status: response.status, message: typeof message === "string" ? message : "We couldn’t load your cart. Please try again." });
    }
    const parsed = parseCart(payload);
    if (!parsed) return rejectWithValue({ status: 502, message: "The cart response format is not recognized yet." });
    return parsed;
  },
  { condition: (_, { getState }) => (getState() as { cart: CartSliceState }).cart.status !== "loading" },
);

const initialState: CartSliceState = { cart: null, status: "idle", error: null };
const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart(state) { state.cart = null; state.status = "idle"; state.error = null; },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCart.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchCart.fulfilled, (state, action) => { state.cart = action.payload; state.status = "succeeded"; })
      .addCase(fetchCart.rejected, (state, action) => {
        if (action.meta.condition) return;
        state.status = "failed";
        state.error = action.payload?.message ?? action.error.message ?? "We couldn’t load your cart.";
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
