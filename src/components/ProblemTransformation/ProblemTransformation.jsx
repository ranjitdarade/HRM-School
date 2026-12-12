import React from 'react';
import {
  BellRing,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  CircleMinus,
  GraduationCap,
  Sparkles,
  Users,
} from 'lucide-react';
import { COURSE_OVERVIEW_SECTION_ID } from '../../config/courseConfig';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { SectionIconBadge } from '../common/SectionIconBadge';
import { MediaAsset } from '../common/MediaAsset';
import './ProblemTransformation.css';

const DEFAULT_BEFORE_ITEMS = [
  'Mostly theoretical knowledge.',
  'Limited practical HR exposure.',
  'Unsure about HR roles and responsibilities.',
  'Unclear how to apply knowledge in a workplace.',
];

const DEFAULT_AFTER_ITEMS = [
  'Understand core HR functions.',
  'Develop practical HR knowledge.',
  'Explore recruitment and employee-management processes.',
  'Gain clarity about HR career pathways.',
];

/**
 * Section 1: HRM Career Problem & Transformation.
 * Presents the gap between academic theory and practical HR readiness with
 * side-by-side Before / After comparison cards.
 */
export function ProblemTransformation({ content, settings }) {
  const headingLine1 =
    content?.headingLine1 || 'Your degree gives you knowledge.';
  const headingLine2 =
    content?.headingLine2 ||
    'Practical HR skills prepare you for the workplace.';
  const description =
    content?.description ||
    "Many students graduate with theoretical knowledge but are unsure how HR works in a real organization. Recruitment, interviewing, onboarding, employee management, and HR operations require practical understanding. Quest Center's free HRM course helps students explore HR concepts and develop career-relevant knowledge.";
  const ctaText = content?.ctaText || 'Apply for Free';
  const ctaUrl = resolveActionUrl(content?.ctaUrl, settings);

  const beforeLabel = content?.beforeLabel || 'Before HRM Training';
  const beforeHeading = content?.beforeHeading || 'Graduate Profile';
  const beforeSubheading =
    content?.beforeSubheading || 'Academic Learning Stage';
  const beforeImageUrl = sanitizeMediaUrl(content?.beforeImageUrl);
  const beforeItems =
    Array.isArray(content?.beforeItems) && content.beforeItems.length > 0
      ? content.beforeItems
      : DEFAULT_BEFORE_ITEMS;

  const afterLabel = content?.afterLabel || 'After Building HRM Skills';
  const afterHeading = content?.afterHeading || 'HR Workplace Readiness';
  const afterSubheading =
    content?.afterSubheading || 'Quest Center Free HRM Course';
  const afterImageUrl = sanitizeMediaUrl(content?.afterImageUrl);
  const afterItems =
    Array.isArray(content?.afterItems) && content.afterItems.length > 0
      ? content.afterItems
      : DEFAULT_AFTER_ITEMS;

  return (
    <section
      id={COURSE_OVERVIEW_SECTION_ID}
      className="problem-section"
      aria-labelledby="problem-heading"
    >
      <div className="section-container">
        <div className="problem-header">
          <SectionIconBadge icon={BellRing} size="md" />

          <h2 id="problem-heading" className="problem-heading">
            <span>{headingLine1}</span>
            <span>{headingLine2}</span>
          </h2>

          <div className="problem-intro-row">
            <p className="problem-description">{description}</p>

            <div className="problem-cta">
              <ApplyButton size="hero" label={ctaText} href={ctaUrl} />
            </div>
          </div>
        </div>

        <div className="comparison-grid">
          {/* Left Card: Before HRM Training */}
          <div className="comparison-column">
            <p className="comparison-label">{beforeLabel}</p>

            <article className="comparison-card comparison-card--before">
              <div className="academic-ui-card">
                <div className="academic-ui-card__topbar">
                  <div className="academic-ui-card__identity">
                    <span className="academic-ui-card__avatar" aria-hidden="true">
                      <GraduationCap size={17} strokeWidth={2.1} />
                    </span>
                    <div>
                      <p className="academic-ui-card__name">{beforeHeading}</p>
                      <p className="academic-ui-card__meta">
                        {beforeSubheading}
                      </p>
                    </div>
                  </div>
                  <span className="academic-ui-card__status">
                    <BookOpen size={12} aria-hidden="true" />
                    Theory Only
                  </span>
                </div>

                {beforeImageUrl && (
                  <MediaAsset
                    src={beforeImageUrl}
                    alt={beforeLabel}
                    style={{
                      width: '100%',
                      maxHeight: '180px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      display: 'block',
                    }}
                  />
                )}

                <ul className="comparison-list comparison-list--before">
                  {beforeItems.map((item, idx) => (
                    <li key={`${item}-${idx}`} className="comparison-list__item">
                      <CircleMinus
                        className="comparison-list__icon comparison-list__icon--muted"
                        size={17}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="academic-ui-card__footer">
                  <span>Classroom Concepts</span>
                  <span className="academic-ui-card__divider" aria-hidden="true" />
                  <span>Seeking Practical Context</span>
                </div>
              </div>
            </article>
          </div>

          {/* Right Card: After Building HRM Skills */}
          <div className="comparison-column">
            <p className="comparison-label comparison-label--after">
              <Sparkles size={14} strokeWidth={2.2} aria-hidden="true" />
              <span>{afterLabel}</span>
            </p>

            <article className="comparison-card comparison-card--after">
              <div className="workplace-ui-header">
                <div className="workplace-ui-header__left">
                  <span className="workplace-ui-header__badge" aria-hidden="true">
                    <Users size={18} strokeWidth={2.1} />
                  </span>
                  <div>
                    <p className="workplace-ui-header__title">
                      {afterHeading}
                    </p>
                    <p className="workplace-ui-header__subtitle">
                      {afterSubheading}
                    </p>
                  </div>
                </div>

                <span className="workplace-ui-header__pill">
                  <BriefcaseBusiness size={12} aria-hidden="true" />
                  Practical HR
                </span>
              </div>

              {afterImageUrl && (
                <MediaAsset
                  src={afterImageUrl}
                  alt={afterLabel}
                  style={{
                    width: '100%',
                    maxHeight: '180px',
                    objectFit: 'cover',
                    borderRadius: '14px',
                    display: 'block',
                  }}
                />
              )}

              <ul className="comparison-list comparison-list--after">
                {afterItems.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="comparison-list__item">
                    <CheckCircle2
                      className="comparison-list__icon comparison-list__icon--purple"
                      size={18}
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="workplace-ui-footer">
                <span className="workplace-ui-tag">Core HR Functions</span>
                <span className="workplace-ui-tag">Recruitment</span>
                <span className="workplace-ui-tag">People Management</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
