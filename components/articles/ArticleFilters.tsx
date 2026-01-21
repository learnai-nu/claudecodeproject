'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

interface ArticleFiltersProps {
  categories: string[];
  currentCategory?: string;
  basePath: string;
}

export function ArticleFilters({ categories, currentCategory, basePath }: ArticleFiltersProps) {
  const router = useRouter();

  const handleCategoryChange = (category: string) => {
    if (category === '') {
      router.push(basePath);
    } else {
      router.push(`${basePath}?category=${encodeURIComponent(category)}`);
    }
  };

  return (
    <div className="flex flex-wrap gap-4">
      <div className="relative">
        <select
          value={currentCategory || ''}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="appearance-none bg-bg-card border border-white/10 rounded-lg
                    px-4 py-2 pr-10 text-text-body
                    focus:outline-none focus:ring-2 focus:ring-accent-primary
                    hover:bg-bg-hover transition-colors cursor-pointer"
          aria-label="Vælg kategori"
        >
          <option value="">Alle kategorier</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <ChevronDown
          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
