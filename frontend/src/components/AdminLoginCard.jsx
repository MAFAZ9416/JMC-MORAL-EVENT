import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { CollegeLineArt } from './CollegeIllustrations';
import { loginAdmin } from '../services/authService';

function AdminShieldCrownIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 4L29 8.5V17.2C29 24.1 24.3 29.8 18 32C11.7 29.8 7 24.1 7 17.2V8.5L18 4Z"
        stroke="#E5BF6A"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M11.8 21.5L10.5 14.5L14.5 17.2L18 12.5L21.5 17.2L25.5 14.5L24.2 21.5H11.8Z"
        fill="#E5BF6A"
      />
      <rect x="11.8" y="22.8" width="12.4" height="1.8" rx="0.9" fill="#E5BF6A" />
    </svg>
  );
}

export default function AdminLoginCard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!email.trim() || !password) {
      setStatusMessage('Please enter both your admin email and password.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');
    try {
      const result = await loginAdmin({ email, password });
      if (result.ok) {
        navigate('/admin/dashboard', { replace: true });
        return;
      }
      setStatusMessage(result.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-card admin-card">
      <div className="admin-card__header">
        <div className="admin-card__shield-box" aria-hidden="true">
          <AdminShieldCrownIcon className="admin-card__shield-icon" />
        </div>
        <div className="admin-card__title-group">
          <span className="admin-card__badge">ADMIN PORTAL</span>
          <h2 className="admin-card__title">Admin Login</h2>
        </div>
      </div>

      <p className="admin-card__subtitle">
        Login to manage participants and
        <br />
        certificates.
      </p>

      <form className="login-form admin-form" onSubmit={handleSubmit} noValidate>
        <div className="login-form__field">
          <label className="login-form__label" htmlFor="admin-email">
            <Mail className="login-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Email Address</span>
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (statusMessage) setStatusMessage('');
            }}
            placeholder="Enter admin email"
            className="login-form__input"
          />
        </div>

        <div className="login-form__field">
          <label className="login-form__label" htmlFor="admin-password">
            <Lock className="login-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Password</span>
          </label>
          <div className="login-form__password-wrap">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (statusMessage) setStatusMessage('');
              }}
              placeholder="Enter your password"
              className="login-form__input login-form__input--password"
            />
            <button
              type="button"
              className="login-form__toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeOff className="login-form__eye-icon" strokeWidth={1.8} />
              ) : (
                <Eye className="login-form__eye-icon" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>

        {statusMessage && (
          <p className="login-form__status" role="status">
            {statusMessage}
          </p>
        )}

        <button type="submit" className="login-form__submit" disabled={isSubmitting}>
          <span>{isSubmitting ? 'Signing in...' : 'Login as Admin'}</span>
          <ArrowRight className="login-form__submit-arrow" strokeWidth={2} aria-hidden="true" />
        </button>
      </form>

      {/* Desktop-only bottom college line art inside card */}
      <div className="login-card__footer admin-card__footer">
        <CollegeLineArt variant="light" className="login-card__building-art" />
        <p className="login-card__college-name">JAMAL MOHAMED COLLEGE (AUTONOMOUS)</p>
        <div className="login-card__college-city-row">
          <span className="login-card__city-line" aria-hidden="true" />
          <p className="login-card__college-city">TIRUCHIRAPPALLI</p>
          <span className="login-card__city-line" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
