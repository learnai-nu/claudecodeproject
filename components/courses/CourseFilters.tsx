'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, ChevronDown, X, SlidersHorizontal } from 'lucide-react';

interface CourseFiltersProps {
  categories: string[];
  currentFilters: {
    category?: string;
    level?: string;
    format?: string;
    industry?: string;
    priceMax?: string;
    search?: string;
  };
  locale: string;
  resultCount: number;
}

const levels = [
  { value: 'begynder', da: 'Begynder', en: 'Beginner' },
  { value: 'øvet', da: 'Øvet', en: 'Intermediate' },
  { value: 'ekspert', da: 'Ekspert', en: 'Expert' },
  { value: 'alle', da: 'Alle niveauer', en: 'All levels' },
];

const formats = [
  { value: 'online', da: 'Online', en: 'Online' },
  { value: 'fysisk', da: 'Fysisk', en: 'In-person' },
  { value: 'hybrid', da: 'Hybrid', en: 'Hybrid' },
  { value: 'selvstudium', da: 'Selvstudium', en: 'Self-paced' },
];

const industries = [
  { value: 'alle', da: 'Alle brancher', en: 'All industries' },
  { value: 'it-tech', da: 'IT & Tech', en: 'IT & Tech' },
  { value: 'finans', da: 'Finans', en: 'Finance' },
  { value: 'marketing', da: 'Marketing', en: 'Marketing' },
  { value: 'hr', da: 'HR', en: 'HR' },
  { value: 'offentlig', da: 'Offentlig sektor', en: 'Public sector' },
];

export function CourseFilters({ categories, currentFilters, locale, resultCount }: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchValue, setSearchValue] = useState(currentFilters.search || '');
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/${locale}/kurser?${params.toString()}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);

    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      updateFilter('search', value || null);
    }, 300);

    setSearchTimeout(timeout);
  };

  const clearAllFilters = () => {
    router.push(`/${locale}/kurser`);
    setSearchValue('');
  };

  // Build active filters for chips
  const activeFilters = Object.entries(currentFilters)
    .filter(([key, value]) => value && key !== 'search')
    .map(([key, value]) => {
      let label = value as string;
      if (key === 'level') {
        label = levels.find(l => l.value === value)?.[locale as 'da' | 'en'] || value;
      } else if (key === 'format') {
        label = formats.find(f => f.value === value)?.[locale as 'da' | 'en'] || value;
      } else if (key === 'industry') {
        label = industries.find(i => i.value === value)?.[locale as 'da' | 'en'] || value;
      }
      return { key, value: value as string, label };
    });

  return (
    <div className="mb-8 space-y-4">
      {/* Primary Filters Row */}
      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="search"
            value={searchValue}
            onChange={handleSearchChange}
            placeholder={locale === 'da' ? 'Søg kurser...' : 'Search courses...'}
            className="w-full pl-10 pr-4 py-2 bg-bg-card border border-white/10 rounded-lg
                      text-text-body placeholder-text-muted
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          />
        </div>

        {/* Category (Primary) */}
        <FilterSelect
          value={currentFilters.category || ''}
          onChange={(v) => updateFilter('category', v || null)}
          options={[
            { value: '', label: locale === 'da' ? 'Alle kategorier' : 'All categories' },
            ...categories.map(c => ({ value: c, label: c }))
          ]}
        />

        {/* Level (Primary) */}
        <FilterSelect
          value={currentFilters.level || ''}
          onChange={(v) => updateFilter('level', v || null)}
          options={[
            { value: '', label: locale === 'da' ? 'Alle niveauer' : 'All levels' },
            ...levels.map(l => ({ value: l.value, label: l[locale as 'da' | 'en'] }))
          ]}
        />

        {/* More Filters Button */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors
                     focus:outline-none focus:ring-2 focus:ring-accent-primary
                     ${showAdvanced
                       ? 'bg-accent-primary/20 border-accent-primary text-accent-primary'
                       : 'bg-bg-card border-white/10 text-text-body hover:bg-bg-hover'}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {locale === 'da' ? 'Flere filtre' : 'More filters'}
        </button>
      </div>

      {/* Advanced Filters (Collapsible) */}
      {showAdvanced && (
        <div className="flex flex-wrap gap-4 p-4 bg-bg-card rounded-lg border border-white/10">
          {/* Industry */}
          <FilterSelect
            value={currentFilters.industry || ''}
            onChange={(v) => updateFilter('industry', v || null)}
            options={industries.map(i => ({ value: i.value, label: i[locale as 'da' | 'en'] }))}
            label={locale === 'da' ? 'Branche' : 'Industry'}
          />

          {/* Format */}
          <FilterSelect
            value={currentFilters.format || ''}
            onChange={(v) => updateFilter('format', v || null)}
            options={[
              { value: '', label: locale === 'da' ? 'Alle formater' : 'All formats' },
              ...formats.map(f => ({ value: f.value, label: f[locale as 'da' | 'en'] }))
            ]}
            label={locale === 'da' ? 'Format' : 'Format'}
          />

          {/* Price Range */}
          <div>
            <label className="block text-xs text-text-muted mb-1">
              {locale === 'da' ? 'Max pris (DKK)' : 'Max price (DKK)'}
            </label>
            <input
              type="number"
              value={currentFilters.priceMax || ''}
              onChange={(e) => updateFilter('priceMax', e.target.value || null)}
              placeholder="DKK"
              className="w-32 px-3 py-2 bg-bg-primary border border-white/10 rounded-lg
                        text-text-body focus:outline-none focus:ring-2 focus:ring-accent-primary"
            />
          </div>
        </div>
      )}

      {/* Active Filter Chips + Result Count */}
      <div className="flex flex-wrap items-center gap-2">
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

        {activeFilters.length > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-text-muted hover:text-text-body transition-colors
                      focus:outline-none focus:underline"
          >
            {locale === 'da' ? 'Ryd alle' : 'Clear all'}
          </button>
        )}

        {/* Result Count */}
        <span className="ml-auto text-sm text-text-muted">
          <span className="font-semibold text-text-body">{resultCount}</span>
          {' '}{locale === 'da' ? 'kurser matcher' : 'courses match'}
        </span>
      </div>
    </div>
  );
}

// Helper component for filter selects
function FilterSelect({
  value,
  onChange,
  options,
  label
}: {
  value: string;
  onChange: (v: string) => void;
  options: Array<{ value: string; label: string }>;
  label?: string;
}) {
  return (
    <div>
      {label && <label className="block text-xs text-text-muted mb-1">{label}</label>}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-bg-card border border-white/10 rounded-lg
                    px-4 py-2 pr-10 text-text-body cursor-pointer
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
      </div>
    </div>
  );
}
