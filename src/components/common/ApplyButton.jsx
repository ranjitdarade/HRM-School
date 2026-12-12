import React from 'react';
import { ArrowRight } from 'lucide-react';
import { APPLICATION_FORM_URL } from '../../config/courseConfig';
import { useApplicationModal } from '../../context/ApplicationModalContext';
import './ApplyButton.css';

/**
 * Reusable primary CTA pill button with a circular arrow icon.
 * Opens the application popup form when used on the landing page.
 */
export function ApplyButton({
  label = 'Apply for Free Course',
  href = APPLICATION_FORM_URL,
  size = 'hero',
  className = '',
}) {
  const modalCtx = useApplicationModal();

  const shouldOpenPopup =
    Boolean(modalCtx) &&
    (!href ||
      href === APPLICATION_FORM_URL ||
      href === 'APPLICATION_FORM_URL' ||
      href === '#' ||
      href === '#apply');

  const handleClick = (e) => {
    if (shouldOpenPopup) {
      e.preventDefault();
      modalCtx.openModal(label);
    }
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      className={`apply-btn apply-btn--${size} ${className}`.trim()}
    >
      <span className="apply-btn__label">{label}</span>
      <span className="apply-btn__icon-circle" aria-hidden="true">
        <ArrowRight className="apply-btn__arrow" strokeWidth={2.2} />
      </span>
    </a>
  );
}
