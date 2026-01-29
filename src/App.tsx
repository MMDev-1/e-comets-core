import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { HelmetProvider } from 'react-helmet-async';
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { initFacebookPixel } from "@/hooks/useFacebookPixel";
// CartProvider moved to individual storefront pages for store-specific cart isolation
import Index from "./pages/Index";
// Legacy Auth import removed - using MerchantAuth and AdminAuth instead
import MerchantAuth from "./pages/auth/MerchantAuth";
import AdminAuth from "./pages/auth/AdminAuth";
import SelectPlan from "./pages/SelectPlan";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TrackOrder from "./pages/TrackOrder";
import OrderConfirmation from "./pages/storefront/OrderConfirmation";
import TrackOrderStorefront from "./pages/storefront/TrackOrderStorefront";
import InstagramLanding from "./pages/InstagramLanding";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Documentation from "./pages/Documentation";
// New storefront pages
import Storefront from "./pages/storefront/Storefront";
import CustomPage from "./pages/storefront/CustomPage";
import ProductListing from "./pages/storefront/ProductListing";
import ProductDetail from "./pages/storefront/ProductDetail";
import Cart from "./pages/storefront/Cart";
import Checkout from "./pages/storefront/Checkout";
import Wishlist from "./pages/storefront/Wishlist";
import CustomerAccount from "./pages/storefront/CustomerAccount";
// Dashboard pages
import ThemeSelector from "./pages/dashboard/ThemeSelector";
import PageBuilder from "./pages/PageBuilder";

const queryClient = new QueryClient();

// Facebook Pixel ID from environment
const FACEBOOK_PIXEL_ID = import.meta.env.VITE_FACEBOOK_PIXEL_ID || "";

const App = () => {
  // Initialize Facebook Pixel on app load
  useEffect(() => {
    if (FACEBOOK_PIXEL_ID) {
      initFacebookPixel(FACEBOOK_PIXEL_ID);
    }
  }, []);

  return (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/select-plan" element={<SelectPlan />} />
              {/* Auth Routes - Separate for Admin and Merchant */}
              <Route path="/auth" element={<Navigate to="/merchant/auth" replace />} />
              <Route path="/merchant/auth" element={<MerchantAuth />} />
              <Route path="/admin/auth" element={<AdminAuth />} />
              {/* Dashboard Routes */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/themes" element={<ThemeSelector />} />
              <Route path="/dashboard/page-builder" element={<PageBuilder />} />
              <Route path="/dashboard/*" element={<Dashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="/track-order" element={<TrackOrder />} />
              {/* Storefront Routes - Each wrapped with store-specific CartProvider */}
              <Route path="/store/:storeSlug" element={<Storefront />} />
              <Route path="/store/:storeSlug/page/:pageSlug" element={<CustomPage />} />
              <Route path="/store/:storeSlug/products" element={<ProductListing />} />
              <Route path="/store/:storeSlug/products/:categorySlug" element={<ProductListing />} />
              <Route path="/store/:storeSlug/category/:categorySlug" element={<ProductListing />} />
              <Route path="/store/:storeSlug/product/:productSlug" element={<ProductDetail />} />
              <Route path="/store/:storeSlug/cart" element={<Cart />} />
              <Route path="/store/:storeSlug/wishlist" element={<Wishlist />} />
              <Route path="/store/:storeSlug/checkout" element={<Checkout />} />
              <Route path="/store/:storeSlug/account" element={<CustomerAccount />} />
              <Route path="/store/:storeSlug/order-confirmation/:orderId" element={<OrderConfirmation />} />
              <Route path="/store/:storeSlug/track-order" element={<TrackOrderStorefront />} />
              <Route path="/store/:storeSlug/track-order/:orderNumber" element={<TrackOrderStorefront />} />
              <Route path="/instagram-to-website" element={<InstagramLanding />} />
              <Route path="/docs/ecomets-documentation" element={<Documentation />} />
              <Route path="/contact" element={<Contact />} />
              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
  );
};

export default App;
