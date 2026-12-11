import React from 'react';
import { ArrowRight, CheckCircle2, Download, Info, Lock, User } from 'lucide-react';
import { CertificateBadgeIcon, SilverLaurel, SparkleIcon } from './CertificateIcons';

export default function CertificateLockedCard({
  fullName,
  onFullNameChange,
  onGenerateClick,
  onDownloadClick,
  validationError,
  isGenerated = false,
  isDownloaded = false,
  confirmedName = '',
  isSubmitting = false,
  isDownloading = false,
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
            {isGenerated
              ? 'Your participation certificate has been generated and is ready to download.'
              : 'Enter your full name as registered and generate your certificate.'}
          </p>
        </div>
      </div>

      {/* Certificate Status Box */}
      <div
        className="locked-box"
        aria-label={isGenerated ? 'Certificate generated status' : 'Certificate locked status'}
      >
        <span className="locked-box__corner locked-box__corner--tl" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--tr" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--bl" aria-hidden="true" />
        <span className="locked-box__corner locked-box__corner--br" aria-hidden="true" />

        <div className="locked-box__emblem-row">
          <SilverLaurel side="left" className="locked-box__laurel" />
          <div className="locked-box__lock-circle" aria-hidden="true">
            {isGenerated ? (
              <CheckCircle2 className="locked-box__lock-icon" strokeWidth={2.2} />
            ) : (
              <Lock className="locked-box__lock-icon" strokeWidth={2.2} />
            )}
          </div>
          <SilverLaurel side="right" className="locked-box__laurel" />
        </div>

        <h3 className="locked-box__title">
          {isGenerated ? confirmedName : 'Certificate Locked'}
        </h3>

        <div className="locked-box__info-pill">
          <Info className="locked-box__info-icon" strokeWidth={2} aria-hidden="true" />
          <p className="locked-box__info-text">
            {isDownloaded
              ? 'Your certificate has already been downloaded successfully.'
              : isGenerated
                ? 'Confirmed name is permanently locked. You may download your certificate once.'
                : 'Enter your full name below to generate and download your certificate.'}
          </p>
        </div>
      </div>

      <form className="home-form" onSubmit={handleSubmit} noValidate>
        {!isGenerated && (
          <>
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

            <button
              type="submit"
              className="home-form__generate-btn"
              disabled={isSubmitting}
            >
              <SparkleIcon className="home-form__sparkle" />
              <span>{isSubmitting ? 'Generating...' : 'Generate Certificate'}</span>
              <ArrowRight className="home-form__arrow" strokeWidth={2} aria-hidden="true" />
            </button>
          </>
        )}

        {isGenerated && validationError && (
          <p className="home-form__error" role="alert">
            {validationError}
          </p>
        )}

        <button
          type="button"
          className="home-form__download-btn"
          disabled={!isGenerated || isDownloaded || isDownloading}
          aria-disabled={!isGenerated || isDownloaded || isDownloading}
          onClick={onDownloadClick}
          style={
            isGenerated && !isDownloaded
              ? {
                  backgroundColor: '#102338',
                  borderColor: '#102338',
                  color: '#d9b059',
                  cursor: 'pointer',
                }
              : undefined
          }
        >
          <Download className="home-form__download-icon" strokeWidth={1.9} aria-hidden="true" />
          <span>
            {isDownloaded
              ? 'Certificate Downloaded'
              : isDownloading
                ? 'Downloading...'
                : 'Download Certificate'}
          </span>
        </button>
      </form>
    </div>
  );
}
