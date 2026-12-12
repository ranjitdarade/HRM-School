import { useEffect } from 'react';
import { sanitizeMediaUrl } from '../../utils/safeUrl';

function setMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setLinkTag(rel, href) {
  let tag = document.head.querySelector(`link[rel="${rel}"]`);
  if (!href) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

/**
 * Dynamically synchronizes document title, meta tags, Open Graph tags,
 * canonical URL, favicon, and CSS brand colors from published CMS settings.
 */
export function SeoHead({ settings }) {
  useEffect(() => {
    if (!settings) return;

    if (settings.seoTitle) {
      document.title = settings.seoTitle;
    }
    setMetaTag('name', 'description', settings.seoDescription);
    setMetaTag('property', 'og:title', settings.ogTitle || settings.seoTitle);
    setMetaTag(
      'property',
      'og:description',
      settings.ogDescription || settings.seoDescription
    );
    setMetaTag(
      'property',
      'og:image',
      sanitizeMediaUrl(settings.ogImageUrl)
    );
    setLinkTag('canonical', settings.canonicalUrl || '');

    const favicon = sanitizeMediaUrl(settings.faviconUrl);
    if (favicon) {
      setLinkTag('icon', favicon);
    }

    if (settings.primaryColor) {
      document.documentElement.style.setProperty(
        '--cms-primary-color',
        settings.primaryColor
      );
    }
    if (settings.secondaryColor) {
      document.documentElement.style.setProperty(
        '--cms-secondary-color',
        settings.secondaryColor
      );
    }
  }, [settings]);

  return null;
}
