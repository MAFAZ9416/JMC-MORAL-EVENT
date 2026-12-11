import React, { useEffect, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { User } from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import CertificateLockedCard from '../components/CertificateLockedCard';
import CollegeHeader from '../components/CollegeHeader';
import ConfirmGenerationModal from '../components/ConfirmGenerationModal';
import DesktopFooter from '../components/DesktopFooter';
import EventBranding from '../components/EventBranding';
import { MandalaPattern } from '../components/CollegeIllustrations';
import {
  downloadParticipantCertificate,
  fetchParticipantHome,
  generateParticipantCertificate,
  getAccessToken,
  logoutParticipant,
} from '../services/authService';

export default function ParticipantHomePage() {
  const navigate = useNavigate();
  const { initialHomeData } = useOutletContext() || {};
  const [fullName, setFullName] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isGenerated, setIsGenerated] = useState(Boolean(initialHomeData?.certificate_generated));
  const [isDownloaded, setIsDownloaded] = useState(Boolean(initialHomeData?.is_downloaded));
  const [confirmedName, setConfirmedName] = useState(initialHomeData?.confirmed_name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (initialHomeData) {
      setIsGenerated(Boolean(initialHomeData.certificate_generated));
      setIsDownloaded(Boolean(initialHomeData.is_downloaded));
      setConfirmedName(initialHomeData.confirmed_name || '');
      return;
    }
    if (!getAccessToken()) return;
    let active = true;
    fetchParticipantHome()
      .then((data) => {
        if (!active) return;
        setIsGenerated(Boolean(data.certificate_generated));
        setIsDownloaded(Boolean(data.is_downloaded));
        setConfirmedName(data.confirmed_name || '');
      })
      .catch((err) => {
        if (err.isAuthError) {
          navigate('/', { replace: true });
        }
      });
    return () => {
      active = false;
    };
  }, [initialHomeData, navigate]);

  const handleFullNameChange = (value) => {
    setFullName(value);
    if (validationError) setValidationError('');
  };

  const handleGenerateClick = () => {
    const trimmed = fullName.trim();
    if (!trimmed) {
      setValidationError('Please enter your full name before generating.');
      return;
    }
    setIsConfirmOpen(true);
  };

  const handleCancelModal = () => {
    setIsConfirmOpen(false);
  };

  const handleConfirmModal = async () => {
    if (isSubmitting) return;
    const trimmed = fullName.trim();
    if (!trimmed) {
      setIsConfirmOpen(false);
      return;
    }
    if (!getAccessToken()) {
      setIsConfirmOpen(false);
      navigate('/', { replace: true });
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await generateParticipantCertificate(trimmed);
      setIsGenerated(Boolean(data.certificate_generated));
      setIsDownloaded(Boolean(data.is_downloaded));
      setConfirmedName(data.confirmed_name || trimmed);
      setValidationError('');
    } catch (err) {
      if (err.isAuthError) {
        navigate('/', { replace: true });
        return;
      }
      if (err.status === 409 && err.data?.confirmed_name) {
        setIsGenerated(true);
        setConfirmedName(err.data.confirmed_name);
      }
      setValidationError(err.message || 'Unable to generate certificate.');
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  const handleDownloadClick = async () => {
    if (isDownloading || isDownloaded) return;
    setIsDownloading(true);
    setValidationError('');
    try {
      await downloadParticipantCertificate();
      setIsDownloaded(true);
      try {
        const refreshed = await fetchParticipantHome();
        setIsDownloaded(Boolean(refreshed.is_downloaded));
      } catch {
        // Keep optimistic downloaded state if refresh fails
      }
    } catch (err) {
      if (err.isAuthError) {
        navigate('/', { replace: true });
        return;
      }
      if (err.status === 409) {
        setIsDownloaded(true);
      }
      setValidationError(err.message || 'Unable to download certificate.');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleLogoutClick = async () => {
    await logoutParticipant();
    navigate('/', { replace: true });
  };

  return (
    <main className="portal-page home-page">
      {/* Subtle decorative corner mandala watermarks */}
      <MandalaPattern className="portal-page__mandala portal-page__mandala--top-right" />
      <MandalaPattern className="portal-page__mandala portal-page__mandala--bottom-left" />

      {/* Top-right account icon button */}
      <button
        type="button"
        className="home-profile-btn"
        aria-label="Log out of participant account"
        title="Logout"
        onClick={handleLogoutClick}
      >
        <User className="home-profile-btn__icon" strokeWidth={1.6} aria-hidden="true" />
      </button>

      <div className="portal-layout home-layout">
        <div className="portal-showcase home-showcase">
          <div className="hero-banner home-hero-banner">
            <div className="hero-banner__sky" aria-hidden="true" />
            <img
              src={collegeBuildingImg}
              alt="Jamal Mohamed College campus building"
              className="hero-banner__image"
            />
            <div className="hero-banner__header-wrap">
              <CollegeHeader />
            </div>

            {/* Mobile convex arch wave */}
            <svg
              className="hero-banner__wave hero-banner__wave--mobile"
              viewBox="0 0 390 56"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="homeMobileWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9C7428" />
                  <stop offset="28%" stopColor="#E4C170" />
                  <stop offset="50%" stopColor="#C89B3C" />
                  <stop offset="75%" stopColor="#E4C170" />
                  <stop offset="100%" stopColor="#9C7428" />
                </linearGradient>
              </defs>
              <path
                d="M0,18 C115,54 275,54 390,18 L390,56 L0,56 Z"
                fill="#0E1F33"
              />
              <path
                d="M0,18 C115,54 275,54 390,18"
                fill="none"
                stroke="url(#homeMobileWaveGold)"
                strokeWidth="2.5"
              />
            </svg>

            {/* Desktop S-curve wave */}
            <svg
              className="hero-banner__wave hero-banner__wave--desktop"
              viewBox="0 0 840 96"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="homeDesktopWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8E6923" />
                  <stop offset="35%" stopColor="#D8AF5A" />
                  <stop offset="75%" stopColor="#E6C577" />
                  <stop offset="100%" stopColor="#B88B35" />
                </linearGradient>
              </defs>
              <path
                d="M0,48 C220,98 560,92 840,10 L840,96 L0,96 Z"
                fill="#0E1F33"
              />
              <path
                d="M0,48 C220,98 560,92 840,10"
                fill="none"
                stroke="url(#homeDesktopWaveGold)"
                strokeWidth="3"
              />
            </svg>
          </div>

          <div className="showcase-body home-showcase-body">
            <EventBranding />
          </div>

          {/* Sweeping gold accent ribbon near bottom-left */}
          <svg
            className="portal-page__bottom-ribbon"
            viewBox="0 0 720 72"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="homeBottomRibbonGold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E4C170" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#C89B3C" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#C89B3C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-10,68 C140,22 360,34 690,46"
              fill="none"
              stroke="url(#homeBottomRibbonGold)"
              strokeWidth="4"
            />
          </svg>

          <DesktopFooter />
        </div>

        <section className="portal-card-column home-card-column" aria-label="Participation Certificate">
          <CertificateLockedCard
            fullName={fullName}
            onFullNameChange={handleFullNameChange}
            onGenerateClick={handleGenerateClick}
            onDownloadClick={handleDownloadClick}
            validationError={validationError}
            isGenerated={isGenerated}
            isDownloaded={isDownloaded}
            confirmedName={confirmedName}
            isSubmitting={isSubmitting}
            isDownloading={isDownloading}
          />
        </section>
      </div>

      {/* Bottom-right desktop & mobile subtle gold ribbon */}
      <svg
        className="home-page__corner-ribbon"
        viewBox="0 0 240 60"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,58 C85,48 165,24 240,2"
          fill="none"
          stroke="url(#homeDesktopWaveGold)"
          strokeWidth="5"
          opacity="0.85"
        />
      </svg>

      <ConfirmGenerationModal
        isOpen={isConfirmOpen}
        participantName={fullName.trim()}
        onCancel={handleCancelModal}
        onConfirm={handleConfirmModal}
      />
    </main>
  );
}
