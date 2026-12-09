import { createContext, useCallback, useContext, useEffect, useState } from "react";
import PropTypes from "prop-types";

const CartContext = createContext();
const CART_STORAGE_KEY = "store-cart-items";

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item) =>
      item && typeof item.id === "string" && Number.isSafeInteger(item.quantity) && item.quantity > 0,
    );
  } catch {
    localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(readCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    const syncCart = (event) => {
      if (event.key !== CART_STORAGE_KEY) return;
      setCartItems(readCart());
    };
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  const addToCart = (product) => {
    const id = String(product.id ?? product._id ?? "");
    if (!id) return;
    setCartItems((current) => {
      const existing = current.find((item) => item.id === id);
      return existing
        ? current.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, id, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((current) => current.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, change) => {
    setCartItems((current) => current.map((item) => {
      if (item.id !== productId) return item;
      const quantity = item.quantity + change;
      return quantity > 0 ? { ...item, quantity } : item;
    }));
  };

  const clearCart = useCallback(() => setCartItems([]), []);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}
CartProvider.propTypes = { children: PropTypes.node.isRequired };

export function useCart() {
  return useContext(CartContext);
}
