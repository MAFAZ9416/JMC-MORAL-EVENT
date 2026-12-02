import React from 'react';
import collegeBuildingImg from '../assets/college-building.jpg';
import AdminLoginCard from '../components/AdminLoginCard';
import CollegeHeader from '../components/CollegeHeader';
import DesktopFooter from '../components/DesktopFooter';
import EventBranding from '../components/EventBranding';
import MobileFooter from '../components/MobileFooter';
import { MandalaPattern } from '../components/CollegeIllustrations';

export default function AdminLoginPage() {
  return (
    <main className="portal-page admin-login-page">
      {/* Subtle decorative corner mandala watermarks */}
      <MandalaPattern className="portal-page__mandala portal-page__mandala--top-right" />
      <MandalaPattern className="portal-page__mandala portal-page__mandala--bottom-left" />
      <MandalaPattern className="portal-page__mandala portal-page__mandala--mid-right" />

      <div className="portal-layout">
        {/* Left column on Desktop / Top + Branding on Mobile */}
        <div className="portal-showcase">
          <div className="hero-banner">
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
                <linearGradient id="adminMobileWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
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
                stroke="url(#adminMobileWaveGold)"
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
                <linearGradient id="adminDesktopWaveGold" x1="0%" y1="0%" x2="100%" y2="0%">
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
                stroke="url(#adminDesktopWaveGold)"
                strokeWidth="3"
              />
            </svg>
          </div>

          <div className="showcase-body">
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
              <linearGradient id="adminBottomRibbonGold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E4C170" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#C89B3C" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#C89B3C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M-10,68 C140,22 360,34 690,46"
              fill="none"
              stroke="url(#adminBottomRibbonGold)"
              strokeWidth="4"
            />
          </svg>

          <DesktopFooter />
        </div>

        {/* Right column on Desktop / Card section on Mobile */}
        <section className="portal-card-column" aria-label="Admin Login">
          <AdminLoginCard />
        </section>

        <MobileFooter />
      </div>
    </main>
  );
}
