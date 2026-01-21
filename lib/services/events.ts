import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  Timestamp,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Event } from '@/lib/types';
import { Locale } from '@/i18n.config';

function docToEvent(docSnapshot: QueryDocumentSnapshot): Event {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    title: data.title,
    slug: data.slug,
    shortDescription: data.shortDescription,
    fullDescription: data.fullDescription,
    eventDate: data.eventDate?.toDate(),
    timeStart: data.timeStart,
    timeEnd: data.timeEnd,
    timezone: data.timezone || 'Europe/Copenhagen',
    eventType: data.eventType,
    locationType: data.locationType,
    locationName: data.locationName,
    locationAddress: data.locationAddress,
    locationCity: data.locationCity,
    locationCountry: data.locationCountry,
    onlineUrl: data.onlineUrl,
    benefits: data.benefits || [],
    price: data.price,
    priceCurrency: data.priceCurrency || 'DKK',
    priceNote: data.priceNote,
    isFree: data.isFree || false,
    spotsTotal: data.spotsTotal,
    spotsLeft: data.spotsLeft,
    registrationUrl: data.registrationUrl,
    registrationDeadline: data.registrationDeadline?.toDate() || null,
    organizer: data.organizer,
    organizerUrl: data.organizerUrl,
    speakers: data.speakers || [],
    level: data.level,
    imageUrl: data.imageUrl,
    imageAlt: data.imageAlt,
    locale: data.locale,
    translationOf: data.translationOf,
    published: data.published,
    featured: data.featured || false,
  };
}

// Get upcoming events
export async function getUpcomingEvents(
  locale: Locale,
  options: {
    eventType?: string;
    locationType?: string;
    limit?: number;
  } = {}
): Promise<Event[]> {
  if (!isFirebaseConfigured || !db) return [];
  const eventsRef = collection(db, 'events');
  const now = Timestamp.now();

  const constraints: Parameters<typeof query>[1][] = [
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

  return snapshot.docs.map(docToEvent);
}

// Get event by slug
export async function getEventBySlug(locale: Locale, slug: string): Promise<Event | null> {
  if (!isFirebaseConfigured || !db) return null;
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

  return docToEvent(snapshot.docs[0]);
}

// Get related events
export async function getRelatedEvents(
  locale: Locale,
  event: Event,
  count: number = 3
): Promise<Event[]> {
  if (!isFirebaseConfigured || !db) return [];
  const eventsRef = collection(db, 'events');
  const now = Timestamp.now();

  const q = query(
    eventsRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('eventDate', '>=', now),
    orderBy('eventDate', 'asc'),
    limit(count + 1)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToEvent)
    .filter(e => e.id !== event.id)
    .slice(0, count);
}

// Get featured events
export async function getFeaturedEvents(locale: Locale, count: number = 3): Promise<Event[]> {
  if (!isFirebaseConfigured || !db) return [];
  const eventsRef = collection(db, 'events');
  const now = Timestamp.now();

  const q = query(
    eventsRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('featured', '==', true),
    where('eventDate', '>=', now),
    orderBy('eventDate', 'asc'),
    limit(count)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToEvent);
}

// Generate Google Calendar URL
export function generateGoogleCalendarUrl(event: Event): string {
  const formatDate = (date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const d = new Date(date);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString().replace(/-|:|\.\d+/g, '').slice(0, 15) + 'Z';
  };

  const startDate = formatDate(event.eventDate, event.timeStart);
  const endDate = event.timeEnd
    ? formatDate(event.eventDate, event.timeEnd)
    : formatDate(event.eventDate, event.timeStart.split(':').map((v, i) => i === 0 ? String(Number(v) + 1).padStart(2, '0') : v).join(':'));

  const location = event.locationType === 'online'
    ? event.onlineUrl || 'Online'
    : [event.locationName, event.locationAddress, event.locationCity].filter(Boolean).join(', ');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${startDate}/${endDate}`,
    details: event.shortDescription,
    location: location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// Generate ICS file content
export function generateICSFile(event: Event): string {
  const formatDate = (date: Date, time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const d = new Date(date);
    d.setHours(hours, minutes, 0, 0);
    return d.toISOString().replace(/-|:|\.\d+/g, '').slice(0, 15) + 'Z';
  };

  const startDate = formatDate(event.eventDate, event.timeStart);
  const endDate = event.timeEnd
    ? formatDate(event.eventDate, event.timeEnd)
    : formatDate(event.eventDate, event.timeStart.split(':').map((v, i) => i === 0 ? String(Number(v) + 1).padStart(2, '0') : v).join(':'));

  const location = event.locationType === 'online'
    ? 'Online'
    : [event.locationName, event.locationAddress, event.locationCity].filter(Boolean).join(', ');

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Learnai.nu//Events//DA
BEGIN:VEVENT
DTSTART:${startDate}
DTEND:${endDate}
SUMMARY:${event.title}
DESCRIPTION:${event.shortDescription.replace(/\n/g, '\\n')}
LOCATION:${location}
URL:${event.registrationUrl}
END:VEVENT
END:VCALENDAR`;
}
