import React from 'react';
import {
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  MessageSquareText,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { SectionIconBadge } from '../common/SectionIconBadge';
import { MediaAsset } from '../common/MediaAsset';
import './CourseBenefits.css';

const DEFAULT_FOCUS_AREAS = [
  'Talent Acquisition',
  'Candidate Screening',
  'Interviewing',
  'Onboarding',
  'Employee Relations',
  'HR Operations',
];

const FOCUS_ICONS = [
  Users,
  FileText,
  MessageSquareText,
  UserCheck,
  BriefcaseBusiness,
  Layers,
];

const DEFAULT_CARDS = [
  {
    id: 'benefit-1',
    eyebrow: 'Core HR Capabilities',
    heading: 'Learn the skills behind modern HR',
    description:
      'Explore recruitment, candidate screening, interviewing, onboarding, employee communication, and the fundamentals of managing people in an organization.',
    imageUrl: '',
    visualType: 'collage',
    bullets: [
      'Recruitment & candidate evaluation workflows',
      'Structured interviewing & onboarding basics',
      'Workplace communication & people support',
    ],
  },
  {
    id: 'benefit-2',
    eyebrow: 'Accessible Education',
    heading: 'A valuable learning opportunity, offered for free',
    description:
      'Quest Center is offering this HRM learning opportunity to eligible students at no course fee. Build your understanding of Human Resources and explore a career path without the burden of course tuition.',
    imageUrl: '',
    visualType: 'free_access',
    highlightBadge: '₹0 Course Tuition for Eligible Students',
  },
  {
    id: 'benefit-3',
    eyebrow: 'Career Orientation',
    heading: 'Learn with a career-focused approach',
    description:
      'Understand how HR concepts connect to workplace responsibilities and explore the skills that matter when beginning a career in Human Resources.',
    imageUrl: '',
    visualType: 'roadmap',
  },
];

function renderBenefitVisual(card) {
  const imgUrl = sanitizeMediaUrl(card.imageUrl);
  if (imgUrl) {
    return (
      <MediaAsset
        src={imgUrl}
        alt={card.heading}
        style={{
          width: '100%',
          maxHeight: '280px',
          objectFit: 'cover',
          borderRadius: '18px',
          display: 'block',
          boxShadow: '0 14px 32px -12px rgba(74, 54, 145, 0.16)',
        }}
      />
    );
  }

  if (card.visualType === 'free_access') {
    return (
      <div className="free-access-visual">
        <div className="free-access-visual__card">
          <div className="free-access-visual__top">
            <span className="free-access-visual__badge">
              <GraduationCap size={18} />
            </span>
            <span className="free-access-visual__fee-chip">Course Fee: ₹0</span>
          </div>

          <p className="free-access-visual__heading">Student Access Pass</p>
          <p className="free-access-visual__sub">
            Offered to eligible students with no tuition fee
          </p>

          <div className="free-access-visual__rows">
            <div className="free-access-row">
              <BookOpenCheck size={15} />
              <span>Guided HRM Learning Modules</span>
            </div>
            <div className="free-access-row">
              <Users size={15} />
              <span>Peer &amp; Educator Learning Environment</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (card.visualType === 'roadmap') {
    return (
      <div className="career-roadmap-visual">
        <div className="roadmap-step">
          <span className="roadmap-step__num">01</span>
          <div className="roadmap-step__info">
            <p>HR Fundamentals</p>
            <span>People &amp; organizational roles</span>
          </div>
        </div>
        <div className="roadmap-step">
          <span className="roadmap-step__num">02</span>
          <div className="roadmap-step__info">
            <p>Recruitment &amp; Interviews</p>
            <span>Practical hiring awareness</span>
          </div>
        </div>
        <div className="roadmap-step roadmap-step--accent">
          <span className="roadmap-step__num">
            <Compass size={14} />
          </span>
          <div className="roadmap-step__info">
            <p>Career Pathway Clarity</p>
            <span>Confidence for HR entry roles</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hr-collage">
      <div className="hr-collage__main">
        <div className="hr-collage__panel-head">
          <span className="hr-collage__dot-group">
            <i />
            <i />
            <i />
          </span>
          <span className="hr-collage__panel-tag">Recruitment Pipeline</span>
        </div>

        <div className="hr-collage__stages">
          <div className="hr-stage-pill">
            <Users size={14} />
            <span>Sourcing</span>
            <em>Role Fit</em>
          </div>
          <div className="hr-stage-pill">
            <ClipboardCheck size={14} />
            <span>Screening</span>
            <em>Skills Check</em>
          </div>
          <div className="hr-stage-pill">
            <MessageSquareText size={14} />
            <span>Interviews</span>
            <em>Structured</em>
          </div>
        </div>
      </div>

      <div className="hr-collage__float hr-collage__float--left">
        <span className="hr-collage__mini-icon">
          <UserCheck size={15} />
        </span>
        <div>
          <p className="hr-collage__mini-title">Candidate Profile</p>
          <p className="hr-collage__mini-sub">Competency &amp; Role Alignment</p>
        </div>
      </div>

      <div className="hr-collage__float hr-collage__float--right">
        <span className="hr-collage__mini-icon hr-collage__mini-icon--blue">
          <Layers size={15} />
        </span>
        <div>
          <p className="hr-collage__mini-title">Employee Lifecycle</p>
          <p className="hr-collage__mini-sub">Onboarding &amp; HR Operations</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Section 5: Course Benefits and Learning Support.
 */
export function CourseBenefits({ content, settings }) {
  const heading =
    content?.heading ||
    'Build practical HR knowledge. Explore your career opportunities.';
  const description =
    content?.description ||
    "Go beyond classroom concepts and explore how Human Resources works in real organizations. Quest Center's HRM course is designed to help students develop career-relevant knowledge and understand essential HR functions.";
  const focusAreas =
    Array.isArray(content?.focusAreas) && content.focusAreas.length > 0
      ? content.focusAreas
      : DEFAULT_FOCUS_AREAS;
  const cards =
    Array.isArray(content?.cards) && content.cards.length > 0
      ? content.cards
      : DEFAULT_CARDS;
  const ctaText = content?.ctaText || 'Apply for Free';
  const ctaUrl = resolveActionUrl(content?.ctaUrl, settings);

  return (
    <section
      id="course-benefits"
      className="benefits-section"
      aria-labelledby="benefits-heading"
    >
      <div className="section-container">
        <div className="benefits-shell">
          <div
            className="benefits-shell__glow benefits-shell__glow--top"
            aria-hidden="true"
          />
          <div
            className="benefits-shell__glow benefits-shell__glow--bottom"
            aria-hidden="true"
          />

          <div className="benefits-header">
            <SectionIconBadge icon={Sparkles} size="md" />

            <h2 id="benefits-heading" className="benefits-heading">
              {heading}
            </h2>

            <p className="benefits-description">{description}</p>

            <div className="benefits-focus-strip" aria-label="Core HR focus areas">
              {focusAreas.map((label, idx) => {
                const Icon = FOCUS_ICONS[idx % FOCUS_ICONS.length];
                return (
                  <span key={`${label}-${idx}`} className="focus-chip">
                    <Icon size={14} strokeWidth={2.1} aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="benefits-cards">
            {cards.map((card, index) => {
              const isReversed = index % 2 === 1;
              return (
                <article
                  key={card.id || index}
                  className={`benefit-card ${
                    isReversed ? 'benefit-card--reversed' : ''
                  }`}
                >
                  {isReversed ? (
                    <>
                      <div className="benefit-card__visual" aria-hidden="true">
                        {renderBenefitVisual(card)}
                      </div>
                      <div className="benefit-card__text">
                        {card.eyebrow && (
                          <span className="benefit-card__eyebrow">
                            {card.eyebrow}
                          </span>
                        )}
                        <h3 className="benefit-card__title">{card.heading}</h3>
                        <p className="benefit-card__body">{card.description}</p>
                        {Array.isArray(card.bullets) && card.bullets.length > 0 && (
                          <ul className="benefit-card__points">
                            {card.bullets.map((b, bIdx) => (
                              <li key={`${b}-${bIdx}`}>
                                <CheckCircle2 size={16} aria-hidden="true" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {card.highlightBadge && (
                          <div className="benefit-card__highlight-pill">
                            <span>{card.highlightBadge}</span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="benefit-card__text">
                        {card.eyebrow && (
                          <span className="benefit-card__eyebrow">
                            {card.eyebrow}
                          </span>
                        )}
                        <h3 className="benefit-card__title">{card.heading}</h3>
                        <p className="benefit-card__body">{card.description}</p>
                        {Array.isArray(card.bullets) && card.bullets.length > 0 && (
                          <ul className="benefit-card__points">
                            {card.bullets.map((b, bIdx) => (
                              <li key={`${b}-${bIdx}`}>
                                <CheckCircle2 size={16} aria-hidden="true" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {card.highlightBadge && (
                          <div className="benefit-card__highlight-pill">
                            <span>{card.highlightBadge}</span>
                          </div>
                        )}
                      </div>
                      <div className="benefit-card__visual" aria-hidden="true">
                        {renderBenefitVisual(card)}
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>

          <div className="benefits-cta-wrap">
            <ApplyButton size="hero" label={ctaText} href={ctaUrl} />
          </div>
        </div>
      </div>
    </section>
  );
}
