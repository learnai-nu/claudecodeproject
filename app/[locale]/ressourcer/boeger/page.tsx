import { getResources, getUniqueLanguages, getUniqueTopics } from '@/lib/services/resources';
import { BookCard } from '@/components/resources/BookCard';
import { ResourceFilters } from '@/components/resources/ResourceFilters';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import { BookOpen } from 'lucide-react';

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
    title: t('categories.bog.title'),
    description: t('categories.bog.description'),
  };
}

export default async function BooksPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('resources');

  const [books, languages, topics] = await Promise.all([
    getResources(locale, {
      type: 'bog',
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
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text-heading">
                {t('categories.bog.title')}
              </h1>
              <p className="text-text-secondary">
                {t('categories.bog.description')}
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
          basePath={`/${locale}/ressourcer/boeger`}
        />

        {/* Results count */}
        <p className="text-sm text-text-muted mb-6">
          <span className="font-semibold text-text-body">{books.length}</span>
          {' '}{t('categories.bog.countLabel')}
        </p>

        {/* Books Grid */}
        {books.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {books.map((book) => (
              <BookCard key={book.id} book={book} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <p className="text-text-secondary">
              {locale === 'da' ? 'Ingen bøger fundet' : 'No books found'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
