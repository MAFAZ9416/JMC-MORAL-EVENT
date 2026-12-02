import React from 'react';
import { LaurelWreath } from './CollegeIllustrations';

export default function EventBranding() {
  return (
    <section className="event-branding" aria-label="Realize Yourself 2027">
      <div className="event-branding__lockup">
        <LaurelWreath side="left" className="event-branding__laurel" />

        <div className="event-branding__center">
          <h1 className="event-branding__title">
            <span className="event-branding__realize">REALIZE</span>
            <span className="event-branding__yourself">YOURSELF</span>
          </h1>
          <div className="event-branding__year-row">
            <span className="event-branding__year-line" aria-hidden="true" />
            <span className="event-branding__year">2 0 2 7</span>
            <span className="event-branding__year-line" aria-hidden="true" />
          </div>
        </div>

        <LaurelWreath side="right" className="event-branding__laurel" />
      </div>

      <div className="event-branding__tamil-badge" lang="ta">
        <span>உன்னை உணர்</span>
      </div>

      <p className="event-branding__tagline">Embrace today, empower tomorrow.</p>
      <div className="event-branding__tagline-accent" aria-hidden="true" />
    </section>
  );
}
