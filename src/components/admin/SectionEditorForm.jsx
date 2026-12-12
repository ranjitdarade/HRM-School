import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Send, Trash2, X } from 'lucide-react';
import { ICON_OPTIONS } from '../../utils/iconRegistry';
import { ImageField } from './ImageField';

/**
 * Rich, schema-aware editor modal/panel for every landing page section type
 * (Hero, Problem/Transformation, Learning Journey, Schedule, Course Benefits,
 * Trainers, Student Community, Testimonials, FAQ, CTA Banner, and custom templates).
 */
export function SectionEditorForm({
  section,
  onSaveDraft,
  onPublish,
  onCancel,
  saving = false,
}) {
  const [title, setTitle] = useState(section?.title || '');
  const [draftStatus, setDraftStatus] = useState(
    section?.draftStatus || 'published'
  );
  const [content, setContent] = useState(section?.draftContent || {});

  useEffect(() => {
    setTitle(section?.title || '');
    setDraftStatus(section?.draftStatus || 'published');
    setContent(section?.draftContent || {});
  }, [section]);

  if (!section) return null;

  const setField = (key, val) => {
    setContent((prev) => ({ ...prev, [key]: val }));
  };

  const renderArrayListEditor = (key, label, placeholder) => {
    const items = Array.isArray(content[key]) ? content[key] : [];
    return (
      <div className="adm-field adm-field--full">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <label className="adm-label">{label}</label>
          <button
            type="button"
            className="adm-btn adm-btn--outline adm-btn--sm"
            onClick={() => setField(key, [...items, ''])}
          >
            <Plus size={13} />
            <span>Add Item</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="adm-input"
                placeholder={placeholder}
                value={item}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  setField(key, next);
                }}
              />
              <button
                type="button"
                className="adm-btn adm-btn--ghost adm-btn--sm"
                onClick={() =>
                  setField(
                    key,
                    items.filter((_, i) => i !== idx)
                  )
                }
                aria-label="Remove item"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderCardsEditor = (key, mode = 'journey') => {
    const cards = Array.isArray(content[key]) ? content[key] : [];

    const moveCard = (index, delta) => {
      const target = index + delta;
      if (target < 0 || target >= cards.length) return;
      const next = [...cards];
      [next[index], next[target]] = [next[target], next[index]];
      setField(key, next);
    };

    const addCard = () => {
      const nextCard =
        mode === 'journey'
          ? {
              id: `card-${Date.now()}`,
              icon: 'Sparkles',
              heading: 'New Learning Step',
              description: 'Describe this step of the HR learning journey.',
              imageUrl: '',
            }
          : {
              id: `benefit-${Date.now()}`,
              eyebrow: 'Program Benefit',
              heading: 'New Course Benefit',
              description: 'Describe how this supports students.',
              imageUrl: '',
              visualType: 'roadmap',
              bullets: [],
            };
      setField(key, [...cards, nextCard]);
    };

    const updateCard = (index, patch) => {
      const next = cards.map((c, i) => (i === index ? { ...c, ...patch } : c));
      setField(key, next);
    };

    return (
      <div className="adm-field adm-field--full">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '6px',
          }}
        >
          <label className="adm-label">
            Cards ({cards.length})
          </label>
          <button
            type="button"
            className="adm-btn adm-btn--outline adm-btn--sm"
            onClick={addCard}
          >
            <Plus size={14} />
            <span>Add Card</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {cards.map((card, idx) => (
            <div
              key={card.id || idx}
              style={{
                border: '1px solid #e2e4ee',
                borderRadius: '14px',
                padding: '16px',
                background: '#fafafd',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '12px',
                }}
              >
                <strong style={{ fontSize: '13.5px' }}>
                  Card #{idx + 1}
                </strong>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    disabled={idx === 0}
                    onClick={() => moveCard(idx, -1)}
                    aria-label="Move card up"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    disabled={idx === cards.length - 1}
                    onClick={() => moveCard(idx, 1)}
                    aria-label="Move card down"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() =>
                      setField(
                        key,
                        cards.filter((_, i) => i !== idx)
                      )
                    }
                    aria-label="Remove card"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div className="adm-form-grid">
                {mode !== 'benefit' && (
                  <div className="adm-field">
                    <label className="adm-label">Icon</label>
                    <select
                      className="adm-select"
                      value={card.icon || 'Building2'}
                      onChange={(e) =>
                        updateCard(idx, { icon: e.target.value })
                      }
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.name} value={opt.name}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {mode === 'benefit' && (
                  <div className="adm-field">
                    <label className="adm-label">Eyebrow Label</label>
                    <input
                      type="text"
                      className="adm-input"
                      value={card.eyebrow || ''}
                      onChange={(e) =>
                        updateCard(idx, { eyebrow: e.target.value })
                      }
                    />
                  </div>
                )}

                <div className="adm-field">
                  <label className="adm-label">Card Heading</label>
                  <input
                    type="text"
                    className="adm-input"
                    value={card.heading || ''}
                    onChange={(e) =>
                      updateCard(idx, { heading: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field adm-field--full">
                  <label className="adm-label">Card Description</label>
                  <textarea
                    className="adm-textarea"
                    value={card.description || ''}
                    onChange={(e) =>
                      updateCard(idx, { description: e.target.value })
                    }
                  />
                </div>

                <div className="adm-field adm-field--full">
                  <ImageField
                    label="Card Image (Optional)"
                    value={card.imageUrl || ''}
                    onChange={(url) => updateCard(idx, { imageUrl: url })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFieldsByType = () => {
    switch (section.type) {
      case 'hero':
        return (
          <>
            <div className="adm-field">
              <label className="adm-label">Highlighted Heading (Gradient)</label>
              <input
                type="text"
                className="adm-input"
                value={content.highlightedHeading || ''}
                onChange={(e) => setField('highlightedHeading', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Main Heading (Second Line)</label>
              <input
                type="text"
                className="adm-input"
                value={content.mainHeading || ''}
                onChange={(e) => setField('mainHeading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Hero Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            {renderArrayListEditor(
              'badges',
              'Trust / Program Badges',
              'e.g. 100% Free Course'
            )}
            <div className="adm-field">
              <label className="adm-label">Primary CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.primaryCtaText || ''}
                onChange={(e) => setField('primaryCtaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Primary CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.primaryCtaUrl || ''}
                onChange={(e) => setField('primaryCtaUrl', e.target.value)}
                placeholder="APPLICATION_FORM_URL or https://..."
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Secondary CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.secondaryCtaText || ''}
                onChange={(e) => setField('secondaryCtaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Secondary CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.secondaryCtaUrl || ''}
                onChange={(e) => setField('secondaryCtaUrl', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Background Color</label>
              <input
                type="text"
                className="adm-input"
                value={content.backgroundColor || ''}
                onChange={(e) => setField('backgroundColor', e.target.value)}
                placeholder="#faf9fe"
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Background Gradient</label>
              <input
                type="text"
                className="adm-input"
                value={content.backgroundGradient || ''}
                onChange={(e) => setField('backgroundGradient', e.target.value)}
                placeholder="linear-gradient(135deg, ...)"
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="Hero Main Image (Optional — overrides default dashboard showcase)"
                value={content.heroImageUrl || ''}
                onChange={(url) => setField('heroImageUrl', url)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="Hero Supporting Image (Optional — appears inside lower-left card)"
                value={content.supportingImageUrl || ''}
                onChange={(url) => setField('supportingImageUrl', url)}
              />
            </div>
          </>
        );

      case 'problem_transformation':
        return (
          <>
            <div className="adm-field">
              <label className="adm-label">Heading Line 1</label>
              <input
                type="text"
                className="adm-input"
                value={content.headingLine1 || ''}
                onChange={(e) => setField('headingLine1', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Heading Line 2</label>
              <input
                type="text"
                className="adm-input"
                value={content.headingLine2 || ''}
                onChange={(e) => setField('headingLine2', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaText || ''}
                onChange={(e) => setField('ctaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaUrl || ''}
                onChange={(e) => setField('ctaUrl', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Before Card Label</label>
              <input
                type="text"
                className="adm-input"
                value={content.beforeLabel || ''}
                onChange={(e) => setField('beforeLabel', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Before Card Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.beforeHeading || ''}
                onChange={(e) => setField('beforeHeading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="Before Card Image (Optional)"
                value={content.beforeImageUrl || ''}
                onChange={(url) => setField('beforeImageUrl', url)}
              />
            </div>
            {renderArrayListEditor(
              'beforeItems',
              'Before Card Points',
              'Enter point...'
            )}
            <div className="adm-field">
              <label className="adm-label">After Card Label</label>
              <input
                type="text"
                className="adm-input"
                value={content.afterLabel || ''}
                onChange={(e) => setField('afterLabel', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">After Card Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.afterHeading || ''}
                onChange={(e) => setField('afterHeading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="After Card Image (Optional)"
                value={content.afterImageUrl || ''}
                onChange={(url) => setField('afterImageUrl', url)}
              />
            </div>
            {renderArrayListEditor(
              'afterItems',
              'After Card Points',
              'Enter point...'
            )}
          </>
        );

      case 'learning_journey':
        return (
          <>
            <div className="adm-field">
              <label className="adm-label">Heading Line 1</label>
              <input
                type="text"
                className="adm-input"
                value={content.headingLine1 || ''}
                onChange={(e) => setField('headingLine1', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Heading Line 2</label>
              <input
                type="text"
                className="adm-input"
                value={content.headingLine2 || ''}
                onChange={(e) => setField('headingLine2', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Subheading</label>
              <input
                type="text"
                className="adm-input"
                value={content.subheading || ''}
                onChange={(e) => setField('subheading', e.target.value)}
              />
            </div>
            {renderCardsEditor('cards', 'journey')}
          </>
        );

      case 'course_benefits':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            {renderArrayListEditor(
              'focusAreas',
              'HR Focus Area Chips',
              'e.g. Talent Acquisition'
            )}
            {renderCardsEditor('cards', 'benefit')}
            <div className="adm-field">
              <label className="adm-label">Bottom CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaText || ''}
                onChange={(e) => setField('ctaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Bottom CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaUrl || ''}
                onChange={(e) => setField('ctaUrl', e.target.value)}
              />
            </div>
          </>
        );

      case 'learning_schedule':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Introductory Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Default Row CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.defaultCtaText || ''}
                onChange={(e) => setField('defaultCtaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Default Row CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.defaultCtaUrl || ''}
                onChange={(e) => setField('defaultCtaUrl', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <div className="adm-alert adm-alert--warning" style={{ marginBottom: 0 }}>
                To add, remove, edit, or reorder individual Mon–Sun schedule rows,
                use the dedicated <strong>Learning Schedule</strong> page in the sidebar.
              </div>
            </div>
          </>
        );

      case 'student_community':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Supporting Content</label>
              <textarea
                className="adm-textarea"
                value={content.supportingContent || ''}
                onChange={(e) => setField('supportingContent', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaText || ''}
                onChange={(e) => setField('ctaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaUrl || ''}
                onChange={(e) => setField('ctaUrl', e.target.value)}
              />
            </div>
          </>
        );

      case 'cta_banner':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Headline</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Highlighted Line</label>
              <input
                type="text"
                className="adm-input"
                value={content.highlightedLine || ''}
                onChange={(e) => setField('highlightedLine', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Supporting Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA Text</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaText || ''}
                onChange={(e) => setField('ctaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaUrl || ''}
                onChange={(e) => setField('ctaUrl', e.target.value)}
              />
            </div>
          </>
        );

      case 'trainers':
      case 'testimonials':
      case 'faq':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            {section.type !== 'faq' && (
              <div className="adm-field adm-field--full">
                <label className="adm-label">Supporting Description</label>
                <textarea
                  className="adm-textarea"
                  value={content.description || ''}
                  onChange={(e) => setField('description', e.target.value)}
                />
              </div>
            )}
          </>
        );

      case 'feature_cards':
      case 'benefits':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            {renderCardsEditor('cards', 'journey')}
          </>
        );

      case 'statistics': {
        const stats = Array.isArray(content.stats) ? content.stats : [];
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="adm-label">Verified Statistics</label>
                <button
                  type="button"
                  className="adm-btn adm-btn--outline adm-btn--sm"
                  onClick={() =>
                    setField('stats', [...stats, { id: `st-${Date.now()}`, value: '', label: '' }])
                  }
                >
                  <Plus size={13} />
                  <span>Add Stat</span>
                </button>
              </div>
              {stats.map((st, idx) => (
                <div key={st.id || idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input
                    type="text"
                    className="adm-input"
                    placeholder="Value (e.g. ₹0)"
                    value={st.value || ''}
                    onChange={(e) => {
                      const next = stats.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s));
                      setField('stats', next);
                    }}
                  />
                  <input
                    type="text"
                    className="adm-input"
                    placeholder="Label (e.g. Course Fee)"
                    value={st.label || ''}
                    onChange={(e) => {
                      const next = stats.map((s, i) => (i === idx ? { ...s, label: e.target.value } : s));
                      setField('stats', next);
                    }}
                  />
                  <button
                    type="button"
                    className="adm-btn adm-btn--ghost adm-btn--sm"
                    onClick={() => setField('stats', stats.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </>
        );
      }

      case 'video':
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Section Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">YouTube or Vimeo URL</label>
              <input
                type="url"
                className="adm-input"
                placeholder="https://www.youtube.com/watch?v=..."
                value={content.videoUrl || ''}
                onChange={(e) => setField('videoUrl', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="Fallback Poster Image"
                value={content.imageUrl || ''}
                onChange={(url) => setField('imageUrl', url)}
              />
            </div>
          </>
        );

      case 'image_gallery': {
        const images = Array.isArray(content.images) ? content.images : [];
        return (
          <>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Gallery Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label className="adm-label">Gallery Images</label>
                <button
                  type="button"
                  className="adm-btn adm-btn--outline adm-btn--sm"
                  onClick={() =>
                    setField('images', [...images, { id: `img-${Date.now()}`, imageUrl: '', caption: '' }])
                  }
                >
                  <Plus size={13} />
                  <span>Add Image</span>
                </button>
              </div>
              {images.map((img, idx) => (
                <div
                  key={img.id || idx}
                  style={{
                    border: '1px solid #e2e4ee',
                    borderRadius: '12px',
                    padding: '12px',
                    marginBottom: '10px',
                  }}
                >
                  <ImageField
                    label={`Image #${idx + 1}`}
                    value={img.imageUrl || ''}
                    onChange={(url) => {
                      const next = images.map((im, i) => (i === idx ? { ...im, imageUrl: url } : im));
                      setField('images', next);
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <input
                      type="text"
                      className="adm-input"
                      placeholder="Caption"
                      value={img.caption || ''}
                      onChange={(e) => {
                        const next = images.map((im, i) =>
                          i === idx ? { ...im, caption: e.target.value } : im
                        );
                        setField('images', next);
                      }}
                    />
                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost adm-btn--sm"
                      onClick={() => setField('images', images.filter((_, i) => i !== idx))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        );
      }

      case 'text_image':
      case 'custom_content':
      default:
        return (
          <>
            <div className="adm-field">
              <label className="adm-label">Heading</label>
              <input
                type="text"
                className="adm-input"
                value={content.heading || ''}
                onChange={(e) => setField('heading', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">Subheading</label>
              <input
                type="text"
                className="adm-input"
                value={content.subheading || ''}
                onChange={(e) => setField('subheading', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <label className="adm-label">Body Description</label>
              <textarea
                className="adm-textarea"
                value={content.description || ''}
                onChange={(e) => setField('description', e.target.value)}
              />
            </div>
            {section.type === 'text_image' && (
              <div className="adm-field">
                <label className="adm-label">Image Alignment</label>
                <select
                  className="adm-select"
                  value={content.imagePosition || 'right'}
                  onChange={(e) => setField('imagePosition', e.target.value)}
                >
                  <option value="right">Image on Right</option>
                  <option value="left">Image on Left</option>
                </select>
              </div>
            )}
            <div className="adm-field">
              <label className="adm-label">CTA Text (Optional)</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaText || ''}
                onChange={(e) => setField('ctaText', e.target.value)}
              />
            </div>
            <div className="adm-field">
              <label className="adm-label">CTA URL</label>
              <input
                type="text"
                className="adm-input"
                value={content.ctaUrl || ''}
                onChange={(e) => setField('ctaUrl', e.target.value)}
              />
            </div>
            <div className="adm-field adm-field--full">
              <ImageField
                label="Section Image"
                value={content.imageUrl || ''}
                onChange={(url) => setField('imageUrl', url)}
              />
            </div>
          </>
        );
    }
  };

  return (
    <div className="adm-card">
      <div className="adm-card__header">
        <div>
          <h3 className="adm-card__title">Edit: {section.title}</h3>
          <small style={{ color: '#6e7487' }}>
            Template: <code>{section.type}</code>
          </small>
        </div>

        {onCancel && (
          <button
            type="button"
            className="admin-icon-btn"
            onClick={onCancel}
            aria-label="Close editor"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="adm-form-grid">
        <div className="adm-field">
          <label className="adm-label">Section Label (Admin)</label>
          <input
            type="text"
            className="adm-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="adm-field">
          <label className="adm-label">Visibility / Status</label>
          <select
            className="adm-select"
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value)}
          >
            <option value="published">Published (Visible)</option>
            <option value="draft">Draft</option>
            <option value="hidden">Hidden (Temporarily Disabled)</option>
          </select>
        </div>

        {renderFieldsByType()}
      </div>

      <div
        style={{
          marginTop: '24px',
          paddingTop: '18px',
          borderTop: '1px solid #ebedf4',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        {onCancel && (
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          className="adm-btn adm-btn--outline"
          disabled={saving}
          onClick={() =>
            onSaveDraft({
              title,
              draftStatus,
              content,
            })
          }
        >
          <Save size={15} />
          <span>{saving ? 'Saving...' : 'Save Draft'}</span>
        </button>
        <button
          type="button"
          className="adm-btn adm-btn--primary"
          disabled={saving}
          onClick={() =>
            onPublish({
              title,
              draftStatus: draftStatus === 'hidden' ? 'hidden' : 'published',
              content,
            })
          }
        >
          <Send size={15} />
          <span>Save &amp; Publish</span>
        </button>
      </div>
    </div>
  );
}
