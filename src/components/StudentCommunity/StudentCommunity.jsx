import React from 'react';
import {
  BookOpen,
  Lightbulb,
  MessageCircle,
  Users,
  UsersRound,
} from 'lucide-react';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { SectionIconBadge } from '../common/SectionIconBadge';
import { MediaAsset } from '../common/MediaAsset';
import './StudentCommunity.css';

const DEFAULT_SCENES = [
  {
    id: 'peer-discussions',
    title: 'Peer Case Discussions',
    caption: 'Collaborative HR scenarios',
    imageUrl: '',
    tone: 'lavender',
  },
  {
    id: 'group-workshops',
    title: 'Interactive Learning',
    caption: 'Explore concepts together',
    imageUrl: '',
    tone: 'blue',
  },
  {
    id: 'shared-insights',
    title: 'Shared Perspectives',
    caption: 'Exchange ideas with peers',
    imageUrl: '',
    tone: 'pink',
  },
  {
    id: 'career-prep',
    title: 'Career Readiness Space',
    caption: 'Grow alongside fellow students',
    imageUrl: '',
    tone: 'indigo',
  },
];

const SCENE_ICONS = [MessageCircle, Users, Lightbulb, BookOpen];

/**
 * Section 7: Student Community.
 * Pairs a collaborative visual collage (or uploaded community photos) on the left
 * with community messaging and an Apply for Free CTA on the right.
 */
export function StudentCommunity({ content, items, settings }) {
  const heading =
    content?.heading || 'Learn alongside a community of aspiring professionals';
  const description =
    content?.description ||
    'Learning becomes more engaging when you can exchange ideas, explore concepts together, and connect with other students preparing for their careers.';
  const supportingContent =
    content?.supportingContent ||
    'Explore a learning environment where students can build knowledge, share perspectives, and take steps toward professional growth.';
  const ctaText = content?.ctaText || 'Apply for Free';
  const ctaUrl = resolveActionUrl(content?.ctaUrl, settings);

  const tiles =
    Array.isArray(items) && items.length > 0 ? items : DEFAULT_SCENES;

  return (
    <section
      id="student-community"
      className="community-section"
      aria-labelledby="community-heading"
    >
      <div className="section-container">
        <div className="community-grid">
          {/* Left Column: Community Collage */}
          <div className="community-collage-wrap">
            <div className="community-collage-glow" aria-hidden="true" />

            <div className="community-collage">
              {tiles.map((scene, idx) => {
                const Icon = SCENE_ICONS[idx % SCENE_ICONS.length];
                const imgUrl = sanitizeMediaUrl(scene.imageUrl);
                const tone = scene.tone || 'lavender';

                if (imgUrl) {
                  return (
                    <figure
                      key={scene.id || idx}
                      className={`community-tile community-tile--${tone}`}
                      style={{ padding: '10px', overflow: 'hidden' }}
                    >
                      <MediaAsset
                        src={imgUrl}
                        alt={scene.caption || scene.title || 'Student community'}
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover',
                          borderRadius: '14px',
                          display: 'block',
                        }}
                      />
                      {(scene.title || scene.caption) && (
                        <figcaption style={{ padding: '6px 6px 4px' }}>
                          {scene.title && (
                            <p className="community-tile__title">
                              {scene.title}
                            </p>
                          )}
                          {scene.caption && (
                            <p className="community-tile__sub">
                              {scene.caption}
                            </p>
                          )}
                        </figcaption>
                      )}
                    </figure>
                  );
                }

                return (
                  <div
                    key={scene.id || idx}
                    className={`community-tile community-tile--${tone}`}
                  >
                    <div className="community-tile__visual" aria-hidden="true">
                      <span className="community-tile__icon">
                        <Icon size={22} strokeWidth={2} />
                      </span>
                      <div className="community-tile__avatars">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                    <p className="community-tile__title">{scene.title}</p>
                    <p className="community-tile__sub">
                      {scene.caption || scene.subtitle}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Text Panel & CTA */}
          <div className="community-content">
            <SectionIconBadge icon={UsersRound} size="md" />

            <h2 id="community-heading" className="community-heading">
              {heading}
            </h2>

            <p className="community-description">{description}</p>

            {supportingContent && (
              <p className="community-supporting">{supportingContent}</p>
            )}

            <div className="community-cta">
              <ApplyButton size="hero" label={ctaText} href={ctaUrl} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
