'use client';

import Image from 'next/image';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/types';

interface BookCardProps {
  book: Resource;
  locale: 'da' | 'en';
}

export function BookCard({ book, locale }: BookCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Book cover */}
          <div className="flex-shrink-0 w-20 h-28 rounded-lg overflow-hidden bg-bg-hover shadow-md">
            {book.imageUrl ? (
              <Image
                src={book.imageUrl}
                alt={book.imageAlt || book.title}
                width={80}
                height={112}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-text-muted" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-2">
                {book.title}
              </h3>
              <Rating rating={book.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {book.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {book.bookAuthor && (
                <span>✍️ {book.bookAuthor}</span>
              )}
              {book.bookYear && (
                <span>📅 {book.bookYear}</span>
              )}
              <span>🗣️ {book.contentLanguage}</span>
            </div>

            {/* Additional book info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted mt-1">
              {book.bookPages && (
                <span>📚 {book.bookPages} {t('pages')}</span>
              )}
              {book.bookPublisher && (
                <span>🏢 {book.bookPublisher}</span>
              )}
            </div>
          </div>
        </div>

        {/* Target audience */}
        {book.targetAudience && (
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium
                            bg-white/5 text-text-secondary border border-white/10">
              {book.targetAudience}
            </span>
          </div>
        )}

        {/* Recommendation note */}
        {book.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 &ldquo;{book.recommendationNote}&rdquo;
            </p>
          </div>
        )}

        {/* Purchase links */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5">
          {book.amazonUrl && (
            <a
              href={book.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-orange-500/20 text-orange-400 text-sm font-medium
                        hover:bg-orange-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-orange-500"
              aria-label={t('buyOnAmazon', { title: book.title })}
            >
              Amazon
            </a>
          )}

          {book.saxoUrl && (
            <a
              href={book.saxoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-blue-500/20 text-blue-400 text-sm font-medium
                        hover:bg-blue-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={t('buyOnSaxo', { title: book.title })}
            >
              Saxo
            </a>
          )}

          <a
            href={book.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                      bg-white/10 text-text-body text-sm font-medium
                      hover:bg-white/20 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {t('moreInfo')}
          </a>
        </div>
      </div>
    </article>
  );
}
