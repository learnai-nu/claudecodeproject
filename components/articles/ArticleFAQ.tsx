'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQ {
  question: string;
  answer: string;
}

interface ArticleFAQProps {
  faq: FAQ[];
  locale: 'da' | 'en';
}

export function ArticleFAQ({ faq, locale }: ArticleFAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="mt-12 pt-8 border-t border-white/10">
      <h2 className="text-2xl font-semibold text-text-heading mb-6">
        {locale === 'da' ? 'Ofte stillede spørgsmål' : 'Frequently Asked Questions'}
      </h2>

      <div className="space-y-4">
        {faq.map((item, index) => (
          <div
            key={index}
            className="bg-bg-card rounded-xl border border-white/10 overflow-hidden"
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left
                        hover:bg-bg-hover transition-colors
                        focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary"
              aria-expanded={openIndex === index}
              aria-controls={`faq-answer-${index}`}
            >
              <span className="font-medium text-text-heading pr-4">
                {item.question}
              </span>
              <ChevronDown
                className={`w-5 h-5 text-text-muted flex-shrink-0 transition-transform duration-200
                           ${openIndex === index ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            <div
              id={`faq-answer-${index}`}
              className={`overflow-hidden transition-all duration-200
                         ${openIndex === index ? 'max-h-96' : 'max-h-0'}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
            >
              <p className="p-4 pt-0 text-text-secondary">
                {item.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
