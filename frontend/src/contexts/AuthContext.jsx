import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth as useClerkAuth } from "@clerk/clerk-react";
import { setAccessTokenProvider } from "../lib/api";

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};

const decodeToken = (token) => {
  try {
    const parts = String(token || "").split(".");
    if (parts.length < 2) {
      return null;
    }

    const payload = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(parts[1].length / 4) * 4, "=");

    return JSON.parse(atob(payload));
  } catch (_error) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken: getClerkToken } = useClerkAuth();
  console.log("CLERK STATUS:", { isLoaded, isSignedIn });
  const [state, setState] = useState({
    loading: !isLoaded,
    isAuthenticated: false,
    currentUser: null,
    currentTenantId: null,
    currentWarehouseId: null,
    warehouses: [],
    tenantName: "",
  });

  useEffect(() => {
    if (!isLoaded) return;
  setAccessTokenProvider(async () => {
    return localStorage.getItem("token");
  });

  return () => {
    setAccessTokenProvider(null);
  };
}, []);

useEffect(() => {
  if (!isLoaded) {
    setState((prev) => ({ ...prev, loading: true }));
    return;
  }

  const bootstrapAuth = async () => {
    if (!isSignedIn) {
      setState((prev) => ({
        ...prev,
        loading: false,
        isAuthenticated: false,
        currentUser: null,
        currentTenantId: null,
        currentWarehouseId: null,
      }));
      return;
    }

    try {
      // 1️⃣ Get Clerk token
      const clerkToken = await getClerkToken();
      console.log("CLERK TOKEN:", clerkToken);

      // 2️⃣ Call backend to exchange for system JWT
     const res = await fetch(
  `${import.meta.env.VITE_API_URL}/api/auth/sync`,
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${clerkToken}`,
      "Content-Type": "application/json",
    },
  }
);
      
      const data = await res.json();
      console.log("SYNC RESPONSE:", res.status, data);

      if (!data?.token) {
        throw new Error("No backend token returned");
      }

      // 3️⃣ Save backend JWT
      localStorage.setItem("token", data.token);

      const claims = decodeToken(data.token);
      const role = String(claims.role_id || claims.role || "readonly").toLowerCase();

      setState((prev) => ({
  ...prev,
  loading: false,
  isAuthenticated: true,
  currentUser: {
    id: claims.user_id || claims.sub,
    email: claims.email,
    name: claims.name || claims.email,
    role,
    role_id: role,
  },
  currentTenantId: claims.tenant_id || null,
  currentWarehouseId:
    localStorage.getItem("warehouseId") || prev.currentWarehouseId,
  tenantName: claims.tenant_name || "",
}));

    } catch (error) {
      console.error("Auth bootstrap failed", error);
      localStorage.removeItem("token");
      setState((prev) => ({
        ...prev,
        loading: false,
        isAuthenticated: false,
      }));
    }
  };

  bootstrapAuth();
}, [isLoaded, isSignedIn]);

  const signIn = (token) => {
    const claims = decodeToken(token);
    if (!claims) {
      return false;
    }

    localStorage.setItem("token", token);

    const role = String(claims.role_id || claims.role || "readonly").toLowerCase();

    setState((prev) => ({
      ...prev,
      loading: false,
      isAuthenticated: true,
      currentUser: {
        id: claims.user_id || claims.sub || null,
        user_id: claims.user_id || claims.sub || null,
        email: claims.email || null,
        name: claims.name || claims.email || "User",
        role,
        role_id: role,
      },
      currentTenantId: claims.tenant_id || null,
      currentWarehouseId: null,
      tenantName: claims.tenant_name || "",
    }));

    return true;
  };

  const signOut = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("warehouseId");
    setState((prev) => ({
      ...prev,
      loading: false,
      isAuthenticated: false,
      currentUser: null,
      currentTenantId: null,
      currentWarehouseId: null,
      warehouses: [],
      tenantName: "",
    }));
  };

  const selectWarehouse = (warehouseId) => {
    localStorage.setItem("warehouseId", warehouseId);
    setState((prev) => ({ ...prev, currentWarehouseId: warehouseId }));
  };

  const selectTenant = (tenantId) => {
    setState((prev) => ({ ...prev, currentTenantId: tenantId, currentWarehouseId: null }));
  };

  const getToken = async () => getClerkToken();

  const getUserTenants = async () => {
    if (state.currentTenantId) {
      return [
        {
          id: state.currentTenantId,
          name: state.tenantName || `Tenant ${state.currentTenantId}`,
        },
      ];
    }
    return [];
  };

  const getUserWarehouses = async () => {
    const mockWarehouses = {
      TNT000001: [
        { id: "WH000001", name: "Main Warehouse", city: "New York", country: "USA" },
        { id: "WH000002", name: "Regional Hub", city: "Los Angeles", country: "USA" },
      ],
      TNT000002: [{ id: "WH000003", name: "Secondary Warehouse", city: "Chicago", country: "USA" }],
    };

    const tenantId = state.currentTenantId;
    if (tenantId && mockWarehouses[tenantId]) {
      return mockWarehouses[tenantId];
    }
    return [];
  };

  const getTenantName = () => state.tenantName || `Tenant ${state.currentTenantId}`;

  const getWarehouseName = () => state.currentWarehouseId || "Select Warehouse";

  const value = useMemo(
    () => ({
      ...state,
      signIn,
      signOut,
      selectWarehouse,
      selectTenant,
      getUserWarehouses,
      getUserTenants,
      getTenantName,
      getWarehouseName,
      getToken,
    }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
