import { Toaster } from "@/components/ui/toaster";
import { HelmetProvider } from 'react-helmet-async';
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { CartProvider } from "@/hooks/useCart";
import { DomainBasedStoreResolver } from "@/components/storefront/DomainBasedStoreResolver";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Storefront from "./pages/Storefront";
import ProductDetail from "./pages/ProductDetail";
import ProductListing from "./pages/ProductListing";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import TrackOrder from "./pages/TrackOrder";
import OrderConfirmation from "./pages/OrderConfirmation";
import Wishlist from "./pages/Wishlist";
import CMSPage from "./pages/CMSPage";
import CustomerAccountPage from "./pages/CustomerAccountPage";
import InstagramLanding from "./pages/InstagramLanding";
import V2StorefrontDemo from "./pages/V2StorefrontDemo";
import PageBuilderEditor from "./pages/PageBuilderEditor";
import NewPageBuilder from "./pages/NewPageBuilder";
import PageBuilder from "./pages/PageBuilder";
import DashboardThemes from "./pages/DashboardThemes";
import NotFound from "./pages/NotFound";
import { HelmetProvider } from 'react-helmet-async';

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
                <Route path="/" element={<DomainBasedStoreResolver fallback={<Index />} />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/themes" element={<DashboardThemes />} />
                <Route path="/dashboard/*" element={<Dashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/*" element={<AdminDashboard />} />
                <Route path="/track-order" element={<TrackOrder />} />
                <Route path="/store/:storeSlug" element={<Storefront />} />
                <Route path="/store/:storeSlug/products" element={<ProductListing />} />
                <Route path="/store/:storeSlug/products/:categorySlug" element={<ProductListing />} />
                <Route path="/store/:storeSlug/category/:categorySlug" element={<ProductListing />} />
                <Route path="/store/:storeSlug/product/:productSlug" element={<ProductDetail />} />
                <Route path="/store/:storeSlug/cart" element={<Cart />} />
                <Route path="/store/:storeSlug/wishlist" element={<Wishlist />} />
                <Route path="/store/:storeSlug/checkout" element={<Checkout />} />
                <Route path="/store/:storeSlug/account" element={<CustomerAccountPage />} />
                <Route path="/store/:storeSlug/page/:pageSlug" element={<CMSPage />} />
                <Route path="/store/:storeSlug/order-confirmation/:orderId" element={<OrderConfirmation />} />
                <Route path="/instagram-to-website" element={<InstagramLanding />} />
                <Route path="/page-builder-editor" element={<PageBuilderEditor />} />
                <Route path="/new-page-builder" element={<NewPageBuilder />} />
                <Route path="/page-builder" element={<PageBuilder />} />
                <Route path="/v2-demo" element={<V2StorefrontDemo />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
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

