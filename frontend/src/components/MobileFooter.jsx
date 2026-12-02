import React from 'react';
import { CollegeLineArt } from './CollegeIllustrations';

export default function MobileFooter() {
  return (
    <footer className="mobile-footer">
      <div className="mobile-footer__art-row" aria-hidden="true">
        <span className="mobile-footer__line" />
        <CollegeLineArt variant="gold" className="mobile-footer__building-art" />
        <span className="mobile-footer__line" />
      </div>
      <p className="mobile-footer__college">JAMAL MOHAMED COLLEGE (AUTONOMOUS)</p>
      <p className="mobile-footer__city">TIRUCHIRAPPALLI</p>
    </footer>
  );
}
