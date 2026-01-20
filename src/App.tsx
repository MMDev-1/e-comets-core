import { Toaster } from "@/components/ui/toaster";
import { HelmetProvider } from 'react-helmet-async';
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { CartProvider } from "@/hooks/useCart";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TrackOrder from "./pages/TrackOrder";
import OrderConfirmation from "./pages/OrderConfirmation";
import InstagramLanding from "./pages/InstagramLanding";
import NotFound from "./pages/NotFound";
// New storefront pages
import Storefront from "./pages/storefront/Storefront";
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

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <CartProvider>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/themes" element={<ThemeSelector />} />
                <Route path="/dashboard/page-builder" element={<PageBuilder />} />
                <Route path="/dashboard/*" element={<Dashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/*" element={<AdminDashboard />} />
                <Route path="/track-order" element={<TrackOrder />} />
                {/* Storefront Routes */}
                <Route path="/store/:storeSlug" element={<Storefront />} />
                <Route path="/store/:storeSlug/products" element={<ProductListing />} />
                <Route path="/store/:storeSlug/products/:categorySlug" element={<ProductListing />} />
                <Route path="/store/:storeSlug/category/:categorySlug" element={<ProductListing />} />
                <Route path="/store/:storeSlug/product/:productSlug" element={<ProductDetail />} />
                <Route path="/store/:storeSlug/cart" element={<Cart />} />
                <Route path="/store/:storeSlug/wishlist" element={<Wishlist />} />
                <Route path="/store/:storeSlug/checkout" element={<Checkout />} />
                <Route path="/store/:storeSlug/account" element={<CustomerAccount />} />
                <Route path="/store/:storeSlug/order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="/instagram-to-website" element={<InstagramLanding />} />
                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </CartProvider>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
