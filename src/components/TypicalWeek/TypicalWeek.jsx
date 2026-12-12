import React from 'react';
import { Radio } from 'lucide-react';
import { TYPICAL_WEEK_SCHEDULE } from '../../config/courseConfig';
import { useApplicationModal } from '../../context/ApplicationModalContext';
import { resolveActionUrl } from '../../utils/safeUrl';
import { SectionIconBadge } from '../common/SectionIconBadge';
import './TypicalWeek.css';

/**
 * Section 3: Typical Week Inside the HRM Course.
 * Displays the weekly schedule rows from CMS or courseConfig fallback.
 */
export function TypicalWeek({ content, schedule, settings }) {
  const modalCtx = useApplicationModal();
  const heading =
    content?.heading ||
    "Here's your typical learning week inside the Quest HRM course";
  const description =
    content?.description ||
    'Explore the fundamentals of Human Resources, recruitment, interviewing, employee management, HR operations, and career-focused learning activities designed to help students understand how HR works in a real organization.';

  const rows =
    Array.isArray(schedule) && schedule.length > 0
      ? schedule
      : TYPICAL_WEEK_SCHEDULE;

  const fallbackCtaText = content?.defaultCtaText || 'Register';

  return (
    <section
      id="typical-week"
      className="week-section"
      aria-labelledby="week-heading"
    >
      <div className="section-container">
        <div className="week-frame">
          <div className="week-frame__header">
            <div className="week-frame__title-row">
              <SectionIconBadge icon={Radio} size="sm" />
              <h2 id="week-heading" className="week-frame__heading">
                {heading}
              </h2>
            </div>

            <p className="week-frame__description">{description}</p>
          </div>

          <div className="week-schedule" role="list">
            {rows.map((session) => {
              const ctaText = session.ctaText || fallbackCtaText;
              const ctaUrl = resolveActionUrl(
                session.ctaUrl || content?.defaultCtaUrl,
                settings
              );
              const shouldOpenPopup =
                Boolean(modalCtx) &&
                (!ctaUrl ||
                  ctaUrl === 'APPLICATION_FORM_URL' ||
                  ctaUrl === '#');

              return (
                <article
                  key={session.id}
                  className="schedule-row"
                  role="listitem"
                >
                  <div
                    className="schedule-row__day"
                    aria-label={session.fullDay || session.day}
                  >
                    {session.day}
                  </div>

                  <div className="schedule-row__divider" aria-hidden="true" />

                  <div className="schedule-row__content">
                    <span className="schedule-row__category">
                      {session.category}:
                    </span>
                    <h3 className="schedule-row__title">{session.title}</h3>
                    {session.description && (
                      <p
                        style={{
                          marginTop: '4px',
                          fontSize: '13px',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        {session.description}
                      </p>
                    )}
                  </div>

                  <div className="schedule-row__action">
                    <a
                      href={ctaUrl}
                      onClick={(e) => {
                        if (shouldOpenPopup) {
                          e.preventDefault();
                          modalCtx.openModal(`${ctaText} (${session.day})`);
                        }
                      }}
                      className="schedule-register-btn"
                      aria-label={`${ctaText} for ${session.fullDay || session.day} session: ${session.title}`}
                    >
                      {ctaText}
                    </a>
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
