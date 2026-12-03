import React from 'react';

/**
 * Premium Luxury Card with subtle gold border, smooth hover transitions, and shadow
 * Recreates lib/core/widgets/luxury_cards.dart
 */
export default function LuxuryCard({
  children,
  className = '',
  hasGoldBorder = true,
  onClick,
  active = false,
  style = {},
}) {
  const isClickable = !!onClick;

  return (
    <div
      onClick={onClick}
      className={`luxury-card ${isClickable ? 'clickable' : ''} ${
        active ? 'active' : ''
      } ${className}`}
      style={{
        border: active
          ? '2px solid var(--champagne-gold)'
          : hasGoldBorder
          ? '1px solid var(--border-gold)'
          : '1px solid var(--border-light)',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
