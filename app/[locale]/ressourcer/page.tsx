import { getResourceCounts, getFeaturedResources } from '@/lib/services/resources';
import { ResourceCategoryCard } from '@/components/resources/ResourceCategoryCard';
import { PodcastCard } from '@/components/resources/PodcastCard';
import { BookCard } from '@/components/resources/BookCard';
import { YouTubeCard } from '@/components/resources/YouTubeCard';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'resources' });
  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function ResourcesPage({ params: { locale } }: Props) {
  const t = await getTranslations('resources');

  const [counts, featured] = await Promise.all([
    getResourceCounts(locale),
    getFeaturedResources(locale),
  ]);

  const featuredPodcasts = featured.filter(r => r.resourceType === 'podcast');
  const featuredBooks = featured.filter(r => r.resourceType === 'bog');
  const featuredYouTube = featured.filter(r => r.resourceType === 'youtube');

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {t('title')}
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </header>

        {/* Category Cards */}
        <section className="mb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ResourceCategoryCard type="podcast" count={counts.podcast} />
            <ResourceCategoryCard type="bog" count={counts.bog} />
            <ResourceCategoryCard type="youtube" count={counts.youtube} />
          </div>
        </section>

        {/* Featured This Month */}
        {featured.length > 0 && (
          <section className="mb-16">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {t('featuredThisMonth')}
            </h2>

            {/* Featured Podcasts */}
            {featuredPodcasts.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-medium text-text-secondary mb-4">
                  {t('categories.podcast.title')}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {featuredPodcasts.slice(0, 2).map((podcast) => (
                    <PodcastCard key={podcast.id} podcast={podcast} locale={locale} />
                  ))}
                </div>
              </div>
            )}

            {/* Featured Books */}
            {featuredBooks.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-medium text-text-secondary mb-4">
                  {t('categories.bog.title')}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {featuredBooks.slice(0, 2).map((book) => (
                    <BookCard key={book.id} book={book} locale={locale} />
                  ))}
                </div>
              </div>
            )}

            {/* Featured YouTube */}
            {featuredYouTube.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-text-secondary mb-4">
                  {t('categories.youtube.title')}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {featuredYouTube.slice(0, 2).map((channel) => (
                    <YouTubeCard key={channel.id} channel={channel} locale={locale} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
