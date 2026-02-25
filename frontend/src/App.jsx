import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { setAccessTokenProvider } from "./lib/api";

import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import SignInPage from "./pages/auth/SignIn";
import SelectWarehousePage from "./pages/auth/SelectWarehouse";
import Dashboard from "./pages/Dashboard";
import InboundPage from "./pages/inbound/InboundPage";
import InventoryPage from "./pages/inventory/InventoryPage";

const queryClient = new QueryClient();

function AppContent() {
  const { getToken } = useAuth();

  // 🔥 INI PENTING
  useEffect(() => {
    setAccessTokenProvider(() => getToken());
  }, [getToken]);

  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Public */}
        <Route path="/sign-in" element={<SignInPage />} />

        {/* Warehouse selection */}
        <Route
          path="/select-warehouse"
          element={
            <ProtectedRoute>
              <SelectWarehousePage />
            </ProtectedRoute>
          }
        />

        {/* Fully protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inbound"
          element={
            <ProtectedRoute>
              <InboundPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <InventoryPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<SignInPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </QueryClientProvider>
  );
}