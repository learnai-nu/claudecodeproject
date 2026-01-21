'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, X } from 'lucide-react';

interface ResourceFiltersProps {
  languages: string[];
  topics: string[];
  currentLanguage?: string;
  currentTopic?: string;
  currentRating?: string;
  locale: string;
  basePath: string;
}

export function ResourceFilters({
  languages,
  topics,
  currentLanguage,
  currentTopic,
  currentRating,
  locale,
  basePath,
}: ResourceFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${basePath}?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push(basePath);
  };

  const activeFilters = [
    currentLanguage && { key: 'language', label: currentLanguage },
    currentTopic && { key: 'topic', label: currentTopic },
    currentRating && { key: 'rating', label: `${currentRating}+ ★` },
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-4">
        {/* Language filter */}
        <div className="relative">
          <select
            value={currentLanguage || ''}
            onChange={(e) => updateFilter('language', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle sprog' : 'All languages'}</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Topic filter */}
        <div className="relative">
          <select
            value={currentTopic || ''}
            onChange={(e) => updateFilter('topic', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle emner' : 'All topics'}</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Rating filter */}
        <div className="relative">
          <select
            value={currentRating || ''}
            onChange={(e) => updateFilter('rating', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle ratings' : 'All ratings'}</option>
            <option value="5">5 ★</option>
            <option value="4">4+ ★</option>
            <option value="3">3+ ★</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => updateFilter(filter.key, null)}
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
            className="text-sm text-text-muted hover:text-text-body transition-colors
                      focus:outline-none focus:underline"
          >
            {locale === 'da' ? 'Ryd alle' : 'Clear all'}
          </button>
        </div>
      )}
    </div>
  );
}
