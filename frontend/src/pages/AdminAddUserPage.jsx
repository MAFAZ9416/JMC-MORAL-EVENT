import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  ChevronDown,
  Crown,
  Eye,
  EyeOff,
  Home,
  Lock,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CollegeHeader from '../components/CollegeHeader';
import { LaurelWreath, MandalaPattern } from '../components/CollegeIllustrations';
import { createParticipantByAdmin } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminAddUserPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigateTo = (hash) => {
    window.location.hash = hash;
  };

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (banner) setBanner(null);
  };

  const validateForm = () => {
    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please re-enter the password.';
    } else if (password && confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setBanner(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await createParticipantByAdmin({
        fullName,
        email,
        password,
        confirmPassword,
      });

      setFullName('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setErrors({});
      setBanner({
        type: 'success',
        text: result.detail || 'Participant account created successfully.',
      });
    } catch (err) {
      const fieldErrs = err.fieldErrors || {};
      const mapped = {};
      if (fieldErrs.full_name?.length) mapped.fullName = fieldErrs.full_name[0];
      if (fieldErrs.email?.length) mapped.email = fieldErrs.email[0];
      if (fieldErrs.password?.length) mapped.password = fieldErrs.password[0];
      if (fieldErrs.confirm_password?.length) mapped.confirmPassword = fieldErrs.confirm_password[0];
      if (Object.keys(mapped).length) setErrors(mapped);

      setBanner({
        type: 'error',
        text:
          err.status === 401 || err.status === 403
            ? 'Admin authentication is required to create participant accounts.'
            : err.message || 'Unable to create participant account.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-dash add-user-shell">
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
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin/dashboard')}
          >
            <Home className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin/certificates')}
          >
            <Award className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button
            type="button"
            className="dash-nav-item dash-nav-item--active"
            onClick={() => navigateTo('#/admin/users')}
          >
            <Users className="dash-nav-item__icon" strokeWidth={2} aria-hidden="true" />
            <span>User Management</span>
          </button>

          <div className="dash-sidebar__divider" aria-hidden="true" />

          <button type="button" className="dash-nav-item">
            <Settings className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Settings</span>
          </button>
          <button
            type="button"
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin')}
          >
            <LogOut className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Logout</span>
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

      {/* Main Content */}
      <div className="dash-main add-user-main">
        <header className="dash-hero">
          <img
            src={collegeBuildingImg}
            alt="Jamal Mohamed College campus building"
            className="dash-hero__img"
          />
          <div className="dash-hero__overlay" aria-hidden="true" />

          <div className="dash-topbar">
            <button type="button" className="dash-topbar__menu-btn" aria-label="Open menu">
              <Menu className="dash-topbar__menu-icon" strokeWidth={2} />
            </button>

            <div className="dash-topbar__mobile-college">
              <CollegeHeader />
            </div>

            <div className="dash-topbar__actions">
              <button type="button" className="dash-bell-btn" aria-label="Notifications">
                <Bell className="dash-bell-btn__icon" strokeWidth={1.9} />
                <span className="dash-bell-btn__dot" aria-hidden="true" />
              </button>
              <button type="button" className="dash-account-btn" aria-label="Admin profile">
                <span className="dash-account-btn__circle">
                  <User className="dash-account-btn__icon" strokeWidth={1.8} />
                </span>
                <span className="dash-account-btn__label">Admin</span>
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

        <div className="dash-content add-user-content">
          {/* Page Heading + Back Button */}
          <div className="add-user-header">
            <button
              type="button"
              className="add-user-back-btn"
              onClick={() => navigateTo('#/admin/users')}
              aria-label="Back to User Management"
            >
              <ArrowLeft className="add-user-back-btn__icon" strokeWidth={2.1} />
            </button>

            <span className="add-user-badge" aria-hidden="true">
              <UserPlus className="add-user-badge__icon" strokeWidth={1.9} />
            </span>

            <div>
              <h1 className="add-user-title">Add New User</h1>
              <p className="add-user-subtitle">
                Create a new participant account for the certificate portal.
              </p>
            </div>
          </div>

          {banner && (
            <div
              className={`add-user-banner add-user-banner--${banner.type}`}
              role={banner.type === 'error' ? 'alert' : 'status'}
            >
              {banner.text}
            </div>
          )}

          {/* Gold-bordered Form Card */}
          <form className="add-user-form" onSubmit={handleSubmit} noValidate>
            <div className="add-user-card">
              {/* Section A: User Information */}
              <section className="add-user-section" aria-labelledby="section-user-info">
                <div className="add-user-section__head">
                  <User className="add-user-section__icon" strokeWidth={1.9} aria-hidden="true" />
                  <h2 id="section-user-info" className="add-user-section__title">
                    User Information
                  </h2>
                </div>
                <div className="add-user-section__line" aria-hidden="true" />

                <div className="add-user-field">
                  <label className="add-user-label" htmlFor="add-user-fullname">
                    Full Name <span className="add-user-req" aria-hidden="true">*</span>
                  </label>
                  <div className="add-user-input-wrap">
                    <User className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                    <input
                      id="add-user-fullname"
                      name="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      placeholder="Enter participant's full name"
                      className="add-user-input"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="add-user-error" role="alert">{errors.fullName}</p>
                  )}
                </div>

                <div className="add-user-field">
                  <label className="add-user-label" htmlFor="add-user-email">
                    Email Address <span className="add-user-req" aria-hidden="true">*</span>
                  </label>
                  <div className="add-user-input-wrap">
                    <Mail className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                    <input
                      id="add-user-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="Enter email address"
                      className="add-user-input"
                    />
                  </div>
                  {errors.email && (
                    <p className="add-user-error" role="alert">{errors.email}</p>
                  )}
                </div>
              </section>

              <div className="add-user-divider" aria-hidden="true" />

              {/* Section B: Account Details */}
              <section className="add-user-section" aria-labelledby="section-account-details">
                <div className="add-user-section__head">
                  <Lock className="add-user-section__icon" strokeWidth={1.9} aria-hidden="true" />
                  <h2 id="section-account-details" className="add-user-section__title">
                    Account Details
                  </h2>
                </div>
                <div className="add-user-section__line" aria-hidden="true" />

                <div className="add-user-field">
                  <label className="add-user-label" htmlFor="add-user-password">
                    Password <span className="add-user-req" aria-hidden="true">*</span>
                  </label>
                  <div className="add-user-input-wrap">
                    <Lock className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                    <input
                      id="add-user-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Enter password"
                      className="add-user-input add-user-input--password"
                    />
                    <button
                      type="button"
                      className="add-user-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="add-user-error" role="alert">{errors.password}</p>
                  )}
                </div>

                <div className="add-user-field">
                  <label className="add-user-label" htmlFor="add-user-confirm-password">
                    Confirm Password <span className="add-user-req" aria-hidden="true">*</span>
                  </label>
                  <div className="add-user-input-wrap">
                    <Lock className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                    <input
                      id="add-user-confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      placeholder="Re-enter password"
                      className="add-user-input add-user-input--password"
                    />
                    <button
                      type="button"
                      className="add-user-eye-btn"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      aria-pressed={showConfirmPassword}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="add-user-error" role="alert">{errors.confirmPassword}</p>
                  )}
                </div>
              </section>

              {/* Mobile Buttons inside card (Image 1) */}
              <div className="add-user-actions add-user-actions--mobile">
                <button
                  type="submit"
                  className="add-user-submit-btn"
                  disabled={isSubmitting}
                >
                  <UserPlus className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                  <span>{isSubmitting ? 'Creating...' : 'Create User'}</span>
                </button>
                <button
                  type="button"
                  className="add-user-cancel-btn"
                  onClick={() => navigateTo('#/admin/users')}
                >
                  <X className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>

            {/* Desktop Buttons below card (Image 2) */}
            <div className="add-user-actions add-user-actions--desktop">
              <button
                type="submit"
                className="add-user-submit-btn"
                disabled={isSubmitting}
              >
                <UserPlus className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                <span>{isSubmitting ? 'Creating...' : 'Create User'}</span>
              </button>
              <button
                type="button"
                className="add-user-cancel-btn"
                onClick={() => navigateTo('#/admin/users')}
              >
                <X className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
