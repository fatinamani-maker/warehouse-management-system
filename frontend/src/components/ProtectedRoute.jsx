import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute({ children }) {
  const { loading, isAuthenticated, currentWarehouseId } = useAuth();

if (loading) {
  return <div>Loading authentication...</div>;
}

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace />;
  }

  //if (!currentWarehouseId) {
   // return <Navigate to="/select-warehouse" replace />;
  //}

  return children;
}