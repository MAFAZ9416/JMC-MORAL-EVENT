import React from 'react';
import { Award, Users } from 'lucide-react';

export default function DesktopFooter() {
  return (
    <footer className="desktop-footer" aria-label="Portal information">
      <div className="desktop-footer__item">
        <Users className="desktop-footer__icon" strokeWidth={1.5} aria-hidden="true" />
        <div className="desktop-footer__text">
          <span className="desktop-footer__muted">Organized by</span>
          <span className="desktop-footer__strong">Human Development Centre &ndash;</span>
          <span className="desktop-footer__strong">Manitha Mempattu Maiyam</span>
        </div>
      </div>

      <span className="desktop-footer__divider" aria-hidden="true" />

      <div className="desktop-footer__item">
        <Award className="desktop-footer__icon" strokeWidth={1.5} aria-hidden="true" />
        <div className="desktop-footer__text">
          <span className="desktop-footer__strong">Certificate</span>
          <span className="desktop-footer__strong">Access Portal</span>
        </div>
      </div>
    </footer>
  );
}
