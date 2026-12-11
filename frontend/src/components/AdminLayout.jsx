import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  ChevronDown,
  Crown,
  Home,
  LogOut,
  Menu,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CollegeHeader from './CollegeHeader';
import { LaurelWreath, MandalaPattern } from './CollegeIllustrations';
import { logoutAdmin } from '../services/authService';

export default function AdminLayout({ children, mainClassName = '', admin = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const path = location.pathname.toLowerCase();
  const isDashboard = path.startsWith('/admin/dashboard');
  const isCertificates = path.startsWith('/admin/certificates');
  const isUsers = path.startsWith('/admin/users');
  const isSettings = path.startsWith('/admin/settings');

  const handleNavigate = (target) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setMobileMenuOpen(false);
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const adminLabel = admin?.full_name ? admin.full_name.split(' ')[0] : 'Admin';

  return (
    <div className="admin-dash">
      {/* Desktop Left Sidebar */}
      <aside className="dash-sidebar" aria-label="Admin navigation">
        <MandalaPattern className="dash-sidebar__mandala" />

        <div className="dash-sidebar__brand">
          <p className="dash-sidebar__college">JAMAL MOHAMED</p>
          <p className="dash-sidebar__college">COLLEGE</p>
          <p className="dash-sidebar__status">( A U T O N O M O U S )</p>
          <div className="dash-sidebar__city-row">
            <span className="dash-sidebar__city-line" />
            <span className="dash-sidebar__city">TIRUCHIRAPPALLI</span>
            <span className="dash-sidebar__city-line" />
          </div>

          <div className="dash-sidebar__event">
            <LaurelWreath side="left" className="dash-sidebar__laurel" />
            <div className="dash-sidebar__event-text">
              <span className="dash-sidebar__realize">REALIZE</span>
              <span className="dash-sidebar__yourself">YOURSELF</span>
              <div className="dash-sidebar__year-row">
                <span className="dash-sidebar__year-line" />
                <span className="dash-sidebar__year">2 0 2 7</span>
                <span className="dash-sidebar__year-line" />
              </div>
            </div>
            <LaurelWreath side="right" className="dash-sidebar__laurel" />
          </div>

          <div className="dash-sidebar__panel-pill">
            <Crown className="dash-sidebar__crown" strokeWidth={2} aria-hidden="true" />
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="dash-sidebar__nav">
          <button
            type="button"
            className={`dash-nav-item ${isDashboard ? 'dash-nav-item--active' : ''}`}
            onClick={() => handleNavigate('/admin/dashboard')}
          >
            <Home className="dash-nav-item__icon" strokeWidth={isDashboard ? 2 : 1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className={`dash-nav-item ${isCertificates ? 'dash-nav-item--active' : ''}`}
            onClick={() => handleNavigate('/admin/certificates')}
          >
            <Award className="dash-nav-item__icon" strokeWidth={isCertificates ? 2 : 1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button
            type="button"
            className={`dash-nav-item ${isUsers ? 'dash-nav-item--active' : ''}`}
            onClick={() => handleNavigate('/admin/users')}
          >
            <Users className="dash-nav-item__icon" strokeWidth={isUsers ? 2 : 1.8} aria-hidden="true" />
            <span>User Management</span>
          </button>

          <div className="dash-sidebar__divider" aria-hidden="true" />

          <button
            type="button"
            className={`dash-nav-item ${isSettings ? 'dash-nav-item--active' : ''}`}
            onClick={() => handleNavigate('/admin/settings')}
          >
            <Settings className="dash-nav-item__icon" strokeWidth={isSettings ? 2 : 1.8} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            className="dash-nav-item"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>
        </nav>

        <svg
          className="dash-sidebar__ribbon"
          viewBox="0 0 220 50"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-10,48 C65,36 140,12 225,4"
            fill="none"
            stroke="#D9B059"
            strokeWidth="5"
            opacity="0.7"
          />
        </svg>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="admin-mobile-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile admin navigation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="admin-mobile-drawer">
            <div className="admin-mobile-drawer__head">
              <div className="dash-sidebar__panel-pill">
                <Crown className="dash-sidebar__crown" strokeWidth={2} aria-hidden="true" />
                <span>Admin Panel</span>
              </div>
              <button
                type="button"
                className="admin-mobile-drawer__close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="admin-mobile-drawer__nav">
              <button
                type="button"
                className={`dash-nav-item ${isDashboard ? 'dash-nav-item--active' : ''}`}
                onClick={() => handleNavigate('/admin/dashboard')}
              >
                <Home className="dash-nav-item__icon" strokeWidth={1.9} aria-hidden="true" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                className={`dash-nav-item ${isCertificates ? 'dash-nav-item--active' : ''}`}
                onClick={() => handleNavigate('/admin/certificates')}
              >
                <Award className="dash-nav-item__icon" strokeWidth={1.9} aria-hidden="true" />
                <span>Certificates</span>
              </button>
              <button
                type="button"
                className={`dash-nav-item ${isUsers ? 'dash-nav-item--active' : ''}`}
                onClick={() => handleNavigate('/admin/users')}
              >
                <Users className="dash-nav-item__icon" strokeWidth={1.9} aria-hidden="true" />
                <span>User Management</span>
              </button>

              <div className="dash-sidebar__divider" aria-hidden="true" />

              <button
                type="button"
                className={`dash-nav-item ${isSettings ? 'dash-nav-item--active' : ''}`}
                onClick={() => handleNavigate('/admin/settings')}
              >
                <Settings className="dash-nav-item__icon" strokeWidth={1.9} aria-hidden="true" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                className="dash-nav-item"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="dash-nav-item__icon" strokeWidth={1.9} aria-hidden="true" />
                <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`dash-main ${mainClassName}`.trim()}>
        <header className="dash-hero">
          <img
            src={collegeBuildingImg}
            alt="Jamal Mohamed College campus building"
            className="dash-hero__img"
          />
          <div className="dash-hero__overlay" aria-hidden="true" />

          <div className="dash-topbar">
            <button
              type="button"
              className="dash-topbar__menu-btn"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="dash-topbar__menu-icon" strokeWidth={2} />
            </button>

            <div className="dash-topbar__mobile-college">
              <CollegeHeader />
            </div>

            <div className="dash-topbar__actions">
              <button
                type="button"
                className="dash-bell-btn"
                aria-label="Notifications"
                onClick={() => handleNavigate('/admin/dashboard')}
              >
                <Bell className="dash-bell-btn__icon" strokeWidth={1.9} />
                <span className="dash-bell-btn__dot" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dash-account-btn"
                aria-label="Admin profile and settings"
                onClick={() => handleNavigate('/admin/settings')}
              >
                <span className="dash-account-btn__circle">
                  <User className="dash-account-btn__icon" strokeWidth={1.8} />
                </span>
                <span className="dash-account-btn__label">{adminLabel}</span>
                <ChevronDown className="dash-account-btn__chevron" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="dash-hero__mobile-branding">
            <div className="dash-hero__lockup">
              <LaurelWreath side="left" className="dash-hero__laurel" />
              <div className="dash-hero__event-text">
                <span className="dash-hero__realize">REALIZE</span>
                <span className="dash-hero__yourself">YOURSELF</span>
                <div className="dash-hero__year-row">
                  <span className="dash-hero__year-line" />
                  <span className="dash-hero__year">2 0 2 7</span>
                  <span className="dash-hero__year-line" />
                </div>
              </div>
              <LaurelWreath side="right" className="dash-hero__laurel" />
            </div>
            <div className="dash-hero__panel-pill">
              <Crown className="dash-hero__crown" strokeWidth={2} aria-hidden="true" />
              <span>Admin Panel</span>
            </div>
          </div>

          <svg
            className="dash-hero__wave dash-hero__wave--mobile"
            viewBox="0 0 390 42"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,14 C120,42 270,42 390,14 L390,42 L0,42 Z" fill="#0C1C2F" />
            <path d="M0,14 C120,42 270,42 390,14" fill="none" stroke="#D9B059" strokeWidth="2.5" />
          </svg>

          <svg
            className="dash-hero__wave dash-hero__wave--desktop"
            viewBox="0 0 1100 54"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0,36 C320,56 760,48 1100,4 L1100,54 L0,54 Z" fill="#0C1C2F" />
            <path d="M0,36 C320,56 760,48 1100,4" fill="none" stroke="#D9B059" strokeWidth="2.5" />
          </svg>
        </header>

        {children}

        {/* Mobile Bottom Navigation */}
        <nav className="dash-bottom-nav" aria-label="Mobile navigation">
          <button
            type="button"
            className={`dash-bottom-nav__item ${isDashboard ? 'dash-bottom-nav__item--active' : ''}`}
            onClick={() => handleNavigate('/admin/dashboard')}
          >
            <Home className="dash-bottom-nav__icon" strokeWidth={isDashboard ? 2 : 1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className={`dash-bottom-nav__item ${isCertificates ? 'dash-bottom-nav__item--active' : ''}`}
            onClick={() => handleNavigate('/admin/certificates')}
          >
            <Award className="dash-bottom-nav__icon" strokeWidth={isCertificates ? 2 : 1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button
            type="button"
            className={`dash-bottom-nav__item ${isUsers ? 'dash-bottom-nav__item--active' : ''}`}
            onClick={() => handleNavigate('/admin/users')}
          >
            <Users className="dash-bottom-nav__icon" strokeWidth={isUsers ? 2 : 1.8} aria-hidden="true" />
            <span>Users</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
