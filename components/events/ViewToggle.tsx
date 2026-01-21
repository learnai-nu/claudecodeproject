'use client';

import { List, Calendar } from 'lucide-react';

interface ViewToggleProps {
  view: 'list' | 'calendar';
  onViewChange: (view: 'list' | 'calendar') => void;
  locale: 'da' | 'en';
}

export function ViewToggle({ view, onViewChange, locale }: ViewToggleProps) {
  return (
    <div className="flex rounded-lg bg-bg-card border border-white/10 p-1" role="group" aria-label={locale === 'da' ? 'Visningstype' : 'View type'}>
      <button
        onClick={() => onViewChange('list')}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium
                   transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary
                   ${view === 'list'
                     ? 'bg-accent-primary text-white'
                     : 'text-text-muted hover:text-text-body'}`}
        aria-pressed={view === 'list'}
      >
        <List className="w-4 h-4" />
        {locale === 'da' ? 'Liste' : 'List'}
      </button>
      <button
        onClick={() => onViewChange('calendar')}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium
                   transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary
                   ${view === 'calendar'
                     ? 'bg-accent-primary text-white'
                     : 'text-text-muted hover:text-text-body'}`}
        aria-pressed={view === 'calendar'}
      >
        <Calendar className="w-4 h-4" />
        {locale === 'da' ? 'Kalender' : 'Calendar'}
      </button>
    </div>
  );
}
