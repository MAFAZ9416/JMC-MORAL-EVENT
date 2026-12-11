import React, { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { createParticipantByAdmin } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminAddUserPage() {
  const navigate = useNavigate();
  const { admin } = useOutletContext() || {};

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

      navigate('/admin/users', {
        replace: true,
        state: {
          notification: result.detail || 'Participant account created successfully.',
        },
      });
    } catch (err) {
      if (err.isAuthError || err.status === 401 || err.status === 403) {
        navigate('/admin/login', { replace: true });
        return;
      }

      const fieldErrs = err.fieldErrors || {};
      const mapped = {};
      if (fieldErrs.full_name?.length) mapped.fullName = fieldErrs.full_name[0];
      if (fieldErrs.email?.length) mapped.email = fieldErrs.email[0];
      if (fieldErrs.password?.length) mapped.password = fieldErrs.password[0];
      if (fieldErrs.confirm_password?.length) mapped.confirmPassword = fieldErrs.confirm_password[0];
      if (Object.keys(mapped).length) setErrors(mapped);

      setBanner({
        type: 'error',
        text: err.message || 'Unable to create participant account.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AdminLayout mainClassName="add-user-main" admin={admin}>
      <div className="dash-content add-user-content">
        {/* Page Heading + Back Button */}
        <div className="add-user-header">
          <button
            type="button"
            className="add-user-back-btn"
            onClick={() => navigate('/admin/users')}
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

            {/* Mobile Buttons inside card */}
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
                onClick={() => navigate('/admin/users')}
              >
                <X className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                <span>Cancel</span>
              </button>
            </div>
          </div>

          {/* Desktop Buttons below card */}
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
              onClick={() => navigate('/admin/users')}
            >
              <X className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
