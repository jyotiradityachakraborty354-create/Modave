/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AuthView } from './components/AuthView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { Footer } from './components/Footer';
import { Navbar, type ActiveRoute } from './components/Navbar';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { OrderHistoryView } from './components/OrderHistoryView';
import { ProductDetailView } from './components/ProductDetailView';
import { ProfileView } from './components/ProfileView';
import { StorefrontView } from './components/StorefrontView';
import {
  addToCart,
  getCart,
  getCurrentUser,
  getProductById,
  getProducts,
  removeFromCart,
  updateCartQty,
} from './services/api';
import type {
  CartSummary,
  CategoryFilter,
  Order,
  Product,
  SortOption,
  ToastMessage,
  User,
} from './types';
import { calculateCartSummary } from './utils/commerce';

const EMPTY_CART: CartSummary = calculateCartSummary([]);

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('storefront');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [cartOpen, setCartOpen] = useState(false);

  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text: text.toUpperCase() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshCatalogue = useCallback(async () => {
    setProductsLoading(true);
    try {
      const list = await getProducts({
        category: activeCategory,
        searchQuery,
        sortBy,
      });
      setProducts(list);
    } finally {
      setProductsLoading(false);
    }
  }, [activeCategory, searchQuery, sortBy]);

  const refreshCart = useCallback(async () => {
    const summary = await getCart();
    setCart(summary);
  }, []);

  // Bootstrap initial user session and cart from api.ts
  useEffect(() => {
    Promise.all([getCurrentUser(), getCart()]).then(([sessionUser, cartData]) => {
      setUser(sessionUser);
      setCart(cartData);
    });
  }, []);

  // Reload products whenever filter, search, or sort changes
  useEffect(() => {
    refreshCatalogue();
  }, [refreshCatalogue]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectCategory = (category: CategoryFilter) => {
    setActiveCategory(category);
    setActiveRoute('storefront');
    setSelectedProduct(null);
    scrollToTop();
  };

  const handleNavigate = (route: ActiveRoute) => {
    if (route === 'profile' && !user) {
      setPendingCheckoutAfterAuth(false);
      setActiveRoute('auth');
      scrollToTop();
      return;
    }
    if (route === 'checkout' && !user) {
      setPendingCheckoutAfterAuth(true);
      setActiveRoute('auth');
      scrollToTop();
      return;
    }
    setPendingCheckoutAfterAuth(false);
    setActiveRoute(route);
    scrollToTop();
  };

  const handleSelectProduct = async (productId: string) => {
    const freshProduct = await getProductById(productId);
    if (freshProduct) {
      setSelectedProduct(freshProduct);
      setActiveRoute('product');
      scrollToTop();
    }
  };

  const handleAddToCart = async (
    productId: string,
    sku: string,
    quantity: number
  ) => {
    const updatedCart = await addToCart(productId, sku, quantity);
    setCart(updatedCart);
    setCartOpen(true);
    showToast('ADDED TO SHOPPING BAG');
  };

  const handleUpdateCartQty = async (sku: string, quantity: number) => {
    try {
      const updatedCart = await updateCartQty(sku, quantity);
      setCart(updatedCart);
      if (quantity <= 0) {
        showToast('ITEM REMOVED FROM BAG');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'MAXIMUM AVAILABLE STOCK REACHED';
      showToast(msg);
      throw err;
    }
  };

  const handleRemoveCartItem = async (sku: string) => {
    const updatedCart = await removeFromCart(sku);
    setCart(updatedCart);
    showToast('ITEM REMOVED FROM BAG');
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    if (cart.items.length === 0) {
      showToast('YOUR SHOPPING BAG IS EMPTY');
      return;
    }
    if (!user) {
      setPendingCheckoutAfterAuth(true);
      setActiveRoute('auth');
      showToast('SIGN IN TO PROCEED TO CHECKOUT');
      scrollToTop();
      return;
    }
    setActiveRoute('checkout');
    scrollToTop();
  };

  const handleAuthSuccess = (authenticatedUser: User, mode: 'login' | 'register') => {
    setUser(authenticatedUser);
    showToast(
      mode === 'register'
        ? `WELCOME TO MODAVÉ, ${authenticatedUser.fullName}`
        : `SIGNED IN AS ${authenticatedUser.fullName}`
    );
    if (pendingCheckoutAfterAuth && cart.items.length > 0) {
      setPendingCheckoutAfterAuth(false);
      setActiveRoute('checkout');
    } else {
      setPendingCheckoutAfterAuth(false);
      setActiveRoute('profile');
    }
    scrollToTop();
  };

  const handleLoggedOut = () => {
    setUser(null);
    setPendingCheckoutAfterAuth(false);
    setActiveRoute('storefront');
    showToast('SIGNED OUT SAFELY');
    scrollToTop();
  };

  const handleOrderPlaced = async (order: Order) => {
    setConfirmedOrder(order);
    await Promise.all([refreshCart(), refreshCatalogue()]);
    if (selectedProduct) {
      const updatedProd = await getProductById(selectedProduct.id);
      setSelectedProduct(updatedProd);
    }
    setActiveRoute('confirmation');
    showToast(`ORDER ${order.id} CONFIRMED`);
    scrollToTop();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fefcf8] text-[#000000]">
      <Navbar
        activeRoute={activeRoute}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        user={user}
        cartCount={cart.itemCount}
        onSelectCategory={handleSelectCategory}
        onSearchChange={setSearchQuery}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 pt-[60px]">
        {activeRoute === 'storefront' && (
          <StorefrontView
            products={products}
            loading={productsLoading}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            onSelectCategory={handleSelectCategory}
            onSearchChange={setSearchQuery}
            onSortChange={setSortBy}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {activeRoute === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            onBack={() => {
              setActiveRoute('storefront');
              scrollToTop();
            }}
            onSelectCategory={handleSelectCategory}
            onAddToCart={handleAddToCart}
          />
        )}

        {activeRoute === 'auth' && (
          <AuthView
            returnNotice={
              pendingCheckoutAfterAuth
                ? 'SIGN IN OR CREATE AN ACCOUNT TO COMPLETE YOUR CHECKOUT'
                : null
            }
            onAuthSuccess={handleAuthSuccess}
            onCancel={() => {
              setPendingCheckoutAfterAuth(false);
              setActiveRoute('storefront');
              scrollToTop();
            }}
          />
        )}

        {activeRoute === 'profile' && user && (
          <ProfileView
            user={user}
            onUserUpdated={setUser}
            onLoggedOut={handleLoggedOut}
            onViewOrders={() => handleNavigate('orders')}
            onNotify={showToast}
          />
        )}

        {activeRoute === 'checkout' && user && (
          <CheckoutView
            user={user}
            cart={cart}
            onBackToShop={() => {
              setActiveRoute('storefront');
              scrollToTop();
            }}
            onOrderPlaced={handleOrderPlaced}
          />
        )}

        {activeRoute === 'confirmation' && confirmedOrder && (
          <OrderConfirmationView
            order={confirmedOrder}
            onViewOrderHistory={() => handleNavigate('orders')}
            onContinueShopping={() => handleSelectCategory('All')}
          />
        )}

        {activeRoute === 'orders' && (
          <OrderHistoryView
            user={user}
            onSignIn={() => {
              setPendingCheckoutAfterAuth(false);
              setActiveRoute('auth');
              scrollToTop();
            }}
            onContinueShopping={() => handleSelectCategory('All')}
          />
        )}
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
        onNotify={showToast}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Minimal Monochrome Editorial Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="atelier-toast"
          className="fixed bottom-5 left-5 z-50 flex items-center gap-4 bg-[#000000] text-[#ffffff] px-4 py-3 text-[11px] uppercase tracking-[0.0640em] border border-[#000000]"
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#ffffff] hover:opacity-70 cursor-pointer"
          >
            <X size={13} strokeWidth={1.25} />
          </button>
        </div>
      )}
    </div>
  );
}
