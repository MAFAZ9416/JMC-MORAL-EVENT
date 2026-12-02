import React, { useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  ChevronDown,
  Crown,
  Download,
  Home,
  Infinity as InfinityIcon,
  Info,
  LogOut,
  Menu,
  Settings,
  User,
  Users,
} from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CertificateTemplatePreview from '../components/CertificateTemplatePreview';
import CollegeHeader from '../components/CollegeHeader';
import { LaurelWreath, MandalaPattern } from '../components/CollegeIllustrations';

function downloadCertificateImage(participantName) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Parchment background
  ctx.fillStyle = '#FAF3E4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer navy & gold borders
  ctx.strokeStyle = '#0E1F33';
  ctx.lineWidth = 22;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = '#D4A853';
  ctx.lineWidth = 6;
  ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F2136';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('JAMAL MOHAMED COLLEGE', canvas.width / 2, 130);

  ctx.font = '600 22px sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('( A U T O N O M O U S )  •  T I R U C H I R A P P A L L I', canvas.width / 2, 172);
  ctx.fillText('Human Development Centre – Manitha Mempattu Maiyam', canvas.width / 2, 214);

  // Event Title
  ctx.fillStyle = '#0F2136';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('REALIZE YOURSELF 2027', canvas.width / 2, 310);

  ctx.fillStyle = '#B8872B';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('"Embrace today, empower tomorrow"', canvas.width / 2, 362);

  // Banner
  ctx.fillStyle = '#0E1F33';
  ctx.fillRect(260, 405, 880, 68);
  ctx.fillStyle = '#E7C87D';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('CERTIFICATE OF PARTICIPATION', canvas.width / 2, 450);

  // Participant Name
  ctx.fillStyle = '#475569';
  ctx.font = '24px sans-serif';
  ctx.fillText('This is proudly presented to', canvas.width / 2, 545);

  ctx.fillStyle = '#0F2136';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(participantName, canvas.width / 2, 635);

  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(360, 660);
  ctx.lineTo(1040, 660);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '24px sans-serif';
  ctx.fillText('for participating in REALIZE YOURSELF 2027 (உன்னை உணர்).', canvas.width / 2, 725);

  const link = document.createElement('a');
  const safeSlug = participantName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `realize-yourself-2027-${safeSlug || 'certificate'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export default function AdminCertificatesPage() {
  const [participantName, setParticipantName] = useState('');
  const [generatedName, setGeneratedName] = useState('');
  const [errorText, setErrorText] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const navigateTo = (hash) => {
    window.location.hash = hash;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = participantName.trim();
    if (!trimmed) {
      setErrorText("Please enter participant's full name.");
      return;
    }
    setErrorText('');
    setGeneratedName(trimmed);
    downloadCertificateImage(trimmed);
    setStatusNote(`Certificate generated and downloaded for "${trimmed}".`);
  };

  const handlePreviewClick = () => {
    const trimmed = participantName.trim();
    if (trimmed) {
      setGeneratedName(trimmed);
      setErrorText('');
    }
  };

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
            className="dash-nav-item"
            onClick={() => navigateTo('#/admin/dashboard')}
          >
            <Home className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button type="button" className="dash-nav-item dash-nav-item--active">
            <Award className="dash-nav-item__icon" strokeWidth={2} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-nav-item">
            <Users className="dash-nav-item__icon" strokeWidth={1.8} aria-hidden="true" />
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
      <div className="dash-main cert-page-main">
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

        <div className="dash-content cert-content">
          {/* Header + Desktop Date Pill */}
          <div className="cert-header-row">
            <div className="cert-header-left">
              <span className="cert-header-badge" aria-hidden="true">
                <Award className="cert-header-badge__icon" strokeWidth={1.9} />
              </span>
              <div>
                <h1 className="cert-header-title">Certificate Generator</h1>
                <p className="cert-header-subtitle">
                  Generate and download participation certificates for any number of participants.
                </p>
              </div>
            </div>

            <div className="dash-date-pill cert-date-pill">
              <Calendar className="dash-date-pill__icon" strokeWidth={1.8} aria-hidden="true" />
              <span>Sun, 30 Nov 2026</span>
            </div>
          </div>

          {/* Main 2-column Desktop / Stacked Mobile Workspace */}
          <div className="cert-workspace">
            <div className="cert-preview-col">
              <CertificateTemplatePreview
                generatedName={generatedName}
                onPreviewClick={handlePreviewClick}
              />
            </div>

            <div className="cert-form-col">
              <form className="cert-form-card" onSubmit={handleSubmit} noValidate>
                <div className="cert-form__field">
                  <label className="cert-form__label" htmlFor="cert-participant-name">
                    <User className="cert-form__label-icon" strokeWidth={1.8} aria-hidden="true" />
                    <span>Participant Full Name</span>
                    <span className="cert-form__required" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="cert-participant-name"
                    name="participantName"
                    type="text"
                    required
                    value={participantName}
                    onChange={(e) => {
                      setParticipantName(e.target.value);
                      if (errorText) setErrorText('');
                      if (statusNote) setStatusNote('');
                    }}
                    placeholder="Enter participant's full name"
                    className="cert-form__input"
                  />
                  {errorText && (
                    <p className="cert-form__error" role="alert">
                      {errorText}
                    </p>
                  )}
                </div>

                <button type="submit" className="cert-form__submit">
                  <Download className="cert-form__submit-icon" strokeWidth={2.1} aria-hidden="true" />
                  <span>Generate &amp; Download Certificate</span>
                </button>

                <div className="cert-unlimited-box">
                  <InfinityIcon className="cert-unlimited-box__icon" strokeWidth={2.2} aria-hidden="true" />
                  <p className="cert-unlimited-box__text">
                    Admin can generate and download <strong>unlimited</strong> certificates for
                    participants.
                  </p>
                </div>

                {statusNote && (
                  <p className="cert-form__status" role="status">
                    {statusNote}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Desktop Bottom Note Bar */}
          <div className="cert-note-bar" role="note">
            <Info className="cert-note-bar__icon" strokeWidth={1.9} aria-hidden="true" />
            <p className="cert-note-bar__text">
              <span className="cert-note-bar__lead">Note :</span> This will generate a Participation
              Certificate for{' '}
              <span className="cert-note-bar__event">
                REALIZE YOURSELF 2027 (உன்னை உணர்).
              </span>
            </p>
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <nav className="dash-bottom-nav" aria-label="Mobile navigation">
          <button
            type="button"
            className="dash-bottom-nav__item"
            onClick={() => navigateTo('#/admin/dashboard')}
          >
            <Home className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Dashboard</span>
          </button>
          <button type="button" className="dash-bottom-nav__item dash-bottom-nav__item--active">
            <Award className="dash-bottom-nav__icon" strokeWidth={2} aria-hidden="true" />
            <span>Certificates</span>
          </button>
          <button type="button" className="dash-bottom-nav__item">
            <Users className="dash-bottom-nav__icon" strokeWidth={1.8} aria-hidden="true" />
            <span>Users</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
