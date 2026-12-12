import React from 'react';
import { MessageSquareQuote, UserRound } from 'lucide-react';
import {
  TESTIMONIAL_PLACEHOLDERS,
  VERIFIED_PROGRAM_STATS,
} from '../../config/courseConfig';
import { sanitizeMediaUrl } from '../../utils/safeUrl';
import { SectionIconBadge } from '../common/SectionIconBadge';
import './StudentExperiences.css';

/**
 * Section 8: Student Experiences / Testimonials.
 * Displays admin-approved authentic testimonials when published;
 * otherwise shows clearly labeled editable placeholder slots without fake ratings.
 */
export function StudentExperiences({ content, testimonials }) {
  const heading =
    content?.heading || 'Student experiences that inspire the next step';
  const description =
    content?.description ||
    "Discover how learners experience Quest's programs and develop their skills for career growth.";

  const hasApprovedTestimonials =
    Array.isArray(testimonials) && testimonials.length > 0;

  const displayList = hasApprovedTestimonials
    ? testimonials
    : TESTIMONIAL_PLACEHOLDERS;

  return (
    <section
      id="student-experiences"
      className="experiences-section"
      aria-labelledby="experiences-heading"
    >
      <div className="section-container">
        <div className="experiences-header">
          <SectionIconBadge icon={MessageSquareQuote} size="md" />

          <h2 id="experiences-heading" className="experiences-heading">
            {heading}
          </h2>

          <p className="experiences-description">{description}</p>
        </div>

        {/* Rendered only when verified statistics are explicitly provided */}
        {VERIFIED_PROGRAM_STATS.length > 0 && (
          <div className="experiences-stats-strip">
            {VERIFIED_PROGRAM_STATS.map((stat) => (
              <div key={stat.label} className="stat-pill">
                <strong className="stat-pill__value">{stat.value}</strong>
                <span className="stat-pill__label">{stat.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="experiences-panel">
          <div className="experiences-panel__glow" aria-hidden="true" />

          <div className="experiences-grid">
            {displayList.map((item, idx) => {
              const photo = sanitizeMediaUrl(item.photoUrl || item.avatarUrl);
              const name = item.studentName;
              const program = item.program || item.programInfo;
              const badgeText = hasApprovedTestimonials
                ? item.careerInfo || 'Verified Learner'
                : item.slotLabel || 'Learner Experience Slot';

              return (
                <article
                  key={item.id || idx}
                  className={`experience-card ${
                    idx % 2 === 1 ? 'experience-card--offset' : ''
                  }`}
                >
                  {badgeText && (
                    <div className="experience-card__top">
                      <span className="experience-card__slot">{badgeText}</span>
                    </div>
                  )}

                  <blockquote className="experience-card__quote">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>

                  <div className="experience-card__author">
                    {photo ? (
                      <img
                        src={photo}
                        alt={name}
                        className="experience-card__avatar-img"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        className="experience-card__avatar-placeholder"
                        aria-hidden="true"
                      >
                        <UserRound size={17} strokeWidth={2} />
                      </span>
                    )}

                    <div className="experience-card__author-meta">
                      <p className="experience-card__name">{name}</p>
                      {program && (
                        <p className="experience-card__program">{program}</p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
