import React, { useEffect, useState } from 'react';
import AdminAddUserPage from './pages/AdminAddUserPage';
import AdminCertificatesPage from './pages/AdminCertificatesPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminUsersPage from './pages/AdminUsersPage';
import LoginPage from './pages/LoginPage';
import ParticipantHomePage from './pages/ParticipantHomePage';

function resolveRoute() {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path.startsWith('/admin/users/new') || hash.startsWith('#/admin/users/new')) {
    return 'admin-users-new';
  }
  if (path.startsWith('/admin/users') || hash.startsWith('#/admin/users')) {
    return 'admin-users';
  }
  if (path.startsWith('/admin/certificates') || hash.startsWith('#/admin/certificates')) {
    return 'admin-certificates';
  }
  if (path.startsWith('/admin/dashboard') || hash.startsWith('#/admin/dashboard')) {
    return 'admin-dashboard';
  }
  if (path.startsWith('/admin') || hash.startsWith('#/admin')) {
    return 'admin-login';
  }
  if (path.startsWith('/home') || hash.startsWith('#/home')) {
    return 'home';
  }
  return 'login';
}

export default function App() {
  const [route, setRoute] = useState(resolveRoute);

  useEffect(() => {
    const handleRouteChange = () => setRoute(resolveRoute());
    window.addEventListener('popstate', handleRouteChange);
    window.addEventListener('hashchange', handleRouteChange);
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
      window.removeEventListener('hashchange', handleRouteChange);
    };
  }, []);

  if (route === 'admin-users-new') {
    return <AdminAddUserPage />;
  }

  if (route === 'admin-users') {
    return <AdminUsersPage />;
  }

  if (route === 'admin-certificates') {
    return <AdminCertificatesPage />;
  }

  if (route === 'admin-dashboard') {
    return <AdminDashboardPage />;
  }

  if (route === 'admin-login') {
    return <AdminLoginPage />;
  }

  if (route === 'home') {
    return <ParticipantHomePage />;
  }

  return <LoginPage />;
}
