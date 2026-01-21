import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Monitor, Clock } from 'lucide-react';
import { SpotsIndicator } from './SpotsIndicator';
import { Event } from '@/lib/types';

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
            <Calendar className="w-12 h-12 text-accent-primary opacity-50" />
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
          {eventTypeLabels[event.eventType as keyof typeof eventTypeLabels]?.[locale] || event.eventType}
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
            <Clock className="w-4 h-4 flex-shrink-0" />
            <span>{event.timeStart}{event.timeEnd && ` - ${event.timeEnd}`}</span>
          </div>

          <div className="flex items-center gap-2">
            {event.locationType === 'online' ? (
              <>
                <Monitor className="w-4 h-4 flex-shrink-0" />
                <span>Online</span>
              </>
            ) : (
              <>
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{event.locationCity || event.locationName}</span>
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
