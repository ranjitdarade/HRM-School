import React from 'react';
import {
  BriefcaseBusiness,
  CheckCircle2,
  HeartHandshake,
  Play,
} from 'lucide-react';
import { COURSE_OVERVIEW_SECTION_ID } from '../../config/courseConfig';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { HeroVisual } from './HeroVisual';
import './Hero.css';

const DEFAULT_BADGES = [
  'NGO-Led Skill Development',
  '100% Free Course',
  'Career-Oriented Learning',
];

const BADGE_ICONS = [HeartHandshake, CheckCircle2, BriefcaseBusiness];

/**
 * Hero section featuring ambient pastel gradients, program indicators,
 * Quest Center HRM headline, primary/secondary CTAs, and the right-side visual.
 */
export function Hero({ content, settings }) {
  const badges =
    Array.isArray(content?.badges) && content.badges.length > 0
      ? content.badges
      : DEFAULT_BADGES;

  const highlightedHeading =
    content?.highlightedHeading || 'Build Your Career in HR';
  const mainHeading =
    content?.mainHeading || 'Learn Human Resource Management for FREE.';
  const description =
    content?.description ||
    'Want to start a career in Human Resources? Quest Center offers a completely FREE HRM course designed to help students and graduates develop practical HR knowledge, recruitment skills, talent acquisition expertise, and workplace confidence. Learn valuable professional skills and take your first step toward an HR career.';

  const primaryCtaText =
    content?.primaryCtaText ||
    settings?.defaultCtaText ||
    'Apply for Free Course';
  const primaryCtaUrl = resolveActionUrl(content?.primaryCtaUrl, settings);
  const secondaryCtaText = content?.secondaryCtaText || 'Explore the Course';
  const secondaryCtaUrl = content?.secondaryCtaUrl || `#${COURSE_OVERVIEW_SECTION_ID}`;

  const heroImageUrl = sanitizeMediaUrl(content?.heroImageUrl);
  const supportingImageUrl = sanitizeMediaUrl(content?.supportingImageUrl);

  const customSectionStyle = {};
  if (content?.backgroundGradient) {
    customSectionStyle.background = content.backgroundGradient;
  } else if (content?.backgroundColor) {
    customSectionStyle.background = content.backgroundColor;
  }

  const handleExploreCourse = () => {
    if (secondaryCtaUrl && !secondaryCtaUrl.startsWith('#')) {
      window.location.assign(resolveActionUrl(secondaryCtaUrl, settings));
      return;
    }

    const targetId = secondaryCtaUrl.replace(/^#/, '') || COURSE_OVERVIEW_SECTION_ID;
    const overviewSection = document.getElementById(targetId);
    if (overviewSection) {
      overviewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const heroElement = document.getElementById('hero-section');
    if (heroElement) {
      window.scrollTo({
        top: heroElement.offsetHeight,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section
      id="hero-section"
      className="hero-section"
      style={customSectionStyle}
    >
      {/* Ambient Pastel Gradient Glows */}
      <div className="hero-bg-layer" aria-hidden="true">
        <div className="hero-glow hero-glow--lavender" />
        <div className="hero-glow hero-glow--blue" />
        <div className="hero-glow hero-glow--pink" />
      </div>

      <div className="hero-container">
        {/* Left Column: Content & CTAs */}
        <div className="hero-content">
          <div className="trust-indicators" aria-label="Program highlights">
            {badges.map((label, idx) => {
              const Icon = BADGE_ICONS[idx % BADGE_ICONS.length];
              return (
                <span key={`${label}-${idx}`} className="trust-badge">
                  <Icon
                    className="trust-badge__icon"
                    size={14}
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </span>
              );
            })}
          </div>

          <h1 className="hero-headline">
            <span className="hero-headline__accent">{highlightedHeading}</span>
            <span className="hero-headline__main">{mainHeading}</span>
          </h1>

          <p className="hero-description">{description}</p>

          <div className="hero-actions">
            <ApplyButton
              size="hero"
              label={primaryCtaText}
              href={primaryCtaUrl}
            />

            <button
              type="button"
              className="btn-secondary"
              onClick={handleExploreCourse}
            >
              <Play
                className="btn-secondary__icon"
                size={15}
                strokeWidth={2.1}
                aria-hidden="true"
              />
              <span>{secondaryCtaText}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Layered HRM Dashboard Visual */}
        <div className="hero-media">
          <HeroVisual
            heroImageUrl={heroImageUrl}
            supportingImageUrl={supportingImageUrl}
          />
        </div>
      </div>
    </section>
  );
}
