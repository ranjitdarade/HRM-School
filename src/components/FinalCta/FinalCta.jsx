import React from 'react';
import { Sparkles } from 'lucide-react';
import { resolveActionUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { SectionIconBadge } from '../common/SectionIconBadge';
import './FinalCta.css';

/**
 * Section 10: Final CTA / Application Section.
 */
export function FinalCta({ content, settings }) {
  const heading = content?.heading || 'Your HR career journey starts here.';
  const highlightedLine =
    content?.highlightedLine || 'Start learning Human Resources for free.';
  const description =
    content?.description ||
    'Explore HR fundamentals, develop career-relevant knowledge, and take your next step toward understanding the world of Human Resources with Quest Center.';
  const ctaText = content?.ctaText || 'Apply for Free';
  const ctaUrl = resolveActionUrl(content?.ctaUrl, settings);

  return (
    <section
      id="apply-now"
      className="final-cta-section"
      aria-labelledby="final-cta-heading"
    >
      <div className="final-cta__bg" aria-hidden="true">
        <div className="final-cta__glow final-cta__glow--purple" />
        <div className="final-cta__glow final-cta__glow--blue" />
      </div>

      <div className="section-container final-cta__content">
        <div className="final-cta__icon-halo">
          <SectionIconBadge icon={Sparkles} size="md" />
        </div>

        <h2 id="final-cta-heading" className="final-cta__heading">
          <span>{heading}</span>
          <span className="final-cta__highlight">{highlightedLine}</span>
        </h2>

        <p className="final-cta__description">{description}</p>

        <div className="final-cta__action">
          <ApplyButton size="hero" label={ctaText} href={ctaUrl} />
        </div>
      </div>
    </section>
  );
}
