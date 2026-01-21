'use client';

import { Calendar, Download } from 'lucide-react';
import { generateGoogleCalendarUrl, generateICSFile } from '@/lib/services/events';
import { Event } from '@/lib/types';

interface AddToCalendarProps {
  event: Event;
  locale: 'da' | 'en';
}

export function AddToCalendar({ event, locale }: AddToCalendarProps) {
  const handleDownloadICS = () => {
    const icsContent = generateICSFile(event);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${event.slug}.ics`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={generateGoogleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 px-3 py-2 rounded-lg
                  bg-blue-500/20 text-blue-400 text-sm font-medium
                  hover:bg-blue-500/30 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <Calendar className="w-4 h-4" />
        Google Calendar
      </a>

      <button
        onClick={handleDownloadICS}
        className="flex items-center gap-2 px-3 py-2 rounded-lg
                  bg-white/10 text-text-body text-sm font-medium
                  hover:bg-white/20 transition-colors
                  focus:outline-none focus:ring-2 focus:ring-accent-primary"
      >
        <Download className="w-4 h-4" />
        {locale === 'da' ? 'Download .ics' : 'Download .ics'}
      </button>
    </div>
  );
}
