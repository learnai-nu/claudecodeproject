'use client';

import Image from 'next/image';
import { Youtube, ExternalLink, Users, Video } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/types';

interface YouTubeCardProps {
  channel: Resource;
  locale: 'da' | 'en';
}

export function YouTubeCard({ channel, locale }: YouTubeCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Channel logo */}
          <div className="flex-shrink-0 w-20 h-20 rounded-full overflow-hidden bg-bg-hover">
            {channel.imageUrl ? (
              <Image
                src={channel.imageUrl}
                alt={channel.imageAlt || channel.title}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Youtube className="w-8 h-8 text-red-500" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-1">
                {channel.title}
              </h3>
              <Rating rating={channel.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {channel.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {channel.youtubeHandle && (
                <span>👤 {channel.youtubeHandle}</span>
              )}
              {channel.youtubeSubscriberCount && (
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" aria-hidden="true" />
                  {channel.youtubeSubscriberCount}
                </span>
              )}
              {channel.youtubeVideoCount && (
                <span className="flex items-center gap-1">
                  <Video className="w-3 h-3" aria-hidden="true" />
                  {channel.youtubeVideoCount}+ {t('videos')}
                </span>
              )}
              <span>🗣️ {channel.contentLanguage}</span>
            </div>
          </div>
        </div>

        {/* Topics */}
        {channel.topics && channel.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {channel.topics.map((topic, index) => (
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
        {channel.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 &ldquo;{channel.recommendationNote}&rdquo;
            </p>
          </div>
        )}

        {/* YouTube link */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <a
            href={channel.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg
                      bg-red-500/20 text-red-400 font-medium
                      hover:bg-red-500/30 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label={t('visitChannel', { title: channel.title })}
          >
            <Youtube className="w-5 h-5" aria-hidden="true" />
            {t('visitYouTube')}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
