import React from 'react';
import { Sparkles } from 'lucide-react';
import { getIconComponent } from '../../utils/iconRegistry';
import { resolveActionUrl, sanitizeMediaUrl } from '../../utils/safeUrl';
import { ApplyButton } from '../common/ApplyButton';
import { MediaAsset } from '../common/MediaAsset';
import { SectionIconBadge } from '../common/SectionIconBadge';
import './CustomTemplates.css';

function toEmbedVideoUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1);
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (parsed.hostname.includes('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch {
    return '';
  }
  return '';
}

export function TextImageTemplate({ section, settings }) {
  const { content = {} } = section;
  const imgUrl = sanitizeMediaUrl(content.imageUrl);
  const ctaUrl = resolveActionUrl(content.ctaUrl, settings);
  const imageOnLeft = content.imagePosition === 'left';

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div
          className={`cms-text-image-grid ${
            imageOnLeft ? 'cms-text-image-grid--reversed' : ''
          }`}
        >
          <div className="cms-text-image__body">
            <SectionIconBadge icon={Sparkles} size="md" />
            <h2 className="cms-template-heading">{content.heading || section.title}</h2>
            {content.subheading && (
              <p className="cms-template-subheading">{content.subheading}</p>
            )}
            {content.description && (
              <p className="cms-template-desc">{content.description}</p>
            )}
            {content.ctaText && (
              <div style={{ marginTop: '24px' }}>
                <ApplyButton size="hero" label={content.ctaText} href={ctaUrl} />
              </div>
            )}
          </div>

          <div className="cms-text-image__media">
            {imgUrl ? (
              <MediaAsset
                src={imgUrl}
                alt={content.heading || section.title}
                className="cms-template-photo"
              />
            ) : (
              <div className="cms-template-photo-placeholder">
                <span>Upload or select media in Section Manager</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeatureCardsTemplate({ section }) {
  const { content = {} } = section;
  const cards = Array.isArray(content.cards) ? content.cards : [];

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div className="cms-template-header">
          <SectionIconBadge icon={Sparkles} size="md" />
          <h2 className="cms-template-heading">{content.heading || section.title}</h2>
          {content.description && (
            <p className="cms-template-desc">{content.description}</p>
          )}
        </div>

        <div className="cms-feature-grid">
          {cards.map((card, idx) => {
            const Icon = getIconComponent(card.icon);
            const imgUrl = sanitizeMediaUrl(card.imageUrl);
            return (
              <article key={card.id || idx} className="cms-feature-card">
                <div className="cms-feature-card__icon" aria-hidden="true">
                  <Icon size={24} strokeWidth={1.9} />
                </div>
                {imgUrl && (
                  <MediaAsset
                    src={imgUrl}
                    alt={card.heading || 'Feature'}
                    className="cms-feature-card__img"
                  />
                )}
                <h3 className="cms-feature-card__title">{card.heading}</h3>
                <p className="cms-feature-card__desc">{card.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function StatisticsTemplate({ section }) {
  const { content = {} } = section;
  const stats = Array.isArray(content.stats) ? content.stats : [];

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div className="cms-stats-shell">
          <div className="cms-template-header cms-template-header--centered">
            <h2 className="cms-template-heading">{content.heading || section.title}</h2>
            {content.description && (
              <p className="cms-template-desc">{content.description}</p>
            )}
          </div>

          <div className="cms-stats-grid">
            {stats.map((stat, idx) => (
              <div key={stat.id || idx} className="cms-stat-card">
                <strong className="cms-stat-card__value">{stat.value}</strong>
                <span className="cms-stat-card__label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function VideoTemplate({ section }) {
  const { content = {} } = section;
  const embedUrl = toEmbedVideoUrl(content.videoUrl);
  const mediaUrl = sanitizeMediaUrl(content.imageUrl);

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div className="cms-template-header cms-template-header--centered">
          <SectionIconBadge icon={Sparkles} size="md" />
          <h2 className="cms-template-heading">{content.heading || section.title}</h2>
          {content.description && (
            <p className="cms-template-desc">{content.description}</p>
          )}
        </div>

        <div className="cms-video-frame">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={content.heading || section.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : mediaUrl ? (
            <MediaAsset
              src={mediaUrl}
              alt={content.heading || section.title}
              className="cms-template-photo"
              style={{ height: '100%', maxHeight: 'none', borderRadius: 0 }}
            />
          ) : (
            <div className="cms-template-photo-placeholder">
              <span>Add a YouTube/Vimeo URL or upload a video in Section Manager</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function ImageGalleryTemplate({ section }) {
  const { content = {} } = section;
  const images = Array.isArray(content.images) ? content.images : [];

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div className="cms-template-header cms-template-header--centered">
          <h2 className="cms-template-heading">{content.heading || section.title}</h2>
          {content.description && (
            <p className="cms-template-desc">{content.description}</p>
          )}
        </div>

        <div className="cms-gallery-grid">
          {images.map((img, idx) => {
            const url = sanitizeMediaUrl(img.imageUrl || img.url);
            return (
              <figure key={img.id || idx} className="cms-gallery-card">
                {url ? (
                  <MediaAsset
                    src={url}
                    alt={img.caption || `Gallery item ${idx + 1}`}
                  />
                ) : (
                  <div className="cms-template-photo-placeholder">
                    <span>Media slot</span>
                  </div>
                )}
                {img.caption && <figcaption>{img.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function CustomContentTemplate({ section, settings }) {
  const { content = {} } = section;
  const imgUrl = sanitizeMediaUrl(content.imageUrl);
  const ctaUrl = resolveActionUrl(content.ctaUrl, settings);

  return (
    <section id={section.id} className="cms-template-section">
      <div className="section-container">
        <div className="cms-custom-card">
          <h2 className="cms-template-heading">{content.heading || section.title}</h2>
          {content.subheading && (
            <p className="cms-template-subheading">{content.subheading}</p>
          )}
          {content.description && (
            <p className="cms-template-desc">{content.description}</p>
          )}
          {imgUrl && (
            <MediaAsset
              src={imgUrl}
              alt={content.heading || section.title}
              className="cms-template-photo"
              style={{ marginTop: '24px' }}
            />
          )}
          {content.ctaText && (
            <div style={{ marginTop: '28px' }}>
              <ApplyButton size="hero" label={content.ctaText} href={ctaUrl} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
