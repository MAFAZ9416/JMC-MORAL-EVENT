import React from 'react';

export function SparkleIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export function CertificateBadgeIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="6" width="22" height="16" rx="2" stroke="#C89B3C" strokeWidth="1.9" />
      <line x1="8" y1="11" x2="17" y2="11" stroke="#C89B3C" strokeWidth="1.7" strokeLinecap="round" />
      <line x1="8" y1="15" x2="14" y2="15" stroke="#C89B3C" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="22" cy="19" r="4" fill="#FCEFD3" stroke="#C89B3C" strokeWidth="1.8" />
      <path d="M20.2 22.6L19.5 27L22 25.4L24.5 27L23.8 22.6" stroke="#C89B3C" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ModalCertificateEmblem({ className = '' }) {
  return (
    <div className={`modal-emblem ${className}`} aria-hidden="true">
      <div className="modal-emblem__circle">
        <svg viewBox="0 0 56 46" fill="none" xmlns="http://www.w3.org/2000/svg" className="modal-emblem__doc">
          <rect x="4" y="4" width="42" height="30" rx="3" fill="#FAF4E8" stroke="#102338" strokeWidth="2.4" />
          <line x1="12" y1="12" x2="29" y2="12" stroke="#102338" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="12" y1="18" x2="25" y2="18" stroke="#102338" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="12" y1="24" x2="21" y2="24" stroke="#102338" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M36 28L34 42L40 38.5L46 42L44 28" fill="#D9821E" />
          <circle cx="40" cy="24" r="8" fill="#F2AE30" stroke="#FAF4E8" strokeWidth="1.8" />
          <circle cx="40" cy="24" r="4.5" stroke="#D9821E" strokeWidth="1.4" />
        </svg>
      </div>
      <SparkleIcon className="modal-emblem__sparkle modal-emblem__sparkle--tr-lg" />
      <SparkleIcon className="modal-emblem__sparkle modal-emblem__sparkle--tr-sm" />
      <SparkleIcon className="modal-emblem__sparkle modal-emblem__sparkle--bl" />
    </div>
  );
}

export function SilverLaurel({ side = 'left', className = '' }) {
  const isRight = side === 'right';
  return (
    <svg
      viewBox="0 0 48 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={isRight ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <path d="M35 86C18 71 12 46 21 15" stroke="#BDBAB5" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 80C23 80 18 77 16 72C22 72 27 75 30 80Z" fill="#C4C1BC" />
      <path d="M23 68C16 66 12 61 12 55C18 57 22 62 23 68Z" fill="#C4C1BC" />
      <path d="M29 61C33 56 32 50 27 47C25 53 26 58 29 61Z" fill="#C4C1BC" />
      <path d="M19 52C12 49 9 44 10 38C15 41 18 46 19 52Z" fill="#C4C1BC" />
      <path d="M26 45C30 40 30 34 26 30C22 35 23 41 26 45Z" fill="#C4C1BC" />
      <path d="M18 36C12 32 10 27 12 21C17 25 19 30 18 36Z" fill="#C4C1BC" />
      <path d="M26 29C30 24 30 18 27 14C23 19 23 25 26 29Z" fill="#C4C1BC" />
      <path d="M22 19C18 15 17 10 20 5C23 9 24 14 22 19Z" fill="#C4C1BC" />
    </svg>
  );
}
