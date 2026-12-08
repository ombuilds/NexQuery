import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import QueryHistory from "./pages/QueryHistory";
import SchemaExplorer from "./pages/SchemaExplorer";
import { useAuth } from "./context/auth-context";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas text-[13px] text-ink-subtle">
      <div className="h-px w-24 overflow-hidden rounded-full bg-hairline">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
      </div>
      Loading workspace...
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return token ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return token ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <Signup />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <QueryHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/schema"
          element={
            <ProtectedRoute>
              <SchemaExplorer />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
