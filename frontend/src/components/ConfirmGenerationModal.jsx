import React, { useEffect } from 'react';
import { Info, User, X } from 'lucide-react';
import { ModalCertificateEmblem, SparkleIcon } from './CertificateIcons';

export default function ConfirmGenerationModal({
  isOpen,
  participantName,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="confirm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="confirm-modal">
        <button
          type="button"
          className="confirm-modal__close"
          onClick={onCancel}
          aria-label="Close confirmation dialog"
        >
          <X className="confirm-modal__close-icon" strokeWidth={2.2} />
        </button>

        <ModalCertificateEmblem />

        <h2 id="confirm-modal-title" className="confirm-modal__title">
          Confirm Certificate Generation
        </h2>

        <p className="confirm-modal__prompt">
          Do you want to generate your participation certificate with the following name?
        </p>

        <div className="confirm-modal__name-pill">
          <User className="confirm-modal__name-icon" strokeWidth={1.9} aria-hidden="true" />
          <span className="confirm-modal__name-text">{participantName}</span>
        </div>

        <div className="confirm-modal__warning-box" role="note">
          <Info className="confirm-modal__warning-icon" strokeWidth={2} aria-hidden="true" />
          <p className="confirm-modal__warning-text">
            Once generated, the certificate{' '}
            <strong>cannot be edited or changed.</strong>
          </p>
        </div>

        <div className="confirm-modal__actions">
          <button
            type="button"
            className="confirm-modal__cancel-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="confirm-modal__confirm-btn"
            onClick={onConfirm}
          >
            <SparkleIcon className="confirm-modal__confirm-sparkle" />
            <span>Generate Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
