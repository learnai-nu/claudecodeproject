'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, X } from 'lucide-react';
import { ViewToggle } from './ViewToggle';

interface EventFiltersProps {
  currentFilters: {
    eventType?: string;
    locationType?: string;
  };
  locale: string;
  resultCount: number;
  view: 'list' | 'calendar';
  onViewChange: (view: 'list' | 'calendar') => void;
}

const eventTypes = [
  { value: 'konference', da: 'Konference', en: 'Conference' },
  { value: 'webinar', da: 'Webinar', en: 'Webinar' },
  { value: 'workshop', da: 'Workshop', en: 'Workshop' },
  { value: 'meetup', da: 'Meetup', en: 'Meetup' },
  { value: 'kursus', da: 'Kursus', en: 'Course' },
  { value: 'netværk', da: 'Netværk', en: 'Networking' },
];

const locationTypes = [
  { value: 'fysisk', da: 'Fysisk', en: 'In-person' },
  { value: 'online', da: 'Online', en: 'Online' },
  { value: 'hybrid', da: 'Hybrid', en: 'Hybrid' },
];

export function EventFilters({
  currentFilters,
  locale,
  resultCount,
  view,
  onViewChange
}: EventFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/${locale}/events?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push(`/${locale}/events`);
  };

  // Build active filters for chips
  const activeFilters = Object.entries(currentFilters)
    .filter(([, value]) => value)
    .map(([key, value]) => {
      let label = value as string;
      if (key === 'eventType') {
        label = eventTypes.find(t => t.value === value)?.[locale as 'da' | 'en'] || value;
      } else if (key === 'locationType') {
        label = locationTypes.find(t => t.value === value)?.[locale as 'da' | 'en'] || value;
      }
      return { key, value: value as string, label };
    });

  return (
    <div className="mb-8 space-y-4">
      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Event Type Filter */}
        <div className="relative">
          <select
            value={currentFilters.eventType || ''}
            onChange={(e) => updateFilter('eventType', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle typer' : 'All types'}</option>
            {eventTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type[locale as 'da' | 'en']}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Location Type Filter */}
        <div className="relative">
          <select
            value={currentFilters.locationType || ''}
            onChange={(e) => updateFilter('locationType', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle formater' : 'All formats'}</option>
            {locationTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type[locale as 'da' | 'en']}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* View Toggle */}
        <div className="ml-auto">
          <ViewToggle view={view} onViewChange={onViewChange} locale={locale as 'da' | 'en'} />
        </div>
      </div>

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
        <span className="ml-auto text-sm text-text-muted" aria-live="polite">
          <span className="font-semibold text-text-body">{resultCount}</span>
          {' '}{locale === 'da' ? 'events' : 'events'}
        </span>
      </div>
    </div>
  );
}
