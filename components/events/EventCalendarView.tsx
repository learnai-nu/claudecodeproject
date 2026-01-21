'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Event } from '@/lib/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface EventCalendarViewProps {
  events: Event[];
  locale: 'da' | 'en';
}

export function EventCalendarView({ events, locale }: EventCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Get days in month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  // Adjust for Monday start (0 = Monday, 6 = Sunday)
  const startDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  // Group events by date
  const eventsByDate = useMemo(() => {
    const grouped: Record<string, Event[]> = {};
    events.forEach(event => {
      const dateKey = event.eventDate.toISOString().split('T')[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(event);
    });
    return grouped;
  }, [events]);

  const weekDays = locale === 'da'
    ? ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const monthNames = locale === 'da'
    ? ['Januar', 'Februar', 'Marts', 'April', 'Maj', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'December']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const days = [];
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="p-2 min-h-[100px]" />);
  }

  // Add cells for each day of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayEvents = eventsByDate[dateKey] || [];
    const isToday = new Date().toISOString().split('T')[0] === dateKey;

    days.push(
      <div
        key={day}
        className={`p-2 min-h-[100px] border border-white/5 rounded-lg
                   ${isToday ? 'bg-accent-primary/10 border-accent-primary/30' : 'bg-bg-card'}`}
      >
        <div className={`text-sm font-medium mb-1 ${isToday ? 'text-accent-primary' : 'text-text-muted'}`}>
          {day}
        </div>
        <div className="space-y-1">
          {dayEvents.slice(0, 2).map(event => (
            <Link
              key={event.id}
              href={`/${locale}/events/${event.slug}`}
              className="block px-1.5 py-0.5 text-xs rounded bg-category-events/20 text-category-events
                        hover:bg-category-events/30 transition-colors truncate"
            >
              {event.title}
            </Link>
          ))}
          {dayEvents.length > 2 && (
            <div className="text-xs text-text-muted px-1">
              +{dayEvents.length - 2} {locale === 'da' ? 'mere' : 'more'}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={prevMonth}
          className="p-2 rounded-lg hover:bg-bg-hover transition-colors
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label={locale === 'da' ? 'Forrige måned' : 'Previous month'}
        >
          <ChevronLeft className="w-5 h-5 text-text-muted" />
        </button>

        <h2 className="text-xl font-semibold text-text-heading">
          {monthNames[currentMonth]} {currentYear}
        </h2>

        <button
          onClick={nextMonth}
          className="p-2 rounded-lg hover:bg-bg-hover transition-colors
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label={locale === 'da' ? 'Næste måned' : 'Next month'}
        >
          <ChevronRight className="w-5 h-5 text-text-muted" />
        </button>
      </div>

      {/* Week Days Header */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-sm font-medium text-text-muted py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days}
      </div>
    </div>
  );
}
