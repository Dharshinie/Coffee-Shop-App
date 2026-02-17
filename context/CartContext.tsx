import React, { createContext, useContext, useState, useMemo, ReactNode, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { apiRequest, getApiUrl } from "@/lib/query-client";
import { fetch } from "expo/fetch";

interface CartProduct {
  id: number;
  name: string;
  price: string;
  image: string | null;
  category: string;
}

interface CartItemType {
  id: number;
  productId: number;
  quantity: number;
  size: string;
  product: CartProduct;
}

interface CartContextValue {
  cartItems: CartItemType[];
  cartCount: number;
  sessionId: string;
  isLoading: boolean;
  addToCart: (productId: number, quantity: number, size: string) => Promise<void>;
  updateQuantity: (id: number, quantity: number) => Promise<void>;
  removeItem: (id: number) => Promise<void>;
  refreshCart: () => Promise<void>;
  checkout: (subtotal: string, deliveryFee: string, tax: string, total: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initSession();
  }, []);

  const initSession = async () => {
    try {
      let stored = await AsyncStorage.getItem("coffee_session_id");
      if (!stored) {
        stored = Crypto.randomUUID();
        await AsyncStorage.setItem("coffee_session_id", stored);
      }
      setSessionId(stored);
      await fetchCart(stored);
    } catch {
      const fallback = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      setSessionId(fallback);
      setIsLoading(false);
    }
  };

  const fetchCart = async (sid: string) => {
    try {
      const baseUrl = getApiUrl();
      const url = new URL(`/api/cart/${sid}`, baseUrl);
      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setCartItems(data);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCart = async () => {
    if (sessionId) {
      await fetchCart(sessionId);
    }
  };

  const addToCart = async (productId: number, quantity: number, size: string) => {
    try {
      await apiRequest("POST", "/api/cart", { sessionId, productId, quantity, size });
      await refreshCart();
    } catch (e) {
      console.error("Add to cart failed:", e);
    }
  };

  const updateQuantity = async (id: number, quantity: number) => {
    try {
      await apiRequest("PUT", `/api/cart/${id}`, { quantity });
      await refreshCart();
    } catch (e) {
      console.error("Update quantity failed:", e);
    }
  };

  const removeItem = async (id: number) => {
    try {
      await apiRequest("DELETE", `/api/cart/${id}`);
      await refreshCart();
    } catch (e) {
      console.error("Remove item failed:", e);
    }
  };

  const checkout = async (subtotal: string, deliveryFee: string, tax: string, total: string) => {
    try {
      const items = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        price: item.product.price,
      }));
      await apiRequest("POST", "/api/orders", {
        sessionId,
        subtotal,
        deliveryFee,
        tax,
        total,
        items,
      });
      await refreshCart();
    } catch (e) {
      console.error("Checkout failed:", e);
    }
  };

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      sessionId,
      isLoading,
      addToCart,
      updateQuantity,
      removeItem,
      refreshCart,
      checkout,
    }),
    [cartItems, cartCount, sessionId, isLoading],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
