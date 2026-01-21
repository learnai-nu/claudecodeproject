'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';
import { PromptCategory } from '@/lib/types';

interface PromptFiltersProps {
  categories: PromptCategory[];
  currentCategory?: string;
  currentTool?: string;
  currentDifficulty?: string;
  currentSearch?: string;
  locale: string;
}

const aiTools = ['ChatGPT', 'Claude', 'Gemini', 'Midjourney', 'DALL-E', 'Alle'];
const difficulties = [
  { value: 'begynder', label: { da: 'Begynder', en: 'Beginner' } },
  { value: 'øvet', label: { da: 'Øvet', en: 'Intermediate' } },
  { value: 'ekspert', label: { da: 'Ekspert', en: 'Expert' } },
];

export function PromptFilters({
  categories,
  currentCategory,
  currentTool,
  currentDifficulty,
  currentSearch,
  locale,
}: PromptFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(currentSearch || '');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const updateFilters = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/${locale}/promptbibliotek?${params.toString()}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);

    // Debounce search
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      updateFilters('search', value || null);
    }, 300);

    setSearchTimeout(timeout);
  };

  const clearAllFilters = () => {
    router.push(`/${locale}/promptbibliotek`);
    setSearchValue('');
  };

  const activeFilters = [
    currentCategory && {
      key: 'category',
      value: currentCategory,
      label: categories.find(c => c.slug === currentCategory)?.name || currentCategory
    },
    currentTool && { key: 'tool', value: currentTool, label: currentTool },
    currentDifficulty && {
      key: 'difficulty',
      value: currentDifficulty,
      label: difficulties.find(d => d.value === currentDifficulty)?.label[locale as 'da' | 'en'] || currentDifficulty
    },
  ].filter(Boolean) as Array<{ key: string; value: string; label: string }>;

  return (
    <div className="mb-8 space-y-4">
      {/* Search and Filters Row */}
      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="search"
            value={searchValue}
            onChange={handleSearchChange}
            placeholder={locale === 'da' ? 'Søg prompts...' : 'Search prompts...'}
            className="w-full pl-10 pr-4 py-2 bg-bg-card border border-white/10 rounded-lg
                      text-text-body placeholder-text-muted
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={currentCategory || ''}
            onChange={(e) => updateFilters('category', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle kategorier' : 'All categories'}</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>{cat.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* AI Tool Filter */}
        <div className="relative">
          <select
            value={currentTool || ''}
            onChange={(e) => updateFilters('tool', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle værktøjer' : 'All tools'}</option>
            {aiTools.map((tool) => (
              <option key={tool} value={tool}>{tool}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Difficulty Filter */}
        <div className="relative">
          <select
            value={currentDifficulty || ''}
            onChange={(e) => updateFilters('difficulty', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle niveauer' : 'All levels'}</option>
            {difficulties.map((diff) => (
              <option key={diff.value} value={diff.value}>
                {diff.label[locale as 'da' | 'en']}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => updateFilters(filter.key, null)}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-sm
                        bg-accent-primary/20 text-accent-primary
                        hover:bg-accent-primary/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              {filter.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            onClick={clearAllFilters}
            className="px-3 py-1 rounded-full text-sm text-text-muted
                      hover:text-text-body transition-colors
                      focus:outline-none focus:underline"
          >
            {locale === 'da' ? 'Ryd alle' : 'Clear all'}
          </button>
        </div>
      )}
    </div>
  );
}
