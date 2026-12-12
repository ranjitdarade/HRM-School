import React from 'react';
import { ApplyButton } from '../common/ApplyButton';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import './Navbar.css';

/**
 * Sticky floating pill-shaped navigation bar.
 * Displays the QUEST CENTER brand mark on the left and primary Apply CTA on the right.
 */
export function Navbar({ settings }) {
  const logoText = settings?.logoText || 'QUEST CENTER';
  const logoImageUrl = sanitizeMediaUrl(settings?.logoImageUrl);
  const ctaText = settings?.defaultCtaText || 'Apply for Free Course';
  const ctaUrl = resolveActionUrl(settings?.applicationFormUrl, settings);

  return (
    <header className="navbar-wrapper">
      <nav className="navbar-pill" aria-label="Primary Navigation">
        <a href="#top" className="navbar-logo">
          {logoImageUrl ? (
            <img
              src={logoImageUrl}
              alt={logoText}
              style={{ height: '28px', width: 'auto', display: 'block' }}
            />
          ) : (
            logoText
          )}
        </a>
        <ApplyButton size="header" label={ctaText} href={ctaUrl} />
      </nav>
    </header>
  );
}
