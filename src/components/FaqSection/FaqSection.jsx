import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../config/courseConfig';
import './FaqSection.css';

/**
 * Section 9: Frequently Asked Questions.
 * Narrow centered accordion backed by published CMS FAQ items.
 */
export function FaqSection({ content, faqs }) {
  const heading = content?.heading || 'Frequently Asked Questions';
  const items = Array.isArray(faqs) ? faqs : FAQ_ITEMS;

  const [openId, setOpenId] = useState(items[0]?.id || null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="faq-section"
      aria-labelledby="faq-heading"
    >
      <div className="section-container">
        <h2 id="faq-heading" className="faq-heading">
          {heading}
        </h2>

        <div className="faq-accordion">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `faq-trigger-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className={`faq-item ${isOpen ? 'is-open' : ''}`}
              >
                <button
                  id={buttonId}
                  type="button"
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleItem(item.id)}
                >
                  <span className="faq-question">{item.question}</span>
                  <ChevronDown
                    className="faq-chevron"
                    size={18}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className="faq-panel"
                >
                  <div className="faq-panel__inner">
                    <p className="faq-answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
