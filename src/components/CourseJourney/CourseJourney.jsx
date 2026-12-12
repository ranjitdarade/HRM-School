import React from 'react';
import { ChevronRight, Rocket } from 'lucide-react';
import { getIconComponent } from '../../utils/iconRegistry';
import { sanitizeMediaUrl } from '../../utils/safeUrl';
import { SectionIconBadge } from '../common/SectionIconBadge';
import { MediaAsset } from '../common/MediaAsset';
import './CourseJourney.css';

const DEFAULT_JOURNEY_STEPS = [
  {
    id: 'understand-hr',
    icon: 'Building2',
    heading: 'Understand Human Resources',
    description:
      'Discover the fundamentals of HR, the employee lifecycle, organizational roles, and how Human Resources supports people and businesses. Build a strong foundation in understanding the workplace.',
    imageUrl: '',
  },
  {
    id: 'practical-skills',
    icon: 'Eye',
    heading: 'Develop Practical HR Skills',
    description:
      'Explore recruitment, candidate screening, interviewing, onboarding, employee communication, and essential HR processes. Understand how HR activities connect to real workplace needs.',
    imageUrl: '',
  },
  {
    id: 'career-path',
    icon: 'Compass',
    heading: 'Explore Your HR Career Path',
    description:
      'Learn about HR responsibilities and career pathways, build awareness of the skills employers value, and take a more informed next step toward a career in Human Resources.',
    imageUrl: '',
  },
];

/**
 * Section 2: HRM Course Journey / Benefits.
 * Three-step progression (or dynamic number of cards from CMS) showing how
 * students build foundational knowledge, practical HR capabilities, and career clarity.
 */
export function CourseJourney({ content }) {
  const headingLine1 =
    content?.headingLine1 || 'Build the skills to understand how HR works.';
  const headingLine2 =
    content?.headingLine2 || 'Start preparing for your HR career journey.';
  const subheading =
    content?.subheading ||
    "Here's what your learning journey could look like inside the Quest Center HRM course.";

  const cards =
    Array.isArray(content?.cards) && content.cards.length > 0
      ? content.cards
      : DEFAULT_JOURNEY_STEPS;

  return (
    <section
      id="course-journey"
      className="journey-section"
      aria-labelledby="journey-heading"
    >
      <div className="section-container">
        <div className="journey-header">
          <SectionIconBadge icon={Rocket} size="md" />

          <h2 id="journey-heading" className="journey-heading">
            <span>{headingLine1}</span>
            <span>{headingLine2}</span>
          </h2>

          <p className="journey-subheading">{subheading}</p>
        </div>

        <div className="journey-grid">
          {cards.map((step, index) => {
            const Icon = getIconComponent(step.icon);
            const imgUrl = sanitizeMediaUrl(step.imageUrl);

            return (
              <React.Fragment key={step.id || index}>
                <article className="journey-card">
                  <div className="journey-card__icon" aria-hidden="true">
                    <Icon size={28} strokeWidth={1.9} />
                  </div>

                  {imgUrl && (
                    <MediaAsset
                      src={imgUrl}
                      alt={step.heading || step.title}
                      style={{
                        width: '100%',
                        height: '140px',
                        objectFit: 'cover',
                        borderRadius: '14px',
                        marginTop: '18px',
                        display: 'block',
                      }}
                    />
                  )}

                  <h3 className="journey-card__title">
                    {step.heading || step.title}
                  </h3>
                  <p className="journey-card__description">{step.description}</p>
                </article>

                {index < cards.length - 1 && (
                  <div className="journey-connector" aria-hidden="true">
                    <ChevronRight size={20} strokeWidth={2.2} />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
