import { getUpcomingEvents } from '@/lib/services/events';
import { EventsPageClient } from '@/components/events/EventsPageClient';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: {
    eventType?: string;
    locationType?: string;
  };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'events' });
  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function EventsPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('events');

  const events = await getUpcomingEvents(locale, {
    eventType: searchParams.eventType,
    locationType: searchParams.locationType,
  });

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {t('title')}
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </header>

        {/* Client Component for interactivity */}
        <EventsPageClient
          locale={locale}
          initialEvents={events}
          initialFilters={searchParams}
        />
      </div>
    </main>
  );
}
