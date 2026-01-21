import Link from 'next/link';
import Image from 'next/image';
import { Article } from '@/lib/types';

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const typeLabels = {
    nyhed: { da: 'Nyhed', en: 'News' },
    viden: { da: 'Viden', en: 'Knowledge' },
    guide: { da: 'Guide', en: 'Guide' }
  };

  const typeColors = {
    nyhed: 'bg-category-news',
    viden: 'bg-category-knowledge',
    guide: 'bg-category-guides'
  };

  const basePath = {
    nyhed: 'nyheder',
    viden: 'viden',
    guide: 'guides'
  };

  return (
    <article className="group bg-bg-card rounded-xl overflow-hidden border border-white/5
                       hover:border-accent-primary/30 transition-all duration-300
                       hover:shadow-lg hover:shadow-accent-primary/5">
      <Link href={`/${article.locale}/${basePath[article.type]}/${article.slug}`}>
        {/* Image */}
        <div className="relative aspect-video overflow-hidden">
          {article.featuredImageUrl ? (
            <Image
              src={article.featuredImageUrl}
              alt={article.featuredImageAlt || article.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-bg-hover flex items-center justify-center">
              <span className="text-4xl opacity-20">📰</span>
            </div>
          )}

          {/* Type badge */}
          <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold
                          text-white ${typeColors[article.type]}`}>
            {typeLabels[article.type][article.locale]}
          </span>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-lg font-semibold text-text-heading mb-2 line-clamp-2
                        group-hover:text-accent-primary transition-colors">
            {article.title}
          </h3>

          <p className="text-sm text-text-secondary line-clamp-2 mb-4">
            {article.intro}
          </p>

          {/* Meta */}
          <div className="flex items-center gap-3 text-xs text-text-muted">
            {article.publishedAt && (
              <time dateTime={article.publishedAt.toISOString()}>
                {article.publishedAt.toLocaleDateString(article.locale, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </time>
            )}
            {article.category && (
              <>
                <span>•</span>
                <span>{article.category}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
