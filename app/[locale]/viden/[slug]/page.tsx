import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getArticleBySlug, getRelatedArticles, incrementViewCount } from '@/lib/services/articles';
import { ArticleIntro } from '@/components/articles/ArticleIntro';
import { ArticleFAQ } from '@/components/articles/ArticleFAQ';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: Props) {
  const article = await getArticleBySlug(locale, slug);
  if (!article) return {};

  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.intro,
    openGraph: {
      title: article.title,
      description: article.intro,
      images: article.featuredImageUrl ? [article.featuredImageUrl] : [],
    },
  };
}

export default async function KnowledgeArticlePage({ params: { locale, slug } }: Props) {
  const t = await getTranslations('articles');
  const article = await getArticleBySlug(locale, slug);

  if (!article || article.type !== 'viden') {
    notFound();
  }

  // Increment view count (fire and forget)
  incrementViewCount(article.id);

  const relatedArticles = await getRelatedArticles(locale, article, 3);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero Image */}
      {article.featuredImageUrl && (
        <div className="relative w-full h-64 lg:h-96">
          <Image
            src={article.featuredImageUrl}
            alt={article.featuredImageAlt || article.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary to-transparent" />
        </div>
      )}

      <article className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-semibold text-white bg-category-knowledge">
              {locale === 'da' ? 'Viden' : 'Knowledge'}
            </span>
            <time className="text-sm text-text-muted" dateTime={article.publishedAt?.toISOString()}>
              {article.publishedAt?.toLocaleDateString(locale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </time>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {article.title}
          </h1>

          {article.author && (
            <p className="text-text-secondary">
              {locale === 'da' ? 'Af' : 'By'} {article.author}
            </p>
          )}
        </header>

        {/* Intro/Key Points Box */}
        <ArticleIntro intro={article.intro} locale={locale} />

        {/* Content */}
        <div className="prose prose-invert prose-lg max-w-none mt-8">
          <MarkdownRenderer content={article.content} />
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-white/10">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-sm bg-bg-card text-text-secondary
                          border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* FAQ */}
        {article.faq.length > 0 && (
          <ArticleFAQ faq={article.faq} locale={locale} />
        )}
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="bg-bg-card py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {t('relatedArticles')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((related) => (
                <ArticleCard key={related.id} article={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
