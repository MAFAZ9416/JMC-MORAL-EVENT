import React from 'react';
import { ArrowRight, Download, Info, Lock, User } from 'lucide-react';
import { CertificateBadgeIcon, SilverLaurel, SparkleIcon } from './CertificateIcons';

export default function CertificateLockedCard({
  fullName,
  onFullNameChange,
  onGenerateClick,
  validationError,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onGenerateClick();
  };

  return (
    <div className="home-card">
      <div className="home-card__header">
        <div className="home-card__badge" aria-hidden="true">
          <CertificateBadgeIcon className="home-card__badge-icon" />
        </div>
        <div className="home-card__title-group">
          <h2 className="home-card__title">Participation Certificate</h2>
          <p className="home-card__subtitle">
            Enter your full name as registered and generate your certificate.
          </p>
        </div>
      </div>

      {/* Locked Certificate Preview Box */}
      <div className="locked-box" aria-label="Certificate locked status">
        <span className="locked-box__corner locked-box__corner--tl" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--tr" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--bl" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--br" aria-hidden="true" />

        <div className="locked-box__emblem-row">
          <SilverLaurel side="left" className="locked-box__laurel" />
          <div className="locked-box__lock-circle" aria-hidden="true">
            <Lock className="locked-box__lock-icon" strokeWidth={2.2} />
          </div>
          <SilverLaurel side="right" className="locked-box__laurel" />
        </div>

        <h3 className="locked-box__title">Certificate Locked</h3>

        <div className="locked-box__info-pill">
          <Info className="locked-box__info-icon" strokeWidth={2} aria-hidden="true" />
          <p className="locked-box__info-text">
            Enter your full name below to generate and download your certificate.
          </p>
        </div>
      </div>

      <form className="home-form" onSubmit={handleSubmit} noValidate>
        <div className="home-form__field">
          <label className="home-form__label" htmlFor="participant-full-name">
            <User className="home-form__label-icon" strokeWidth={1.9} aria-hidden="true" />
            <span>Full Name</span>
          </label>
          <input
            id="participant-full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            placeholder="Enter your full name"
            className="home-form__input"
          />
          {validationError && (
            <p className="home-form__error" role="alert">
              {validationError}
            </p>
          )}
        </div>

        <button type="submit" className="home-form__generate-btn">
          <SparkleIcon className="home-form__sparkle" />
          <span>Generate Certificate</span>
          <ArrowRight className="home-form__arrow" strokeWidth={2} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="home-form__download-btn"
          disabled
          aria-disabled="true"
        >
          <Download className="home-form__download-icon" strokeWidth={1.9} aria-hidden="true" />
          <span>Download Certificate</span>
        </button>
      </form>
    </div>
  );
}
