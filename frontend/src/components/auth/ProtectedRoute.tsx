import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore, selectIsAuthenticated } from "@/stores/authStore";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const authed = useAuthStore(selectIsAuthenticated);
  const location = useLocation();
  if (!authed) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const authed = useAuthStore(selectIsAuthenticated);
  if (authed) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
