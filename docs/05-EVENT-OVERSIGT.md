# GOOGLE AI STUDIO PROMPT 5: Event Oversigt
## Version 3.0 - Firebase/Firestore Edition

Udvid Learnai.nu projektet med en Event Oversigt.

---

## PROMPT

Udvid Learnai.nu projektet med en Event Oversigt der viser kommende AI-relaterede events.

**VIGTIGT:** Alle sider og queries skal respektere den aktive locale fra URL'en (`/[locale]/events`).

---

## 🗄️ FIRESTORE COLLECTIONS

### Collection: `events`
```typescript
interface EventDoc {
  // Basis info
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;           // Markdown
  
  // Tidspunkt
  eventDate: Timestamp;
  timeStart: string;                 // '09:00'
  timeEnd: string | null;            // '17:00'
  timezone: string;                  // 'Europe/Copenhagen'
  
  // Type og format
  eventType: 'konference' | 'webinar' | 'workshop' | 'meetup' | 'kursus' | 'netværk';
  locationType: 'fysisk' | 'online' | 'hybrid';
  
  // Lokation (fysisk)
  locationName: string | null;
  locationAddress: string | null;
  locationCity: string | null;
  locationCountry: string | null;
  
  // Online
  onlineUrl: string | null;
  
  // Benefits
  benefits: string[];
  
  // Pris og tilmelding
  price: number | null;
  priceCurrency: string;
  priceNote: string | null;
  isFree: boolean;
  spotsTotal: number | null;
  spotsLeft: number | null;
  registrationUrl: string;
  registrationDeadline: Timestamp | null;
  
  // Arrangør
  organizer: string;
  organizerUrl: string | null;
  
  // Talere
  speakers: Array<{
    name: string;
    title: string;
    company: string;
    bioDa: string;
    bioEn: string;
    imageUrl: string | null;
  }>;
  
  // Niveau
  level: 'begynder' | 'øvet' | 'ekspert' | 'alle';
  
  // Billede
  imageUrl: string | null;
  imageAlt: string | null;
  
  // Locale
  locale: 'da' | 'en';
  translationOf: string | null;
  
  // Publicering
  published: boolean;
  featured: boolean;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

## 📦 EVENT SERVICE (lib/services/events.ts)

```typescript
import { 
  collection, query, where, orderBy, limit, getDocs, Timestamp 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Locale } from '@/i18n.config';

export interface Event {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  eventDate: Date;
  timeStart: string;
  timeEnd: string | null;
  timezone: string;
  eventType: string;
  locationType: string;
  locationName: string | null;
  locationAddress: string | null;
  locationCity: string | null;
  locationCountry: string | null;
  onlineUrl: string | null;
  benefits: string[];
  price: number | null;
  priceCurrency: string;
  priceNote: string | null;
  isFree: boolean;
  spotsTotal: number | null;
  spotsLeft: number | null;
  registrationUrl: string;
  registrationDeadline: Date | null;
  organizer: string;
  organizerUrl: string | null;
  speakers: Array<{
    name: string;
    title: string;
    company: string;
    bioDa: string;
    bioEn: string;
    imageUrl: string | null;
  }>;
  level: string;
  imageUrl: string | null;
  imageAlt: string | null;
  locale: Locale;
  published: boolean;
  featured: boolean;
}

export async function getUpcomingEvents(
  locale: Locale,
  options: {
    eventType?: string;
    locationType?: string;
    limit?: number;
  } = {}
): Promise<Event[]> {
  const eventsRef = collection(db, 'events');
  const now = Timestamp.now();
  
  let constraints: any[] = [
    where('locale', '==', locale),
    where('published', '==', true),
    where('eventDate', '>=', now),
  ];
  
  if (options.eventType) {
    constraints.push(where('eventType', '==', options.eventType));
  }
  
  if (options.locationType) {
    constraints.push(where('locationType', '==', options.locationType));
  }
  
  constraints.push(orderBy('eventDate', 'asc'));
  constraints.push(limit(options.limit || 50));
  
  const q = query(eventsRef, ...constraints);
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    eventDate: doc.data().eventDate?.toDate(),
    registrationDeadline: doc.data().registrationDeadline?.toDate(),
  })) as Event[];
}

export async function getEventBySlug(locale: Locale, slug: string): Promise<Event | null> {
  const eventsRef = collection(db, 'events');
  const q = query(
    eventsRef,
    where('slug', '==', slug),
    where('locale', '==', locale),
    where('published', '==', true),
    limit(1)
  );
  
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
    eventDate: doc.data().eventDate?.toDate(),
    registrationDeadline: doc.data().registrationDeadline?.toDate(),
  } as Event;
}

// Generate calendar URLs
export function generateGoogleCalendarUrl(event: Event): string {
  const startDate = event.eventDate.toISOString().replace(/-|:|\.\d+/g, '');
  const endDate = event.timeEnd 
    ? new Date(event.eventDate.getTime() + 3600000).toISOString().replace(/-|:|\.\d+/g, '')
    : startDate;
  
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${startDate}/${endDate}`,
    details: event.shortDescription,
    location: event.locationType === 'online' 
      ? event.onlineUrl || '' 
      : `${event.locationName}, ${event.locationAddress}, ${event.locationCity}`,
  });
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateICSFile(event: Event): string {
  const startDate = event.eventDate.toISOString().replace(/-|:|\.\d+/g, '').slice(0, 15) + 'Z';
  
  return `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${startDate}
SUMMARY:${event.title}
DESCRIPTION:${event.shortDescription}
LOCATION:${event.locationType === 'online' ? 'Online' : event.locationName}
URL:${event.registrationUrl}
END:VEVENT
END:VCALENDAR`;
}
```

---

## 🧩 SPOTS INDICATOR COMPONENT

```tsx
// components/events/SpotsIndicator.tsx
interface SpotsIndicatorProps {
  spotsLeft: number | null;
  spotsTotal: number | null;
  locale: 'da' | 'en';
}

export function SpotsIndicator({ spotsLeft, spotsTotal, locale }: SpotsIndicatorProps) {
  if (spotsLeft === null) return null;
  
  const getColorClass = () => {
    if (spotsLeft === 0) return 'text-red-500 bg-red-500/20';
    if (spotsLeft <= 5) return 'text-red-400 bg-red-400/20';
    if (spotsLeft <= 10) return 'text-yellow-400 bg-yellow-400/20';
    return 'text-green-400 bg-green-400/20';
  };

  const getText = () => {
    if (spotsLeft === 0) {
      return locale === 'da' ? 'Udsolgt' : 'Sold out';
    }
    return locale === 'da' 
      ? `${spotsLeft} pladser tilbage`
      : `${spotsLeft} spots left`;
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium
                     ${getColorClass()}`}>
      {getText()}
    </span>
  );
}
```

---

## 🧩 EVENT CARD

```tsx
// components/events/EventCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Monitor, Clock, Users } from 'lucide-react';
import { SpotsIndicator } from './SpotsIndicator';
import { Event } from '@/lib/services/events';

interface EventCardProps {
  event: Event;
  locale: 'da' | 'en';
}

const eventTypeLabels = {
  konference: { da: 'Konference', en: 'Conference' },
  webinar: { da: 'Webinar', en: 'Webinar' },
  workshop: { da: 'Workshop', en: 'Workshop' },
  meetup: { da: 'Meetup', en: 'Meetup' },
  kursus: { da: 'Kursus', en: 'Course' },
  netværk: { da: 'Netværk', en: 'Networking' },
};

export function EventCard({ event, locale }: EventCardProps) {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  };

  const formatPrice = () => {
    if (event.isFree) return locale === 'da' ? 'Gratis' : 'Free';
    if (event.price === null) return null;
    return `${event.price.toLocaleString(locale)} ${event.priceCurrency}`;
  };

  return (
    <Link
      href={`/${locale}/events/${event.slug}`}
      className="group block bg-bg-card rounded-xl border border-white/10 overflow-hidden
                hover:border-white/20 transition-all duration-300
                focus:outline-none focus:ring-2 focus:ring-accent-primary"
    >
      {/* Image */}
      <div className="relative aspect-video bg-bg-hover">
        {event.imageUrl ? (
          <Image
            src={event.imageUrl}
            alt={event.imageAlt || event.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20">
            <Calendar className="w-12 h-12 text-accent-primary" />
          </div>
        )}
        
        {/* Date badge */}
        <div className="absolute top-4 left-4 px-3 py-2 rounded-lg bg-bg-primary/90 backdrop-blur text-center">
          <div className="text-2xl font-bold text-text-heading">
            {event.eventDate.getDate()}
          </div>
          <div className="text-xs text-text-muted uppercase">
            {event.eventDate.toLocaleDateString(locale, { month: 'short' })}
          </div>
        </div>

        {/* Event type badge */}
        <div className="absolute top-4 right-4 px-2 py-1 rounded text-xs font-medium
                       bg-category-events/90 text-white">
          {eventTypeLabels[event.eventType as keyof typeof eventTypeLabels]?.[locale]}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="font-semibold text-text-heading line-clamp-2 mb-2
                      group-hover:text-accent-primary transition-colors">
          {event.title}
        </h3>
        
        <p className="text-sm text-text-secondary line-clamp-2 mb-4">
          {event.shortDescription}
        </p>

        {/* Meta */}
        <div className="space-y-2 text-sm text-text-muted">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{event.timeStart}{event.timeEnd && ` - ${event.timeEnd}`}</span>
          </div>
          
          <div className="flex items-center gap-2">
            {event.locationType === 'online' ? (
              <>
                <Monitor className="w-4 h-4" />
                <span>Online</span>
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4" />
                <span>{event.locationCity || event.locationName}</span>
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
          <SpotsIndicator 
            spotsLeft={event.spotsLeft} 
            spotsTotal={event.spotsTotal}
            locale={locale}
          />
          
          {formatPrice() && (
            <span className="text-sm font-semibold text-text-heading">
              {formatPrice()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
```

---

## 🧩 VIEW TOGGLE (LISTE/KALENDER)

```tsx
// components/events/ViewToggle.tsx
'use client';

import { List, Calendar } from 'lucide-react';

interface ViewToggleProps {
  view: 'list' | 'calendar';
  onViewChange: (view: 'list' | 'calendar') => void;
  locale: 'da' | 'en';
}

export function ViewToggle({ view, onViewChange, locale }: ViewToggleProps) {
  return (
    <div className="flex rounded-lg bg-bg-card border border-white/10 p-1">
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
```

---

## 🧩 ADD TO CALENDAR BUTTONS

```tsx
// components/events/AddToCalendar.tsx
'use client';

import { Calendar, Download } from 'lucide-react';
import { Event, generateGoogleCalendarUrl, generateICSFile } from '@/lib/services/events';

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
```

---

## 📝 I18N TILFØJELSER

```json
// da.json
{
  "events": {
    "title": "Events",
    "subtitle": "Find AI-events, workshops og konferencer",
    "upcoming": "Kommende events",
    "noEvents": "Ingen kommende events",
    "spotsLeft": "{count} pladser tilbage",
    "soldOut": "Udsolgt",
    "register": "Tilmeld dig",
    "addToCalendar": "Tilføj til kalender",
    "speakers": "Talere",
    "program": "Program",
    "practicalInfo": "Praktisk information"
  }
}

// en.json
{
  "events": {
    "title": "Events",
    "subtitle": "Find AI events, workshops and conferences",
    "upcoming": "Upcoming events",
    "noEvents": "No upcoming events",
    "spotsLeft": "{count} spots left",
    "soldOut": "Sold out",
    "register": "Register",
    "addToCalendar": "Add to calendar",
    "speakers": "Speakers",
    "program": "Program",
    "practicalInfo": "Practical information"
  }
}
```

---

## ✅ KRAV

1. ✅ View toggle (Liste ↔ Kalender)
2. ✅ Spots indicator med farvekodning
3. ✅ Google Calendar URL generator
4. ✅ ICS fil download
5. ✅ Progressive disclosure for filtre
6. ✅ ARIA live regions
7. ✅ Skeleton loaders
8. ✅ Fokus states

Implementer dette med Firebase Firestore som database.
