import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "@/lib/store/features/cart/cart-slice";
import wishlistReducer from "@/lib/store/features/wishlist/wishlist-slice";

export const makeStore = () => configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
  },
});

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
