import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getEventBySlug, getRelatedEvents } from '@/lib/services/events';
import { EventCard } from '@/components/events/EventCard';
import { AddToCalendar } from '@/components/events/AddToCalendar';
import { SpotsIndicator } from '@/components/events/SpotsIndicator';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import {
  Calendar,
  Clock,
  MapPin,
  Monitor,
  Users,
  ExternalLink,
  CheckCircle,
  Building,
  Globe
} from 'lucide-react';

interface Props {
  params: { locale: Locale; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: Props) {
  const event = await getEventBySlug(locale, slug);
  if (!event) return {};

  return {
    title: event.title,
    description: event.shortDescription,
    openGraph: {
      title: event.title,
      description: event.shortDescription,
      images: event.imageUrl ? [event.imageUrl] : [],
    },
  };
}

const eventTypeLabels = {
  konference: { da: 'Konference', en: 'Conference' },
  webinar: { da: 'Webinar', en: 'Webinar' },
  workshop: { da: 'Workshop', en: 'Workshop' },
  meetup: { da: 'Meetup', en: 'Meetup' },
  kursus: { da: 'Kursus', en: 'Course' },
  netværk: { da: 'Netværk', en: 'Networking' },
};

const levelLabels = {
  begynder: { da: 'Begynder', en: 'Beginner' },
  øvet: { da: 'Øvet', en: 'Intermediate' },
  ekspert: { da: 'Ekspert', en: 'Expert' },
  alle: { da: 'Alle niveauer', en: 'All levels' },
};

export default async function EventDetailPage({ params: { locale, slug } }: Props) {
  const t = await getTranslations('events');
  const event = await getEventBySlug(locale, slug);

  if (!event) {
    notFound();
  }

  const relatedEvents = await getRelatedEvents(locale, event, 3);

  const formatPrice = () => {
    if (event.isFree) return locale === 'da' ? 'Gratis' : 'Free';
    if (event.price === null) return locale === 'da' ? 'Kontakt for pris' : 'Contact for price';
    const price = `${event.price.toLocaleString(locale)} ${event.priceCurrency}`;
    return event.priceNote ? `${price} (${event.priceNote})` : price;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero */}
      <div className="relative bg-bg-card border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left: Event Info */}
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-category-events text-white">
                  {eventTypeLabels[event.eventType as keyof typeof eventTypeLabels]?.[locale] || event.eventType}
                </span>
                <SpotsIndicator
                  spotsLeft={event.spotsLeft}
                  spotsTotal={event.spotsTotal}
                  locale={locale}
                />
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
                {event.title}
              </h1>

              <p className="text-lg text-text-secondary mb-6">
                {event.shortDescription}
              </p>

              {/* Date and Time */}
              <div className="flex flex-wrap gap-4 text-sm text-text-muted mb-6">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {formatDate(event.eventDate)}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {event.timeStart}{event.timeEnd && ` - ${event.timeEnd}`}
                </span>
              </div>

              {/* Location */}
              <div className="flex items-start gap-2 text-text-muted mb-6">
                {event.locationType === 'online' ? (
                  <>
                    <Monitor className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>Online</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>
                      {[event.locationName, event.locationAddress, event.locationCity].filter(Boolean).join(', ')}
                    </span>
                  </>
                )}
              </div>

              {/* Price and CTA */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div>
                  <div className="text-3xl font-bold text-text-heading">
                    {formatPrice()}
                  </div>
                </div>
                {event.spotsLeft !== 0 && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-6 py-3 rounded-lg
                              bg-accent-primary text-white font-medium
                              hover:bg-accent-primary/80 transition-colors
                              focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-card"
                  >
                    {t('register')}
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              {/* Add to Calendar */}
              <div>
                <p className="text-sm text-text-muted mb-2">{t('addToCalendar')}</p>
                <AddToCalendar event={event} locale={locale} />
              </div>
            </div>

            {/* Right: Image */}
            <div className="relative aspect-video rounded-xl overflow-hidden bg-bg-hover">
              {event.imageUrl ? (
                <Image
                  src={event.imageUrl}
                  alt={event.imageAlt || event.title}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20">
                  <Calendar className="w-16 h-16 text-accent-primary opacity-50" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Benefits */}
            {event.benefits.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold text-text-heading mb-6">
                  {locale === 'da' ? 'Det får du ud af eventet' : 'What you\'ll get'}
                </h2>
                <ul className="space-y-3">
                  {event.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent-primary flex-shrink-0 mt-0.5" />
                      <span className="text-text-body">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Full Description */}
            <section>
              <h2 className="text-2xl font-semibold text-text-heading mb-6">
                {locale === 'da' ? 'Om eventet' : 'About the event'}
              </h2>
              <div className="prose prose-invert max-w-none">
                <MarkdownRenderer content={event.fullDescription} />
              </div>
            </section>

            {/* Speakers */}
            {event.speakers && event.speakers.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold text-text-heading mb-6">
                  {t('speakers')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {event.speakers.map((speaker, index) => (
                    <div key={index} className="bg-bg-card rounded-xl border border-white/10 p-6">
                      <div className="flex items-start gap-4">
                        {speaker.imageUrl ? (
                          <Image
                            src={speaker.imageUrl}
                            alt={speaker.name}
                            width={64}
                            height={64}
                            className="rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-bg-hover flex items-center justify-center">
                            <Users className="w-8 h-8 text-text-muted" />
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-text-heading">{speaker.name}</h3>
                          <p className="text-sm text-text-muted">{speaker.title}</p>
                          <p className="text-sm text-accent-primary">{speaker.company}</p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm text-text-secondary">
                        {locale === 'da' ? speaker.bioDa : speaker.bioEn}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Practical Info */}
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-text-heading mb-4">
                {t('practicalInfo')}
              </h3>
              <dl className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Dato' : 'Date'}</dt>
                    <dd className="text-text-body">{formatDate(event.eventDate)}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Tidspunkt' : 'Time'}</dt>
                    <dd className="text-text-body">{event.timeStart}{event.timeEnd && ` - ${event.timeEnd}`}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  {event.locationType === 'online' ? (
                    <Monitor className="w-5 h-5 text-text-muted flex-shrink-0" />
                  ) : (
                    <MapPin className="w-5 h-5 text-text-muted flex-shrink-0" />
                  )}
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Lokation' : 'Location'}</dt>
                    <dd className="text-text-body">
                      {event.locationType === 'online'
                        ? 'Online'
                        : [event.locationName, event.locationCity].filter(Boolean).join(', ')}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Niveau' : 'Level'}</dt>
                    <dd className="text-text-body">
                      {levelLabels[event.level as keyof typeof levelLabels]?.[locale] || event.level}
                    </dd>
                  </div>
                </div>
                {event.registrationDeadline && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                    <div>
                      <dt className="text-xs text-text-muted">{locale === 'da' ? 'Tilmeldingsfrist' : 'Registration deadline'}</dt>
                      <dd className="text-yellow-400">
                        {event.registrationDeadline.toLocaleDateString(locale, {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {/* Organizer Info */}
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-text-heading mb-4">
                {locale === 'da' ? 'Arrangør' : 'Organizer'}
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-bg-hover flex items-center justify-center">
                  <Building className="w-5 h-5 text-text-muted" />
                </div>
                <div>
                  <div className="font-medium text-text-heading">{event.organizer}</div>
                </div>
              </div>
              {event.organizerUrl && (
                <a
                  href={event.organizerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-accent-primary hover:underline"
                >
                  <Globe className="w-4 h-4" />
                  {locale === 'da' ? 'Besøg hjemmeside' : 'Visit website'}
                </a>
              )}
            </div>

            {/* CTA */}
            {event.spotsLeft !== 0 && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full px-6 py-3 rounded-lg
                          bg-accent-primary text-white font-medium
                          hover:bg-accent-primary/80 transition-colors
                          focus:outline-none focus:ring-2 focus:ring-accent-primary"
              >
                {t('register')}
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <section className="bg-bg-card py-12 px-4 border-t border-white/10">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {locale === 'da' ? 'Andre kommende events' : 'Other upcoming events'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedEvents.map((related) => (
                <EventCard key={related.id} event={related} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
