import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Protects admin routes and draft preview mode from unauthenticated access.
 */
export function ProtectedRoute({ children }) {
  const { admin, checkingAuth } = useAuth();
  const location = useLocation();

  if (checkingAuth) {
    return (
      <div className="admin-loading-screen">
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) {
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}
