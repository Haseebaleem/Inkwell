import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute, PublicOnlyRoute } from "@/components/auth/ProtectedRoute";
import { TopProgressBar } from "@/components/ui/top-progress-bar";
import { LoginPage } from "@/pages/LoginPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { PlaceholderPage } from "@/pages/PlaceholderPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TopProgressBar />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "hsl(var(--popover))",
              color: "hsl(var(--popover-foreground))",
              border: "1px solid hsl(var(--border))",
            },
          }}
        />
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route
              path="/pinned"
              element={<PlaceholderPage title="Pinned" description="Pinned notes show up here in Phase 2." />}
            />
            <Route
              path="/starred"
              element={<PlaceholderPage title="Starred" description="Starred notes show up here in Phase 2." />}
            />
            <Route
              path="/archive"
              element={<PlaceholderPage title="Archive" description="Archived notes show up here in Phase 2." />}
            />
            <Route
              path="/trash"
              element={<PlaceholderPage title="Trash" description="Soft-deleted notes show up here in Phase 2." />}
            />
            <Route
              path="/insights"
              element={
                <PlaceholderPage
                  title="Insights"
                  description="A stats dashboard arrives in Phase 3."
                />
              }
            />
            <Route
              path="/tags"
              element={<PlaceholderPage title="Tags" description="Tag management lands in Phase 2." />}
            />
            <Route
              path="/settings"
              element={
                <PlaceholderPage title="Settings" description="Settings UI arrives in a later phase." />
              }
            />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
