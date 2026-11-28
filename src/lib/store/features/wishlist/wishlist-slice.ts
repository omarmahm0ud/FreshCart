import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Product } from "@/types/catalog";

type WishlistProduct = Product & { _id: string };
type ApiFailure = { status: number; message: string };
type WishlistSliceState = { products: WishlistProduct[]; status: "idle" | "loading" | "succeeded" | "failed"; error: string | null };

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function parseWishlist(value: unknown): WishlistProduct[] | null {
  const data = record(value)?.data;
  if (!Array.isArray(data)) return null;
  return data.flatMap((entry) => {
    const candidate = record(entry);
    const product = record(candidate?.product) ?? candidate;
    if (typeof product?._id !== "string" || typeof product.title !== "string" || typeof product.price !== "number") return [];
    return [product as WishlistProduct];
  });
}

export const fetchWishlist = createAsyncThunk<WishlistProduct[], void, { rejectValue: ApiFailure }>(
  "wishlist/fetchWishlist",
  async (_, { rejectWithValue }) => {
    const response = await fetch("/api/commerce/wishlist", { cache: "no-store" });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const message = record(payload)?.message;
      return rejectWithValue({ status: response.status, message: typeof message === "string" ? message : "We couldn’t load your wishlist." });
    }
    const parsed = parseWishlist(payload);
    if (!parsed) return rejectWithValue({ status: 502, message: "The wishlist response format is not recognized yet." });
    return parsed;
  },
  { condition: (_, { getState }) => (getState() as { wishlist: WishlistSliceState }).wishlist.status !== "loading" },
);

const initialState: WishlistSliceState = { products: [], status: "idle", error: null };
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist(state) { state.products = []; state.status = "idle"; state.error = null; },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchWishlist.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchWishlist.fulfilled, (state, action) => { state.products = action.payload; state.status = "succeeded"; })
      .addCase(fetchWishlist.rejected, (state, action) => {
        if (action.meta.condition) return;
        state.status = "failed";
        state.error = action.payload?.message ?? action.error.message ?? "We couldn’t load your wishlist.";
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
