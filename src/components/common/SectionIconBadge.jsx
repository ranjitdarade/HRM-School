import React from 'react';
import './SectionIconBadge.css';

/**
 * Reusable purple rounded-square icon badge used at the start of landing page sections.
 */
export function SectionIconBadge({ icon: Icon, size = 'md', className = '' }) {
  return (
    <span
      className={`section-icon-badge section-icon-badge--${size} ${className}`.trim()}
      aria-hidden="true"
    >
      <Icon size={size === 'sm' ? 17 : 20} strokeWidth={2} />
    </span>
  );
}
