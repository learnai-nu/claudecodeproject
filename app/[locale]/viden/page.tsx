import { Suspense } from 'react';
import { getArticles, getCategories } from '@/lib/services/articles';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleListSkeleton } from '@/components/ui/Skeleton';
import { ArticleFilters } from '@/components/articles/ArticleFilters';
import { Pagination } from '@/components/ui/Pagination';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: { category?: string; page?: string };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'articles' });
  return {
    title: t('knowledge.title'),
    description: t('knowledge.description'),
  };
}

export default async function KnowledgePage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('articles');
  const page = parseInt(searchParams.page || '1');
  const category = searchParams.category;

  const [{ articles }, categories] = await Promise.all([
    getArticles(locale, {
      type: 'viden',
      category,
      limit: 12
    }),
    getCategories(locale, 'viden')
  ]);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {t('knowledge.title')}
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">
            {t('knowledge.subtitle')}
          </p>
        </header>

        {/* Filters */}
        <ArticleFilters
          categories={categories}
          currentCategory={category}
          basePath={`/${locale}/viden`}
        />

        {/* Article Grid */}
        <Suspense fallback={<ArticleListSkeleton count={12} />}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>

          {articles.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">{t('noResults')}</p>
            </div>
          )}
        </Suspense>

        {/* Pagination */}
        {articles.length > 0 && (
          <Pagination
            currentPage={page}
            hasMore={articles.length === 12}
            basePath={`/${locale}/viden`}
            searchParams={searchParams}
            locale={locale}
          />
        )}
      </div>
    </main>
  );
}
