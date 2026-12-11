import React, { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Calendar,
  Lock,
  Mail,
  Save,
  Settings,
  ShieldCheck,
  User,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { fetchAdminSettings, updateAdminSettings } from '../services/authService';

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const { admin } = useOutletContext() || {};

  const [fullName, setFullName] = useState(admin?.full_name || '');
  const [email, setEmail] = useState(admin?.email || '');
  const [portalInfo, setPortalInfo] = useState({
    event_name: 'REALIZE YOURSELF 2027 (உன்னை உணர்)',
    institution: 'Jamal Mohamed College (Autonomous), Tiruchirappalli',
    participant_certificate_limit: 1,
    session_timeout_minutes: 120,
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let active = true;
    fetchAdminSettings()
      .then((data) => {
        if (!active) return;
        if (data.admin) {
          setFullName(data.admin.full_name || '');
          setEmail(data.admin.email || '');
        }
        if (data.portal) {
          setPortalInfo(data.portal);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err.isAuthError) {
          navigate('/admin/login', { replace: true });
          return;
        }
        setBanner({ type: 'error', text: err.message || 'Unable to load settings.' });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    setBanner(null);

    const payload = {
      full_name: fullName.trim(),
    };

    if (!payload.full_name) {
      setBanner({ type: 'error', text: 'Full name cannot be empty.' });
      return;
    }

    if (currentPassword || newPassword || confirmPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setBanner({ type: 'error', text: 'Please fill all password fields to update your password.' });
        return;
      }
      if (newPassword !== confirmPassword) {
        setBanner({ type: 'error', text: 'New passwords do not match.' });
        return;
      }
      payload.current_password = currentPassword;
      payload.new_password = newPassword;
      payload.confirm_password = confirmPassword;
    }

    setIsSaving(true);
    try {
      const res = await updateAdminSettings(payload);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setBanner({ type: 'success', text: res.detail || 'Settings saved successfully.' });
    } catch (err) {
      if (err.isAuthError) {
        navigate('/admin/login', { replace: true });
        return;
      }
      const fieldMsg =
        err.fieldErrors?.current_password?.[0] ||
        err.fieldErrors?.new_password?.[0] ||
        err.fieldErrors?.confirm_password?.[0] ||
        err.fieldErrors?.full_name?.[0];
      setBanner({ type: 'error', text: fieldMsg || err.message || 'Unable to save settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  const todayLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <AdminLayout mainClassName="add-user-main" admin={admin}>
      <div className="dash-content add-user-content">
        <div className="users-header-row">
          <div className="users-header-left">
            <span className="users-header-badge" aria-hidden="true">
              <Settings className="users-header-badge__icon" strokeWidth={1.8} />
            </span>
            <div>
              <h1 className="users-header-title">Admin Settings</h1>
              <p className="users-header-subtitle">
                Manage administrator profile, password security, and portal configuration.
              </p>
            </div>
          </div>

          <div className="dash-date-pill users-date-pill">
            <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>{todayLabel}</span>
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

        <form className="add-user-form" onSubmit={handleSubmit} noValidate>
          <div className="add-user-card">
            <section className="add-user-section" aria-labelledby="settings-profile-heading">
              <div className="add-user-section__head">
                <User className="add-user-section__icon" strokeWidth={1.9} aria-hidden="true" />
                <h2 id="settings-profile-heading" className="add-user-section__title">
                  Administrator Profile
                </h2>
              </div>
              <div className="add-user-section__line" aria-hidden="true" />

              <div className="add-user-field">
                <label className="add-user-label" htmlFor="settings-fullname">
                  Full Name
                </label>
                <div className="add-user-input-wrap">
                  <User className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="settings-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={loading}
                    placeholder="Administrator name"
                    className="add-user-input"
                  />
                </div>
              </div>

              <div className="add-user-field">
                <label className="add-user-label" htmlFor="settings-email">
                  Email Address
                </label>
                <div className="add-user-input-wrap">
                  <Mail className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="settings-email"
                    type="email"
                    value={email}
                    disabled
                    className="add-user-input"
                  />
                </div>
              </div>
            </section>

            <div className="add-user-divider" aria-hidden="true" />

            <section className="add-user-section" aria-labelledby="settings-security-heading">
              <div className="add-user-section__head">
                <Lock className="add-user-section__icon" strokeWidth={1.9} aria-hidden="true" />
                <h2 id="settings-security-heading" className="add-user-section__title">
                  Change Password (Optional)
                </h2>
              </div>
              <div className="add-user-section__line" aria-hidden="true" />

              <div className="add-user-field">
                <label className="add-user-label" htmlFor="settings-current-pw">
                  Current Password
                </label>
                <div className="add-user-input-wrap">
                  <Lock className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="settings-current-pw"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="add-user-input"
                  />
                </div>
              </div>

              <div className="add-user-field">
                <label className="add-user-label" htmlFor="settings-new-pw">
                  New Password
                </label>
                <div className="add-user-input-wrap">
                  <Lock className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="settings-new-pw"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="add-user-input"
                  />
                </div>
              </div>

              <div className="add-user-field">
                <label className="add-user-label" htmlFor="settings-confirm-pw">
                  Confirm New Password
                </label>
                <div className="add-user-input-wrap">
                  <Lock className="add-user-input-icon" strokeWidth={1.8} aria-hidden="true" />
                  <input
                    id="settings-confirm-pw"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="add-user-input"
                  />
                </div>
              </div>
            </section>

            <div className="add-user-divider" aria-hidden="true" />

            <section className="add-user-section" aria-labelledby="settings-portal-heading">
              <div className="add-user-section__head">
                <ShieldCheck className="add-user-section__icon" strokeWidth={1.9} aria-hidden="true" />
                <h2 id="settings-portal-heading" className="add-user-section__title">
                  Portal Configuration
                </h2>
              </div>
              <div className="add-user-section__line" aria-hidden="true" />

              <div className="admin-settings-summary">
                <div className="admin-settings-summary__row">
                  <span>Event Title</span>
                  <strong>{portalInfo.event_name}</strong>
                </div>
                <div className="admin-settings-summary__row">
                  <span>Institution</span>
                  <strong>{portalInfo.institution}</strong>
                </div>
                <div className="admin-settings-summary__row">
                  <span>Participant Certificate Limit</span>
                  <strong>{portalInfo.participant_certificate_limit} per participant</strong>
                </div>
                <div className="admin-settings-summary__row">
                  <span>Session Token Lifetime</span>
                  <strong>{portalInfo.session_timeout_minutes} minutes</strong>
                </div>
              </div>
            </section>

            <div className="add-user-actions add-user-actions--mobile">
              <button type="submit" className="add-user-submit-btn" disabled={isSaving || loading}>
                <Save className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
                <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </div>

          <div className="add-user-actions add-user-actions--desktop">
            <button type="submit" className="add-user-submit-btn" disabled={isSaving || loading}>
              <Save className="add-user-btn-icon" strokeWidth={2.1} aria-hidden="true" />
              <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
