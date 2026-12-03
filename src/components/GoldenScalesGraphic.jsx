import React from 'react';

/**
 * Premium Golden Scales of Justice with Flowing Ribbon Base
 * Matches the reference design in the left midnight navy banner
 */
export default function GoldenScalesGraphic({ className = '', style = {} }) {
  return (
    <svg
      viewBox="0 0 320 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: '100%', maxWidth: '260px', height: 'auto', ...style }}
    >
      <defs>
        {/* Rich Gold Gradient */}
        <linearGradient id="goldBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#AA8012" />
          <stop offset="25%" stopColor="#F5E8C7" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="75%" stopColor="#FFF2D6" />
          <stop offset="100%" stopColor="#9A7209" />
        </linearGradient>

        <linearGradient id="goldPillarGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9A7209" />
          <stop offset="40%" stopColor="#F5E8C7" />
          <stop offset="70%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#7A5805" />
        </linearGradient>

        <linearGradient id="goldPanGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF2D6" />
          <stop offset="35%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#805C06" />
        </linearGradient>

        <linearGradient id="goldWaveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#FFEAA7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8C650A" stopOpacity="0.6" />
        </linearGradient>

        <linearGradient id="goldWaveGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E2BD44" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#AA8012" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#543B03" stopOpacity="0.2" />
        </linearGradient>

        <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </radialGradient>

        <filter id="shadowFilter" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* Ambient background glow */}
      <ellipse cx="160" cy="100" rx="90" ry="50" fill="url(#goldGlow)" />

      {/* Decorative Gold Waves / Ribbons underneath */}
      <path
        d="M 10 165 C 70 145, 120 175, 170 155 C 220 135, 270 160, 310 148 L 310 180 L 10 180 Z"
        fill="url(#goldWaveGrad2)"
      />
      <path
        d="M 20 170 C 80 150, 140 168, 190 148 C 240 128, 280 150, 305 142"
        stroke="url(#goldWaveGrad1)"
        strokeWidth="3"
        fill="none"
      />
      <path
        d="M 40 178 C 100 160, 160 175, 210 158 C 255 142, 285 160, 310 156"
        stroke="#F5E8C7"
        strokeWidth="1.2"
        strokeOpacity="0.6"
        fill="none"
      />

      {/* Central Pillar of Justice */}
      <g filter="url(#shadowFilter)">
        {/* Base Pedestal */}
        <ellipse cx="160" cy="154" rx="36" ry="6" fill="#6B4F07" />
        <path
          d="M 134 154 C 134 150, 144 146, 160 146 C 176 146, 186 150, 186 154 L 182 150 L 138 150 Z"
          fill="url(#goldBeamGrad)"
        />
        <rect x="146" y="140" width="28" height="7" rx="2" fill="url(#goldPillarGrad)" />

        {/* Vertical Shaft */}
        <rect x="156" y="44" width="8" height="98" rx="1.5" fill="url(#goldPillarGrad)" stroke="#7A5805" strokeWidth="0.5" />
        
        {/* Decorative central rings */}
        <ellipse cx="160" cy="88" rx="7" ry="2.5" fill="url(#goldBeamGrad)" />
        <ellipse cx="160" cy="120" rx="8" ry="3" fill="url(#goldBeamGrad)" />

        {/* Top Finial & Fulcrum Sphere */}
        <circle cx="160" cy="42" r="8" fill="url(#goldBeamGrad)" stroke="#AA8012" strokeWidth="0.8" />
        <circle cx="160" cy="33" r="4" fill="url(#goldBeamGrad)" />
        <polygon points="160,25 163,31 157,31" fill="#FFF2D6" />

        {/* Main Curved Balance Beam */}
        <path
          d="M 80 44 Q 160 36 240 44 Q 160 40 80 44 Z"
          fill="url(#goldBeamGrad)"
          stroke="#7A5805"
          strokeWidth="0.8"
        />

        {/* Beam tips & hooks */}
        <circle cx="80" cy="44" r="4.5" fill="url(#goldBeamGrad)" stroke="#AA8012" strokeWidth="0.6" />
        <circle cx="240" cy="44" r="4.5" fill="url(#goldBeamGrad)" stroke="#AA8012" strokeWidth="0.6" />

        {/* LEFT SCALE */}
        {/* Hanging Chains */}
        <line x1="80" y1="48" x2="62" y2="86" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="80" y1="48" x2="80" y2="86" stroke="#FFEAA7" strokeWidth="1.2" strokeDasharray="2,2" />
        <line x1="80" y1="48" x2="98" y2="86" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />

        {/* Left Pan */}
        <ellipse cx="80" cy="87" rx="22" ry="4" fill="url(#goldPanGrad)" stroke="#7A5805" strokeWidth="0.6" />
        <path
          d="M 58 87 Q 80 102 102 87 Z"
          fill="url(#goldPanGrad)"
          stroke="#9A7209"
          strokeWidth="0.8"
        />
        <ellipse cx="80" cy="88" rx="18" ry="2" fill="#FFEAA7" opacity="0.6" />

        {/* RIGHT SCALE */}
        {/* Hanging Chains */}
        <line x1="240" y1="48" x2="222" y2="86" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="240" y1="48" x2="240" y2="86" stroke="#FFEAA7" strokeWidth="1.2" strokeDasharray="2,2" />
        <line x1="240" y1="48" x2="258" y2="86" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2,2" />

        {/* Right Pan */}
        <ellipse cx="240" cy="87" rx="22" ry="4" fill="url(#goldPanGrad)" stroke="#7A5805" strokeWidth="0.6" />
        <path
          d="M 218 87 Q 240 102 262 87 Z"
          fill="url(#goldPanGrad)"
          stroke="#9A7209"
          strokeWidth="0.8"
        />
        <ellipse cx="240" cy="88" rx="18" ry="2" fill="#FFEAA7" opacity="0.6" />
      </g>
    </svg>
  );
}
