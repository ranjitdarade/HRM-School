import React, { useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  UserRound,
  Users,
} from 'lucide-react';
import { TRAINER_PROFILES } from '../../config/courseConfig';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { SectionIconBadge } from '../common/SectionIconBadge';
import './TrainersSection.css';

/**
 * Section 6: HR Experts / Trainers.
 * Horizontal carousel of rounded portrait cards with lavender gradient frames.
 * Renders published trainers from CMS or courseConfig fallback.
 */
export function TrainersSection({ content, trainers }) {
  const trackRef = useRef(null);

  const heading =
    content?.heading || 'Learn from people who understand Human Resources';
  const description =
    content?.description ||
    'Explore HR concepts and workplace practices through guidance from educators and professionals.';

  const list = Array.isArray(trainers) ? trainers : TRAINER_PROFILES;

  const handleScroll = (direction) => {
    if (!trackRef.current) return;
    const scrollAmount = 320;
    trackRef.current.scrollBy({
      left: direction === 'next' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="hr-trainers"
      className="trainers-section"
      aria-labelledby="trainers-heading"
    >
      <div className="section-container">
        <div className="trainers-header-row">
          <div className="trainers-header">
            <SectionIconBadge icon={Users} size="md" />

            <h2 id="trainers-heading" className="trainers-heading">
              {heading}
            </h2>

            <p className="trainers-subheading">{description}</p>
          </div>

          <div className="trainers-controls" aria-label="Carousel navigation">
            <button
              type="button"
              className="carousel-nav-btn"
              onClick={() => handleScroll('prev')}
              aria-label="Scroll trainers left"
            >
              <ChevronLeft size={18} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              className="carousel-nav-btn"
              onClick={() => handleScroll('next')}
              aria-label="Scroll trainers right"
            >
              <ChevronRight size={18} strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {list.length === 0 ? (
          <div
            style={{
              marginTop: '32px',
              padding: '32px',
              borderRadius: '20px',
              background: '#f8f7fc',
              border: '1px dashed rgba(124, 92, 255, 0.25)',
              textAlign: 'center',
              color: 'var(--color-text-muted)',
              fontSize: '14.5px',
            }}
          >
            Trainer profiles are being updated by Quest Center.
          </div>
        ) : (
          <div
            ref={trackRef}
            className="trainers-carousel"
            role="region"
            aria-label="HR Educators and Facilitators"
          >
            {list.map((trainer) => {
              const photo = sanitizeMediaUrl(
                trainer.photoUrl || trainer.imageUrl
              );
              const bio = trainer.biography || trainer.description;
              const linkedin =
                trainer.linkedinUrl &&
                resolveActionUrl(trainer.linkedinUrl);

              return (
                <article key={trainer.id} className="trainer-card">
                  <div className="trainer-card__portrait">
                    {photo ? (
                      <img
                        src={photo}
                        alt={`${trainer.name} — ${trainer.designation}`}
                        className="trainer-card__img"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="trainer-card__placeholder"
                        aria-hidden="true"
                      >
                        <span className="trainer-card__avatar-ring">
                          <UserRound size={42} strokeWidth={1.6} />
                        </span>
                        <span className="trainer-card__placeholder-tag">
                          Portrait Placeholder
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="trainer-card__info">
                    <h3 className="trainer-card__name">{trainer.name}</h3>
                    <p className="trainer-card__designation">
                      {trainer.designation}
                    </p>
                    {trainer.experience && (
                      <p
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: 'var(--color-text-subtle)',
                        }}
                      >
                        {trainer.experience}
                      </p>
                    )}
                    {bio && <p className="trainer-card__desc">{bio}</p>}

                    {Array.isArray(trainer.expertise) &&
                      trainer.expertise.length > 0 && (
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '6px',
                            marginTop: '6px',
                          }}
                        >
                          {trainer.expertise.map((skill) => (
                            <span
                              key={skill}
                              style={{
                                fontSize: '11px',
                                fontWeight: 600,
                                color: '#5d21f5',
                                background: '#f4f0ff',
                                padding: '3px 9px',
                                borderRadius: '9999px',
                              }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                    {linkedin && linkedin !== '#' && (
                      <a
                        href={linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          marginTop: '6px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color: '#6222f2',
                        }}
                      >
                        <span>LinkedIn Profile</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
