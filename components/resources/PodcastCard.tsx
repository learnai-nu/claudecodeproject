'use client';

import Image from 'next/image';
import { ExternalLink, Headphones, Globe } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/types';

interface PodcastCardProps {
  podcast: Resource;
  locale: 'da' | 'en';
}

export function PodcastCard({ podcast, locale }: PodcastCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Cover image */}
          <div className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-bg-hover">
            {podcast.imageUrl ? (
              <Image
                src={podcast.imageUrl}
                alt={podcast.imageAlt || podcast.title}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Headphones className="w-8 h-8 text-text-muted" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-1">
                {podcast.title}
              </h3>
              <Rating rating={podcast.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {podcast.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {podcast.podcastHost && (
                <span className="flex items-center gap-1">
                  🎤 {podcast.podcastHost}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3" aria-hidden="true" />
                {podcast.contentLanguage}
              </span>
              {podcast.podcastFrequency && (
                <span>📅 {podcast.podcastFrequency}</span>
              )}
            </div>
          </div>
        </div>

        {/* Topics */}
        {podcast.topics && podcast.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {podcast.topics.map((topic, index) => (
              <span
                key={index}
                className="px-2.5 py-1 rounded-full text-xs font-medium
                          bg-white/5 text-text-secondary border border-white/10"
              >
                {topic}
              </span>
            ))}
          </div>
        )}

        {/* Recommendation note */}
        {podcast.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 &ldquo;{podcast.recommendationNote}&rdquo;
            </p>
          </div>
        )}

        {/* Platform links */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5">
          {podcast.spotifyUrl && (
            <a
              href={podcast.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-[#1DB954]/20 text-[#1DB954] text-sm font-medium
                        hover:bg-[#1DB954]/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
              aria-label={t('openInSpotify', { title: podcast.title })}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              Spotify
            </a>
          )}

          {podcast.appleUrl && (
            <a
              href={podcast.appleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-purple-500/20 text-purple-400 text-sm font-medium
                        hover:bg-purple-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-purple-500"
              aria-label={t('openInApple', { title: podcast.title })}
            >
              Apple
            </a>
          )}

          <a
            href={podcast.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                      bg-white/10 text-text-body text-sm font-medium
                      hover:bg-white/20 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {t('visitWebsite')}
          </a>
        </div>
      </div>
    </article>
  );
}
