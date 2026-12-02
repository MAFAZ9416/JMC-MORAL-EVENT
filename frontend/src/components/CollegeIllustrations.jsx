import React from 'react';

export function LaurelWreath({ side = 'left', className = '' }) {
  const isRight = side === 'right';
  return (
    <svg
      viewBox="0 0 64 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={isRight ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <path
        d="M44 114C24 96 15 66 24 28C26 20 29 13 33 7"
        stroke="url(#laurelGold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Outer & inner leaves along the stem */}
      <path d="M40 108C32 108 26 104 24 98C31 98 37 102 40 108Z" fill="url(#laurelGold)" />
      <path d="M45 104C47 97 44 91 38 89C37 95 40 101 45 104Z" fill="url(#laurelGold)" />
      <path d="M32 95C24 94 18 89 17 82C24 83 30 88 32 95Z" fill="url(#laurelGold)" />
      <path d="M38 88C41 81 39 74 33 71C31 78 33 84 38 88Z" fill="url(#laurelGold)" />
      <path d="M26 79C18 77 13 71 13 64C20 66 25 72 26 79Z" fill="url(#laurelGold)" />
      <path d="M33 71C37 64 36 57 30 53C27 60 28 67 33 71Z" fill="url(#laurelGold)" />
      <path d="M23 62C15 59 11 53 12 46C18 49 22 55 23 62Z" fill="url(#laurelGold)" />
      <path d="M31 54C35 47 35 40 30 35C26 42 27 49 31 54Z" fill="url(#laurelGold)" />
      <path d="M23 44C16 40 13 34 15 27C21 31 24 37 23 44Z" fill="url(#laurelGold)" />
      <path d="M31 37C36 31 36 24 32 19C28 25 28 32 31 37Z" fill="url(#laurelGold)" />
      <path d="M26 27C21 22 19 16 22 10C26 15 28 21 26 27Z" fill="url(#laurelGold)" />
      <path d="M33 21C38 16 39 10 36 5C31 10 31 16 33 21Z" fill="url(#laurelGold)" />
      <defs>
        <linearGradient id="laurelGold" x1="12" y1="6" x2="48" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6C374" />
          <stop offset="50%" stopColor="#C89B3C" />
          <stop offset="100%" stopColor="#B1842D" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function CollegeLineArt({ variant = 'light', className = '' }) {
  const strokeColor = variant === 'gold' ? '#D4A853' : '#9B9488';
  const accentColor = variant === 'gold' ? '#E4C072' : '#B5AEA2';

  return (
    <svg
      viewBox="0 0 360 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Palm trees behind center */}
      <path d="M168 38V14M168 14C163 11 159 12 156 15M168 14C164 9 160 7 157 9M168 14C173 10 177 11 179 14M168 14C172 9 175 8 178 10" stroke={accentColor} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M192 38V12M192 12C187 9 183 10 180 13M192 12C188 7 184 5 181 7M192 12C197 8 201 9 203 12M192 12C196 7 199 6 202 8" stroke={accentColor} strokeWidth="1.2" strokeLinecap="round" />

      {/* Ground line */}
      <line x1="12" y1="66" x2="348" y2="66" stroke={strokeColor} strokeWidth="1.3" />

      {/* Left Wing */}
      <rect x="26" y="34" width="62" height="32" stroke={strokeColor} strokeWidth="1.3" />
      <line x1="22" y1="34" x2="92" y2="34" stroke={strokeColor} strokeWidth="1.3" />
      {/* Left wing finials */}
      <path d="M30 34V29M44 34V29M58 34V29M72 34V29M86 34V29" stroke={strokeColor} strokeWidth="1.2" />
      {/* Left wing arches */}
      <path d="M33 66V54C33 50 41 50 41 54V66M47 66V54C47 50 55 50 55 54V66M61 66V54C61 50 69 50 69 54V66M75 66V54C75 50 83 50 83 54V66" stroke={strokeColor} strokeWidth="1.1" />
      {/* Left wing upper windows */}
      <rect x="35" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="49" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="63" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="77" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />

      {/* Left Connector */}
      <rect x="88" y="46" width="56" height="20" stroke={strokeColor} strokeWidth="1.2" />
      <line x1="88" y1="42" x2="144" y2="42" stroke={strokeColor} strokeWidth="1.1" />
      <path d="M96 66V56C96 53 102 53 102 56V66M110 66V56C110 53 116 53 116 56V66M124 66V56C124 53 130 53 130 56V66" stroke={strokeColor} strokeWidth="1" />

      {/* Center Facade & Dome */}
      <rect x="144" y="36" width="72" height="30" fill={variant === 'gold' ? 'none' : '#FAF4E8'} stroke={strokeColor} strokeWidth="1.3" />
      <path d="M168 36C168 25 192 25 192 36" stroke={strokeColor} strokeWidth="1.3" />
      <line x1="180" y1="22" x2="180" y2="27" stroke={strokeColor} strokeWidth="1.3" />
      <path d="M152 36V30M160 36V31M200 36V31M208 36V30" stroke={strokeColor} strokeWidth="1.2" />
      {/* Center entrance arch */}
      <path d="M170 66V48C170 42 190 42 190 48V66" stroke={strokeColor} strokeWidth="1.3" />
      <path d="M152 66V52C152 48 160 48 160 52V66M200 66V52C200 48 208 48 208 52V66" stroke={strokeColor} strokeWidth="1.1" />

      {/* Right Connector */}
      <rect x="216" y="46" width="56" height="20" stroke={strokeColor} strokeWidth="1.2" />
      <line x1="216" y1="42" x2="272" y2="42" stroke={strokeColor} strokeWidth="1.1" />
      <path d="M230 66V56C230 53 236 53 236 56V66M244 66V56C244 53 250 53 250 56V66M258 66V56C258 53 264 53 264 56V66" stroke={strokeColor} strokeWidth="1" />

      {/* Right Wing */}
      <rect x="272" y="34" width="62" height="32" stroke={strokeColor} strokeWidth="1.3" />
      <line x1="268" y1="34" x2="338" y2="34" stroke={strokeColor} strokeWidth="1.3" />
      <path d="M274 34V29M288 34V29M302 34V29M316 34V29M330 34V29" stroke={strokeColor} strokeWidth="1.2" />
      <path d="M277 66V54C277 50 285 50 285 54V66M291 66V54C291 50 299 50 299 54V66M305 66V54C305 50 313 50 313 54V66M319 66V54C319 50 327 50 327 54V66" stroke={strokeColor} strokeWidth="1.1" />
      <rect x="279" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="293" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="307" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
      <rect x="321" y="40" width="5" height="7" stroke={strokeColor} strokeWidth="1" />
    </svg>
  );
}

export function MandalaPattern({ className = '' }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="100" cy="100" r="64" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="36" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="14" stroke="currentColor" strokeWidth="1" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 100 100)`}>
          <path
            d="M100 12C112 36 112 52 100 64C88 52 88 36 100 12Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M100 36C106 48 106 58 100 64C94 58 94 48 100 36Z"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </g>
      ))}
    </svg>
  );
}
