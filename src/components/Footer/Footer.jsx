import React from 'react';
import {
  COURSE_OVERVIEW_SECTION_ID,
  FOOTER_CONFIG,
} from '../../config/courseConfig';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import './Footer.css';

/**
 * Section 11: Minimal Footer using Quest Center branding and CMS settings.
 */
export function Footer({ settings }) {
  const currentYear = new Date().getFullYear();
  const logoText = settings?.logoText || 'QUEST CENTER';
  const logoImageUrl = sanitizeMediaUrl(settings?.logoImageUrl);
  const footerDescription =
    settings?.footerDescription ?? FOOTER_CONFIG.organizationDescription;
  const contactEmail = settings?.contactEmail || FOOTER_CONFIG.contactEmail;
  const contactPhone = settings?.contactPhone || '';
  const contactLocation =
    settings?.contactLocation || FOOTER_CONFIG.contactLocation;
  const socialLinks = Array.isArray(settings?.socialLinks)
    ? settings.socialLinks
    : FOOTER_CONFIG.socialLinks;
  const applyUrl = resolveActionUrl(settings?.applicationFormUrl, settings);
  const copyrightText =
    settings?.copyrightText || 'Quest Center. All rights reserved.';
  const footerNote =
    settings?.footerNote ||
    'Free Human Resource Management (HRM) Course — Course Fee: ₹0';

  const hasContactDetails =
    Boolean(contactEmail) || Boolean(contactPhone) || Boolean(contactLocation);
  const hasSocialLinks = Array.isArray(socialLinks) && socialLinks.length > 0;

  return (
    <footer className="site-footer">
      <div className="section-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#top" className="footer-logo">
              {logoImageUrl ? (
                <img
                  src={logoImageUrl}
                  alt={logoText}
                  style={{ height: '30px', width: 'auto', display: 'block' }}
                />
              ) : (
                logoText
              )}
            </a>
            <p className="footer-description">{footerDescription}</p>
          </div>

          <nav className="footer-links-group" aria-label="Footer Navigation">
            <div className="footer-column">
              <p className="footer-column__title">HRM Program</p>
              <ul className="footer-list">
                <li>
                  <a href={`#${COURSE_OVERVIEW_SECTION_ID}`}>Course Overview</a>
                </li>
                <li>
                  <a href="#course-journey">Learning Journey</a>
                </li>
                <li>
                  <a href="#typical-week">Weekly Themes</a>
                </li>
                <li>
                  <a href="#faq">FAQ</a>
                </li>
              </ul>
            </div>

            <div className="footer-column">
              <p className="footer-column__title">Admissions</p>
              <ul className="footer-list">
                <li>
                  <a href={applyUrl}>Apply for Free</a>
                </li>
                <li>
                  <a href="#course-benefits">Free Student Access</a>
                </li>
              </ul>
            </div>

            {(hasContactDetails || hasSocialLinks) && (
              <div className="footer-column">
                <p className="footer-column__title">Connect</p>
                <ul className="footer-list">
                  {contactEmail && (
                    <li>
                      <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
                    </li>
                  )}
                  {contactPhone && (
                    <li>
                      <a href={`tel:${contactPhone}`}>{contactPhone}</a>
                    </li>
                  )}
                  {contactLocation && (
                    <li className="footer-text-item">{contactLocation}</li>
                  )}
                  {hasSocialLinks &&
                    socialLinks.map((link) => {
                      const safe = resolveActionUrl(link.url, settings);
                      if (!safe || safe === '#') return null;
                      return (
                        <li key={link.label}>
                          <a
                            href={safe}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {link.label}
                          </a>
                        </li>
                      );
                    })}
                </ul>
              </div>
            )}
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {currentYear} {copyrightText}
          </p>
          <p className="footer-note">{footerNote}</p>
        </div>
      </div>
    </footer>
  );
}
