import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  hasMore: boolean;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
  locale?: 'da' | 'en';
}

export function Pagination({
  currentPage,
  hasMore,
  basePath,
  searchParams = {},
  locale = 'da'
}: PaginationProps) {
  const buildUrl = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== 'page') params.set(key, value);
    });
    if (page > 1) params.set('page', String(page));
    const queryString = params.toString();
    return `${basePath}${queryString ? `?${queryString}` : ''}`;
  };

  const prevLabel = locale === 'da' ? 'Forrige' : 'Previous';
  const nextLabel = locale === 'da' ? 'Næste' : 'Next';
  const pageLabel = locale === 'da' ? 'Side' : 'Page';

  return (
    <nav
      className="flex items-center justify-center gap-4 mt-12"
      aria-label="Pagination"
    >
      {currentPage > 1 ? (
        <Link
          href={buildUrl(currentPage - 1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-bg-card hover:bg-bg-hover transition-colors
                    text-text-body border border-white/10
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label={locale === 'da' ? 'Forrige side' : 'Previous page'}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{prevLabel}</span>
        </Link>
      ) : (
        <span className="flex items-center gap-2 px-4 py-2 rounded-lg
                        bg-bg-card text-text-muted cursor-not-allowed opacity-50
                        border border-white/10">
          <ChevronLeft className="w-4 h-4" />
          <span>{prevLabel}</span>
        </span>
      )}

      <span className="text-text-secondary">
        {pageLabel} {currentPage}
      </span>

      {hasMore ? (
        <Link
          href={buildUrl(currentPage + 1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-bg-card hover:bg-bg-hover transition-colors
                    text-text-body border border-white/10
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label={locale === 'da' ? 'Næste side' : 'Next page'}
        >
          <span>{nextLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center gap-2 px-4 py-2 rounded-lg
                        bg-bg-card text-text-muted cursor-not-allowed opacity-50
                        border border-white/10">
          <span>{nextLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
