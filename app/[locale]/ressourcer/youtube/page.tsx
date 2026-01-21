import { getResources, getUniqueLanguages, getUniqueTopics } from '@/lib/services/resources';
import { YouTubeCard } from '@/components/resources/YouTubeCard';
import { ResourceFilters } from '@/components/resources/ResourceFilters';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import { Youtube } from 'lucide-react';

interface Props {
  params: { locale: Locale };
  searchParams: {
    language?: string;
    topic?: string;
    rating?: string;
  };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'resources' });
  return {
    title: t('categories.youtube.title'),
    description: t('categories.youtube.description'),
  };
}

export default async function YouTubePage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('resources');

  const [channels, languages, topics] = await Promise.all([
    getResources(locale, {
      type: 'youtube',
      language: searchParams.language,
      topic: searchParams.topic,
      minRating: searchParams.rating ? parseInt(searchParams.rating) : undefined,
    }),
    getUniqueLanguages(locale),
    getUniqueTopics(locale),
  ]);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
              <Youtube className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text-heading">
                {t('categories.youtube.title')}
              </h1>
              <p className="text-text-secondary">
                {t('categories.youtube.description')}
              </p>
            </div>
          </div>
        </header>

        {/* Filters */}
        <ResourceFilters
          languages={languages}
          topics={topics}
          currentLanguage={searchParams.language}
          currentTopic={searchParams.topic}
          currentRating={searchParams.rating}
          locale={locale}
          basePath={`/${locale}/ressourcer/youtube`}
        />

        {/* Results count */}
        <p className="text-sm text-text-muted mb-6">
          <span className="font-semibold text-text-body">{channels.length}</span>
          {' '}{t('categories.youtube.countLabel')}
        </p>

        {/* YouTube Channels Grid */}
        {channels.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {channels.map((channel) => (
              <YouTubeCard key={channel.id} channel={channel} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Youtube className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="text-text-secondary">
              {locale === 'da' ? 'Ingen kanaler fundet' : 'No channels found'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
