import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { Login } from '../components/Login';
import { Dashboard } from '../components/Dashboard';
import { DriverPortal } from '../components/DriverPortal';
import { Toaster } from 'sonner';

function AppRoutes() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user.role === 'DRIVER' ? (
            <Navigate to="/driver" replace />
          ) : (
            <Navigate to="/dashboard" replace />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          user.role === 'DRIVER' ? (
            <Navigate to="/driver" replace />
          ) : (
            <Dashboard />
          )
        }
      />
      <Route
        path="/driver"
        element={
          user.role === 'DRIVER' ? (
            <DriverPortal />
          ) : (
            <Navigate to="/dashboard" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}