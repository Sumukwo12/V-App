// App.js — Router + route guards
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Register   from "./pages/Register";
import Login      from "./pages/Login";
import Landing    from "./pages/Landing";
import Dashboard  from "./pages/Dashboard";
import CreatePoll from "./pages/CreatePoll";
import PollDetail from "./pages/PollDetail";
import JoinPoll   from "./pages/JoinPoll";
import "./App.css";

// Redirect to dashboard if already logged in
function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

// Redirect to login if not authenticated
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      {/* Guest-only */}
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />

      {/* Authenticated */}
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/create"    element={<PrivateRoute><CreatePoll /></PrivateRoute>} />
      <Route path="/polls/:id" element={<PrivateRoute><PollDetail /></PrivateRoute>} />

      {/* Public voter route */}
      <Route path="/join" element={<JoinPoll />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
