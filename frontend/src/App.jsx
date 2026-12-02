import React, { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import ParticipantHomePage from './pages/ParticipantHomePage';

function resolveRoute() {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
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

  if (route === 'home') {
    return <ParticipantHomePage />;
  }

  return <LoginPage />;
}
