import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getAccessToken, verifyParticipantSession } from '../services/authService';

export default function ParticipantProtectedRoute() {
  const location = useLocation();
  const [authState, setAuthState] = useState(() => ({
    status: getAccessToken() ? 'checking' : 'unauthenticated',
    homeData: null,
  }));

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      if (!getAccessToken()) {
        if (active) {
          setAuthState({ status: 'unauthenticated', homeData: null });
        }
        return;
      }

      const result = await verifyParticipantSession();
      if (!active) return;

      if (result.authenticated) {
        setAuthState({ status: 'authenticated', homeData: result.homeData });
      } else {
        setAuthState({ status: 'unauthenticated', homeData: null });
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
          <p className="admin-auth-guard__text">Verifying participant session...</p>
        </div>
      </div>
    );
  }

  if (authState.status !== 'authenticated') {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet context={{ initialHomeData: authState.homeData }} />;
}
