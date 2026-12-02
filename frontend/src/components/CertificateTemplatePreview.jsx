import React from 'react';
import { Eye } from 'lucide-react';
import collegeBuildingImg from '../assets/college-building.jpg';
import { LaurelWreath } from './CollegeIllustrations';

export default function CertificateTemplatePreview({ generatedName, onPreviewClick }) {
  return (
    <div className="cert-frame">
      <div className="cert-sheet">
        {/* Decorative navy & gold corner ribbons */}
        <div className="cert-sheet__ribbon-tr" aria-hidden="true" />
        <div className="cert-sheet__ribbon-bl" aria-hidden="true" />
        <div className="cert-sheet__inner-border" aria-hidden="true" />

        {/* Subtle faded campus image at bottom */}
        <img
          src={collegeBuildingImg}
          alt=""
          className="cert-sheet__campus-bg"
          aria-hidden="true"
        />

        {/* Top Header Row */}
        <div className="cert-sheet__top">
          <div className="cert-sheet__crest" aria-hidden="true">
            <svg viewBox="0 0 40 44" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M20 3L34 8.5V20.5C34 29.8 28 37.2 20 41C12 37.2 6 29.8 6 20.5V8.5L20 3Z"
                fill="#1D5B3A"
                stroke="#C89B3C"
                strokeWidth="2.2"
              />
              <circle cx="20" cy="19" r="7" fill="#F2C85B" />
              <path d="M14 29H26" stroke="#F2C85B" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <div className="cert-sheet__college-block">
            <p className="cert-sheet__college">JAMAL MOHAMED COLLEGE</p>
            <p className="cert-sheet__status">( A U T O N O M O U S )</p>
            <p className="cert-sheet__city">T I R U C H I R A P P A L L I</p>
            <p className="cert-sheet__organizer">
              Human Development Centre &ndash; Manitha Mempattu Maiyam
            </p>
          </div>

          <div className="cert-sheet__seal" aria-hidden="true">
            <svg viewBox="0 0 48 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 33L13 52L22 47L24 52L26 47L35 52L31 33" fill="#102338" />
              <circle cx="24" cy="22" r="16" fill="#E3A939" stroke="#B67C1A" strokeWidth="2" />
              <circle cx="24" cy="22" r="11" fill="#F7D67C" stroke="#C88D22" strokeWidth="1.5" />
              <path d="M19 25L18 19L21.5 21.5L24 17L26.5 21.5L30 19L29 25H19Z" fill="#9A6612" />
            </svg>
          </div>
        </div>

        {/* Event Lockup */}
        <div className="cert-sheet__event">
          <LaurelWreath side="left" className="cert-sheet__laurel" />
          <div className="cert-sheet__event-center">
            <span className="cert-sheet__realize">REALIZE</span>
            <span className="cert-sheet__yourself">YOURSELF</span>
            <div className="cert-sheet__year-row">
              <span className="cert-sheet__year-line" />
              <span className="cert-sheet__year">2 0 2 7</span>
              <span className="cert-sheet__year-line" />
            </div>
          </div>
          <LaurelWreath side="right" className="cert-sheet__laurel" />
        </div>

        <div className="cert-sheet__tamil" lang="ta">
          <span>உன்னை உணர்</span>
        </div>

        <p className="cert-sheet__tagline">&ldquo;Embrace today, empower tomorrow&rdquo;</p>

        {/* Certificate Banner */}
        <div className="cert-sheet__banner">
          <span>CERTIFICATE OF PARTICIPATION</span>
        </div>

        {/* Blank Participant Name Area (populated only when generated) */}
        <div className="cert-sheet__name-area">
          {generatedName ? (
            <p className="cert-sheet__participant-name">{generatedName}</p>
          ) : (
            <button
              type="button"
              className="cert-sheet__preview-pill"
              onClick={onPreviewClick}
            >
              <Eye className="cert-sheet__preview-icon" strokeWidth={1.9} aria-hidden="true" />
              <span>Preview</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
