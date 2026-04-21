import { Toaster } from "@/components/ui/toaster";
import ScrollToTop from "@/components/ScrollToTop";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { StoreProvider } from "@/contexts/StoreContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FarmerDashboard from "./pages/farmer/FarmerDashboard";
import BuyerDashboard from "./pages/buyer/BuyerDashboard";
import BuyerMarketplace from "./pages/buyer/BuyerMarketplace";
import Cart from "./pages/buyer/Cart";
import BuyerOrders from "./pages/buyer/BuyerOrders";
import CoordinatorDashboard from "./pages/coordinator/CoordinatorDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DeliveryDashboard from "./pages/delivery/DeliveryDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <StoreProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              {/* Farmer routes */}
              <Route path="/farmer" element={<FarmerDashboard />} />
              <Route path="/farmer/products" element={<FarmerDashboard />} />
              <Route path="/farmer/orders" element={<FarmerDashboard />} />
              <Route path="/farmer/analytics" element={<FarmerDashboard />} />
              <Route path="/farmer/cluster-pricing" element={<FarmerDashboard />} />
              <Route path="/farmer/profile" element={<FarmerDashboard />} />
              {/* Buyer routes */}
              <Route path="/buyer" element={<BuyerDashboard />} />
              <Route path="/buyer/marketplace" element={<BuyerMarketplace />} />
              <Route path="/buyer/cart" element={<Cart />} />
              <Route path="/buyer/orders" element={<BuyerOrders />} />
              {/* Coordinator routes */}
              <Route path="/coordinator" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/farmers" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/inventory" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/orders" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/routes" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/forecasts" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/analytics" element={<CoordinatorDashboard />} />
              <Route path="/coordinator/buyers" element={<CoordinatorDashboard />} />
              {/* Admin routes */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/hubs" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminDashboard />} />
              <Route path="/admin/analytics" element={<AdminDashboard />} />
              <Route path="/admin/settings" element={<AdminDashboard />} />
              {/* Delivery routes */}
              <Route path="/delivery" element={<DeliveryDashboard />} />
              <Route path="/delivery/shipments" element={<DeliveryDashboard />} />
              <Route path="/delivery/map" element={<DeliveryDashboard />} />
              <Route path="/delivery/settings" element={<DeliveryDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </StoreProvider>
  </QueryClientProvider>
);

export default App;
