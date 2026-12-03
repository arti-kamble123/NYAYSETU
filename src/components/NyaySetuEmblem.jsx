import React from 'react';

/**
 * Premium Vector Emblem representing NyaySetu:
 * Balance Scale of Justice, Ashoka-inspired Pillar, Law Shield and Gold Trim.
 * Exact mathematical recreation of lib/core/widgets/nyaysetu_emblem.dart
 */
export default function NyaySetuEmblem({
  size = 80,
  primaryColor = '#0A192F',
  accentColor = '#D4AF37',
  showHalo = true,
  className = '',
}) {
  const center = 50;
  const radius = 50;
  const beamY = center - radius * 0.32; // 34

  // Generate 12 chakra spokes around fulcrum
  const chakraSpokes = [];
  for (let i = 0; i < 12; i++) {
    const angle = (i * 30 * Math.PI) / 180;
    const x1 = center + radius * 0.18 * Math.cos(angle);
    const y1 = beamY + radius * 0.18 * Math.sin(angle);
    const x2 = center + radius * 0.36 * Math.cos(angle);
    const y2 = beamY + radius * 0.36 * Math.sin(angle);
    chakraSpokes.push(
      <line
        key={`spoke-${i}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={accentColor}
        strokeWidth="0.8"
        strokeOpacity="0.3"
      />
    );
  }

  const leftFulcrumX = center - radius * 0.54; // 23
  const leftPanCenterX = leftFulcrumX; // 23
  const panY = beamY + radius * 0.38; // 53

  const rightFulcrumX = center + radius * 0.54; // 77
  const rightPanCenterX = rightFulcrumX; // 77

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        filter: showHalo
          ? `drop-shadow(0 0 ${size * 0.22}px rgba(212, 175, 55, 0.35))`
          : 'none',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        style={{ overflow: 'visible' }}
      >
        {/* Outer Circular Ring with Roman/Indian Classical Trim */}
        <circle
          cx={center}
          cy={center}
          r={radius * 0.94}
          fill="none"
          stroke={accentColor}
          strokeWidth="3.5"
        />

        {/* Inner Circle Fill */}
        <circle
          cx={center}
          cy={center}
          r={radius * 0.9}
          fill={primaryColor}
        />

        {/* Inner fine border */}
        <circle
          cx={center}
          cy={center}
          r={radius * 0.86}
          fill="none"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.5"
        />

        {/* Subtle Law Chakra spokes behind the beam */}
        {chakraSpokes}

        {/* Pillar Base Step 1 */}
        <rect
          x={center - radius * 0.38}
          y={center + radius * 0.58}
          width={radius * 0.76}
          height={radius * 0.16}
          rx={radius * 0.04}
          fill={accentColor}
        />

        {/* Pillar Base Step 2 */}
        <rect
          x={center - radius * 0.28}
          y={center + radius * 0.49}
          width={radius * 0.56}
          height={radius * 0.1}
          rx={radius * 0.03}
          fill={accentColor}
        />

        {/* Vertical Shaft (Stambh) */}
        <rect
          x={center - radius * 0.065}
          y={center - radius * 0.175}
          width={radius * 0.13}
          height={radius * 1.1}
          rx={radius * 0.04}
          fill={accentColor}
        />

        {/* Apex Crown / Triangle Capital */}
        <polygon
          points={`${center},${center - radius * 0.68} ${
            center - radius * 0.16
          },${center - radius * 0.48} ${center + radius * 0.16},${
            center - radius * 0.48
          }`}
          fill={accentColor}
        />

        {/* Justice Scale Crossbeam */}
        <line
          x1={center - radius * 0.62}
          y1={beamY}
          x2={center + radius * 0.62}
          y2={beamY}
          stroke={accentColor}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Balance Fulcrum Ring / Center Circle */}
        <circle cx={center} cy={beamY} r="4.5" fill={accentColor} />

        {/* Left Scale Strings */}
        <line
          x1={leftFulcrumX}
          y1={beamY}
          x2={leftPanCenterX - radius * 0.24}
          y2={panY}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
        <line
          x1={leftFulcrumX}
          y1={beamY}
          x2={leftPanCenterX + radius * 0.24}
          y2={panY}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />

        {/* Left Scale Pan */}
        <path
          d={`M ${leftPanCenterX - radius * 0.28} ${panY} Q ${leftPanCenterX} ${
            panY + radius * 0.22
          } ${leftPanCenterX + radius * 0.28} ${panY} Z`}
          fill={accentColor}
        />

        {/* Right Scale Strings */}
        <line
          x1={rightFulcrumX}
          y1={beamY}
          x2={rightPanCenterX - radius * 0.24}
          y2={panY}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
        <line
          x1={rightFulcrumX}
          y1={beamY}
          x2={rightPanCenterX + radius * 0.24}
          y2={panY}
          stroke={accentColor}
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />

        {/* Right Scale Pan */}
        <path
          d={`M ${rightPanCenterX - radius * 0.28} ${panY} Q ${rightPanCenterX} ${
            panY + radius * 0.22
          } ${rightPanCenterX + radius * 0.28} ${panY} Z`}
          fill={accentColor}
        />
      </svg>
    </div>
  );
}
