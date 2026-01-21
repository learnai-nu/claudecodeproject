'use client';

import { useState } from 'react';
import { EventCard } from '@/components/events/EventCard';
import { EventFilters } from '@/components/events/EventFilters';
import { EventCalendarView } from '@/components/events/EventCalendarView';
import { Event } from '@/lib/types';
import { Locale } from '@/i18n.config';

interface EventsPageClientProps {
  locale: Locale;
  initialEvents: Event[];
  initialFilters: {
    eventType?: string;
    locationType?: string;
  };
}

export function EventsPageClient({ locale, initialEvents, initialFilters }: EventsPageClientProps) {
  const [view, setView] = useState<'list' | 'calendar'>('list');

  return (
    <>
      {/* Filters */}
      <EventFilters
        currentFilters={initialFilters}
        locale={locale}
        resultCount={initialEvents.length}
        view={view}
        onViewChange={setView}
      />

      {/* Events Display */}
      {view === 'list' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {initialEvents.map((event) => (
            <EventCard key={event.id} event={event} locale={locale} />
          ))}
        </div>
      ) : (
        <EventCalendarView events={initialEvents} locale={locale} />
      )}

      {initialEvents.length === 0 && (
        <div className="text-center py-12">
          <p className="text-text-secondary">
            {locale === 'da' ? 'Ingen kommende events' : 'No upcoming events'}
          </p>
        </div>
      )}
    </>
  );
}
