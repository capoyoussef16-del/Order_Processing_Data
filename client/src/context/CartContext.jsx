import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useLocation } from 'react-router-dom';
import * as cartService from '../services/cartService';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const refreshCart = useCallback(async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (!token || user?.role !== 'customer') {
      setCart([]);
      return;
    }

    setLoading(true);

    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch (err) {
      setCart([]);

      if (err.message.includes('token')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart, location.pathname]);

  const addItem = async (bookId, quantity = 1) => {
    const result = await cartService.addToCart(bookId, quantity);
    await refreshCart();
    return result;
  };

  const updateItem = async (bookId, quantity) => {
    const result = await cartService.updateCartItem(bookId, quantity);
    await refreshCart();
    return result;
  };

  const removeItem = async (bookId) => {
    const result = await cartService.removeCartItem(bookId);
    await refreshCart();
    return result;
  };

  const clearCart = async () => {
    await cartService.clearCart();
    setCart([]);
  };

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        loading,
        refreshCart,
        addItem,
        updateItem,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}