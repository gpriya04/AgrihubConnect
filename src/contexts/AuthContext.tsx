import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { User, UserRole, CartItem, Product } from '@/lib/types';
import { useStore } from '@/contexts/StoreContext';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  register: (email: string, password: string, name: string, role: UserRole, phone?: string) => User | null;
  cart: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { users, addUser } = useStore();
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Sync current user with store updates (e.g. if user is deleted or updated)
  useEffect(() => {
    if (user) {
      const found = users.find(u => u.id === user.id);
      if (found) {
        setUser(found); // Update with latest details
      } else {
        setUser(null); // User was deleted
      }
    }
  }, [users, user?.id]);

  const login = useCallback((email: string, _password: string): boolean => {
    const found = users.find((u) => u.email === email && u.isActive);
    if (found) {
      setUser(found);
      return true;
    }
    return false;
  }, [users]);

  const logout = useCallback(() => {
    setUser(null);
    setCart([]);
  }, []);

  const register = useCallback(
    (email: string, _password: string, name: string, role: UserRole, phone: string = ''): User | null => {
      // Check if email already exists
      if (users.some(u => u.email === email)) {
        return null;
      }

      const newUser: User = {
        id: `u-${Date.now()}`,
        email,
        phone,
        role,
        name,
        isVerified: true,
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      // Add to store
      addUser(newUser);
      setUser(newUser);
      return newUser;
    },
    [users, addUser]
  );

  const addToCart = useCallback((product: Product, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.pricePerUnit * item.quantity,
    0
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        register,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
