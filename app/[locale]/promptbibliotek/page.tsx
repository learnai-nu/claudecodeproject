import { Suspense } from 'react';
import { getPrompts, getPromptCategories, getFeaturedPrompts } from '@/lib/services/prompts';
import { PromptCard } from '@/components/prompts/PromptCard';
import { PromptFilters } from '@/components/prompts/PromptFilters';
import { PromptCardSkeleton } from '@/components/ui/Skeleton';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: {
    category?: string;
    tool?: string;
    difficulty?: string;
    search?: string;
  };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'prompts' });
  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function PromptLibraryPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('prompts');

  const [prompts, categories, featured] = await Promise.all([
    getPrompts(locale, {
      category: searchParams.category,
      aiTool: searchParams.tool,
      difficulty: searchParams.difficulty,
      search: searchParams.search,
    }),
    getPromptCategories(locale),
    getFeaturedPrompts(locale),
  ]);

  const hasFilters = searchParams.category || searchParams.tool ||
                     searchParams.difficulty || searchParams.search;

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

        {/* Filters */}
        <PromptFilters
          categories={categories}
          currentCategory={searchParams.category}
          currentTool={searchParams.tool}
          currentDifficulty={searchParams.difficulty}
          currentSearch={searchParams.search}
          locale={locale}
        />

        {/* Results count */}
        <div className="mb-6 text-sm text-text-muted">
          {prompts.length} {locale === 'da' ? 'prompts fundet' : 'prompts found'}
        </div>

        {/* Featured section (only when no filters) */}
        {!hasFilters && featured.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold text-text-heading mb-6">
              {t('featured')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </section>
        )}

        {/* All prompts */}
        <Suspense fallback={<PromptListSkeleton />}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>

          {prompts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">{t('noResults')}</p>
            </div>
          )}
        </Suspense>
      </div>
    </main>
  );
}

function PromptListSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <PromptCardSkeleton key={i} />
      ))}
    </div>
  );
}
