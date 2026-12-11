import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getAdminAccessToken, verifyAdminSession } from '../services/authService';

export default function AdminProtectedRoute() {
  const location = useLocation();
  const [authState, setAuthState] = useState(() => ({
    status: getAdminAccessToken() ? 'checking' : 'unauthenticated',
    admin: null,
  }));

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      if (!getAdminAccessToken()) {
        if (active) {
          setAuthState({ status: 'unauthenticated', admin: null });
        }
        return;
      }

      const result = await verifyAdminSession();
      if (!active) return;

      if (result.authenticated) {
        setAuthState({ status: 'authenticated', admin: result.admin });
      } else {
        setAuthState({ status: 'unauthenticated', admin: null });
      }
    };

    checkSession();

    const handlePageShow = () => {
      checkSession();
    };
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      active = false;
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [location.pathname]);

  if (authState.status === 'checking') {
    return (
      <div className="admin-auth-guard" role="status" aria-live="polite">
        <div className="admin-auth-guard__card">
          <div className="admin-auth-guard__spinner" aria-hidden="true" />
          <p className="admin-auth-guard__text">Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (authState.status !== 'authenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet context={{ admin: authState.admin }} />;
}
