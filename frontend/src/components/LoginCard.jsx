import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, GraduationCap, Lock, Mail } from 'lucide-react';
import { CollegeLineArt } from './CollegeIllustrations';
import { loginParticipant } from '../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginCard() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setStatusMessage('Please enter both your registered email and password.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatusMessage('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    setStatusMessage('');
    try {
      const result = await loginParticipant({ email: trimmedEmail, password });
      if (result.ok) {
        navigate('/home', { replace: true });
        return;
      }
      setStatusMessage(result.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-card">
      {/* Desktop-only top graduation cap divider */}
      <div className="login-card__top-emblem" aria-hidden="true">
        <span className="login-card__emblem-line" />
        <GraduationCap className="login-card__cap-icon" strokeWidth={1.75} />
        <span className="login-card__emblem-line" />
      </div>

      <div className="login-card__header">
        <h2 className="login-card__title">Login</h2>
        <span className="login-card__title-bar" aria-hidden="true" />
        <p className="login-card__subtitle">
          Access your participation certificate
          <br />
          through your mail and password.
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <div className="login-form__field">
          <label className="login-form__label" htmlFor="participant-email">
            <Mail className="login-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Email Address</span>
          </label>
          <input
            id="participant-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (statusMessage) setStatusMessage('');
            }}
            placeholder="Enter your registered email"
            className="login-form__input"
          />
        </div>

        <div className="login-form__field">
          <label className="login-form__label" htmlFor="participant-password">
            <Lock className="login-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Password</span>
          </label>
          <div className="login-form__password-wrap">
            <input
              id="participant-password"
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
          <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
          <ArrowRight className="login-form__submit-arrow" strokeWidth={2} aria-hidden="true" />
        </button>
      </form>

      {/* Desktop-only bottom college line art inside card */}
      <div className="login-card__footer">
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
