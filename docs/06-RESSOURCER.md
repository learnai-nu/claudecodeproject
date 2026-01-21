# GOOGLE AI STUDIO PROMPT 6: Lyt, Læs & Se (Ressourcer)
## Version 3.0 - Firebase/Firestore Edition

Udvid Learnai.nu projektet med Ressource-sektionen.

---

## PROMPT

Udvid Learnai.nu projektet med "Lyt, Læs & Se" sektionen der indeholder podcasts, bøger og YouTube kanaler.

**VIGTIGT:** Alle sider og queries skal respektere den aktive locale fra URL'en (`/[locale]/ressourcer`).

---

## 🎨 DESIGN SPECIFIKATIONER

**Farver:**
- Brødtekst: `#D1D5DB` (text-body)
- Overskrifter: `#F9FAFB` (text-heading)
- Sekundær tekst: `#9CA3AF` (text-secondary)
- Rating stjerner: `#FBBF24` (yellow-400)

**Spacing:** 8px grid system

**Tilgængelighed:**
- Fokus states på ALLE interaktive elementer
- Rating component med ARIA labels
- External links med `rel="noopener noreferrer"` og `target="_blank"`

---

## 🗄️ FIRESTORE COLLECTIONS

### Collection: `resources`
```typescript
interface ResourceDoc {
  // Basis info
  title: string;
  slug: string;
  description: string;
  
  // Type
  resourceType: 'podcast' | 'bog' | 'youtube';
  
  // Links
  externalUrl: string;
  
  // Podcast-specifik
  podcastPlatform: string | null;
  podcastHost: string | null;
  podcastFrequency: string | null;
  spotifyUrl: string | null;
  appleUrl: string | null;
  
  // Bog-specifik
  bookAuthor: string | null;
  bookIsbn: string | null;
  bookPublisher: string | null;
  bookYear: number | null;
  bookPages: number | null;
  amazonUrl: string | null;
  saxoUrl: string | null;
  
  // YouTube-specifik
  youtubeChannel: string | null;
  youtubeHandle: string | null;
  youtubeSubscriberCount: string | null;
  youtubeVideoCount: number | null;
  
  // Fælles metadata
  contentLanguage: string;           // 'Dansk', 'Engelsk', etc.
  topics: string[];
  targetAudience: string | null;
  
  // Billede
  imageUrl: string | null;
  imageAlt: string | null;
  
  // Rating og anbefaling
  rating: number;                    // 1-5
  recommendationNote: string | null;
  
  // Locale
  locale: 'da' | 'en';
  translationOf: string | null;
  
  // Publicering
  published: boolean;
  featured: boolean;
  sortOrder: number;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Firestore Indexes:
```json
{
  "indexes": [
    {
      "collectionGroup": "resources",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "resourceType", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "rating", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "resources",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "featured", "order": "DESCENDING" }
      ]
    }
  ]
}
```

---

## 📦 RESOURCE SERVICE (lib/services/resources.ts)

```typescript
import { 
  collection, query, where, orderBy, limit, getDocs 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Locale } from '@/i18n.config';

export interface Resource {
  id: string;
  title: string;
  slug: string;
  description: string;
  resourceType: 'podcast' | 'bog' | 'youtube';
  externalUrl: string;
  
  // Podcast
  podcastPlatform: string | null;
  podcastHost: string | null;
  podcastFrequency: string | null;
  spotifyUrl: string | null;
  appleUrl: string | null;
  
  // Bog
  bookAuthor: string | null;
  bookIsbn: string | null;
  bookPublisher: string | null;
  bookYear: number | null;
  bookPages: number | null;
  amazonUrl: string | null;
  saxoUrl: string | null;
  
  // YouTube
  youtubeChannel: string | null;
  youtubeHandle: string | null;
  youtubeSubscriberCount: string | null;
  youtubeVideoCount: number | null;
  
  // Meta
  contentLanguage: string;
  topics: string[];
  targetAudience: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  rating: number;
  recommendationNote: string | null;
  
  locale: Locale;
  published: boolean;
  featured: boolean;
}

export async function getResources(
  locale: Locale,
  options: {
    type?: 'podcast' | 'bog' | 'youtube';
    language?: string;
    topic?: string;
    minRating?: number;
    limit?: number;
  } = {}
): Promise<Resource[]> {
  const resourcesRef = collection(db, 'resources');
  
  let constraints: any[] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];
  
  if (options.type) {
    constraints.push(where('resourceType', '==', options.type));
  }
  
  if (options.language) {
    constraints.push(where('contentLanguage', '==', options.language));
  }
  
  constraints.push(orderBy('rating', 'desc'));
  constraints.push(limit(options.limit || 50));
  
  const q = query(resourcesRef, ...constraints);
  const snapshot = await getDocs(q);
  
  let resources = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Resource[];
  
  // Client-side filtering for topics and rating
  if (options.topic) {
    resources = resources.filter(r => r.topics.includes(options.topic!));
  }
  
  if (options.minRating) {
    resources = resources.filter(r => r.rating >= options.minRating!);
  }
  
  return resources;
}

export async function getFeaturedResources(locale: Locale): Promise<Resource[]> {
  const resourcesRef = collection(db, 'resources');
  const q = query(
    resourcesRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('featured', '==', true),
    orderBy('rating', 'desc'),
    limit(6)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Resource[];
}

export async function getResourceCounts(locale: Locale): Promise<{
  podcast: number;
  bog: number;
  youtube: number;
}> {
  const resourcesRef = collection(db, 'resources');
  const q = query(
    resourcesRef,
    where('locale', '==', locale),
    where('published', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const counts = { podcast: 0, bog: 0, youtube: 0 };
  
  snapshot.docs.forEach(doc => {
    const type = doc.data().resourceType as keyof typeof counts;
    if (counts[type] !== undefined) {
      counts[type]++;
    }
  });
  
  return counts;
}

export async function getUniqueLanguages(locale: Locale): Promise<string[]> {
  const resourcesRef = collection(db, 'resources');
  const q = query(
    resourcesRef,
    where('locale', '==', locale),
    where('published', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const languages = new Set<string>();
  
  snapshot.docs.forEach(doc => {
    const lang = doc.data().contentLanguage;
    if (lang) languages.add(lang);
  });
  
  return Array.from(languages).sort();
}

export async function getUniqueTopics(locale: Locale): Promise<string[]> {
  const resourcesRef = collection(db, 'resources');
  const q = query(
    resourcesRef,
    where('locale', '==', locale),
    where('published', '==', true)
  );
  
  const snapshot = await getDocs(q);
  const topics = new Set<string>();
  
  snapshot.docs.forEach(doc => {
    const docTopics = doc.data().topics || [];
    docTopics.forEach((t: string) => topics.add(t));
  });
  
  return Array.from(topics).sort();
}
```

---

## 🧩 RATING COMPONENT (TILGÆNGELIG)

```tsx
// components/ui/Rating.tsx
interface RatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  locale?: 'da' | 'en';
}

const sizeClasses = {
  sm: 'text-sm gap-0.5',
  md: 'text-base gap-0.5',
  lg: 'text-xl gap-1',
};

export function Rating({ rating, size = 'md', showLabel = false, locale = 'da' }: RatingProps) {
  const ariaLabel = locale === 'da' 
    ? `Rating: ${rating} ud af 5 stjerner`
    : `Rating: ${rating} out of 5 stars`;

  return (
    <div 
      className={`flex items-center ${sizeClasses[size]}`}
      role="img"
      aria-label={ariaLabel}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? 'text-yellow-400' : 'text-text-muted'}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
      {showLabel && (
        <span className="sr-only">{rating} {locale === 'da' ? 'ud af' : 'out of'} 5</span>
      )}
    </div>
  );
}
```

---

## 🧩 RESOURCE CATEGORY CARD

```tsx
// components/resources/ResourceCategoryCard.tsx
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Headphones, BookOpen, Youtube, ArrowRight } from 'lucide-react';

interface ResourceCategoryCardProps {
  type: 'podcast' | 'bog' | 'youtube';
  count: number;
}

const categoryConfig = {
  podcast: {
    icon: Headphones,
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    hoverGlow: 'hover:shadow-green-500/20',
  },
  bog: {
    icon: BookOpen,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    hoverGlow: 'hover:shadow-blue-500/20',
  },
  youtube: {
    icon: Youtube,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    hoverGlow: 'hover:shadow-red-500/20',
  },
};

const routeMap = {
  podcast: 'podcasts',
  bog: 'boeger',
  youtube: 'youtube',
};

export function ResourceCategoryCard({ type, count }: ResourceCategoryCardProps) {
  const locale = useLocale();
  const t = useTranslations('resources');
  const config = categoryConfig[type];
  const Icon = config.icon;

  return (
    <Link
      href={`/${locale}/ressourcer/${routeMap[type]}`}
      className={`group block p-6 rounded-xl border transition-all duration-300
                  bg-bg-card ${config.borderColor}
                  hover:shadow-lg ${config.hoverGlow}
                  focus:outline-none focus:ring-2 focus:ring-accent-primary 
                  focus:ring-offset-2 focus:ring-offset-bg-primary`}
    >
      <div className={`w-12 h-12 rounded-xl ${config.bgColor} flex items-center 
                      justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${config.color}`} aria-hidden="true" />
      </div>
      
      <h3 className="text-lg font-semibold text-text-heading mb-2 
                    group-hover:text-accent-primary transition-colors">
        {t(`categories.${type}.title`)}
      </h3>
      
      <p className="text-sm text-text-secondary mb-4">
        {t(`categories.${type}.description`)}
      </p>
      
      <div className="flex items-center justify-between">
        <span className="text-sm text-text-muted">
          {count} {t(`categories.${type}.countLabel`)}
        </span>
        <span className={`flex items-center gap-1 text-sm font-medium ${config.color}
                         group-hover:gap-2 transition-all`}>
          {t('viewAll')}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
```

---

## 🧩 PODCAST CARD

```tsx
// components/resources/PodcastCard.tsx
import Image from 'next/image';
import { ExternalLink, Headphones, Globe } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/services/resources';

interface PodcastCardProps {
  podcast: Resource;
  locale: 'da' | 'en';
}

export function PodcastCard({ podcast, locale }: PodcastCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Cover image */}
          <div className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-bg-hover">
            {podcast.imageUrl ? (
              <Image
                src={podcast.imageUrl}
                alt={podcast.imageAlt || podcast.title}
                width={96}
                height={96}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Headphones className="w-8 h-8 text-text-muted" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-1">
                {podcast.title}
              </h3>
              <Rating rating={podcast.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {podcast.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {podcast.podcastHost && (
                <span className="flex items-center gap-1">
                  🎤 {podcast.podcastHost}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3" aria-hidden="true" />
                {podcast.contentLanguage}
              </span>
              {podcast.podcastFrequency && (
                <span>📅 {podcast.podcastFrequency}</span>
              )}
            </div>
          </div>
        </div>

        {/* Topics */}
        {podcast.topics && podcast.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {podcast.topics.map((topic, index) => (
              <span
                key={index}
                className="px-2.5 py-1 rounded-full text-xs font-medium
                          bg-white/5 text-text-secondary border border-white/10"
              >
                {topic}
              </span>
            ))}
          </div>
        )}

        {/* Recommendation note */}
        {podcast.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 "{podcast.recommendationNote}"
            </p>
          </div>
        )}

        {/* Platform links */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5">
          {podcast.spotifyUrl && (
            <a
              href={podcast.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-[#1DB954]/20 text-[#1DB954] text-sm font-medium
                        hover:bg-[#1DB954]/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-[#1DB954]"
              aria-label={t('openInSpotify', { title: podcast.title })}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
              </svg>
              Spotify
            </a>
          )}
          
          {podcast.appleUrl && (
            <a
              href={podcast.appleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-purple-500/20 text-purple-400 text-sm font-medium
                        hover:bg-purple-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-purple-500"
              aria-label={t('openInApple', { title: podcast.title })}
            >
              Apple
            </a>
          )}

          <a
            href={podcast.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                      bg-white/10 text-text-body text-sm font-medium
                      hover:bg-white/20 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {t('visitWebsite')}
          </a>
        </div>
      </div>
    </article>
  );
}
```

---

## 🧩 BOOK CARD

```tsx
// components/resources/BookCard.tsx
import Image from 'next/image';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/services/resources';

interface BookCardProps {
  book: Resource;
  locale: 'da' | 'en';
}

export function BookCard({ book, locale }: BookCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Book cover */}
          <div className="flex-shrink-0 w-20 h-28 rounded-lg overflow-hidden bg-bg-hover shadow-md">
            {book.imageUrl ? (
              <Image
                src={book.imageUrl}
                alt={book.imageAlt || book.title}
                width={80}
                height={112}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <BookOpen className="w-8 h-8 text-text-muted" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-2">
                {book.title}
              </h3>
              <Rating rating={book.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {book.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {book.bookAuthor && (
                <span>✍️ {book.bookAuthor}</span>
              )}
              {book.bookYear && (
                <span>📅 {book.bookYear}</span>
              )}
              <span>🗣️ {book.contentLanguage}</span>
            </div>
            
            {/* Additional book info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted mt-1">
              {book.bookPages && (
                <span>📚 {book.bookPages} {t('pages')}</span>
              )}
              {book.bookPublisher && (
                <span>🏢 {book.bookPublisher}</span>
              )}
            </div>
          </div>
        </div>

        {/* Target audience */}
        {book.targetAudience && (
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium
                            bg-white/5 text-text-secondary border border-white/10">
              {book.targetAudience}
            </span>
          </div>
        )}

        {/* Recommendation note */}
        {book.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 "{book.recommendationNote}"
            </p>
          </div>
        )}

        {/* Purchase links */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/5">
          {book.amazonUrl && (
            <a
              href={book.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-orange-500/20 text-orange-400 text-sm font-medium
                        hover:bg-orange-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-orange-500"
              aria-label={t('buyOnAmazon', { title: book.title })}
            >
              Amazon
            </a>
          )}
          
          {book.saxoUrl && (
            <a
              href={book.saxoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                        bg-blue-500/20 text-blue-400 text-sm font-medium
                        hover:bg-blue-500/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={t('buyOnSaxo', { title: book.title })}
            >
              Saxo
            </a>
          )}

          <a
            href={book.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg
                      bg-white/10 text-text-body text-sm font-medium
                      hover:bg-white/20 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
            {t('moreInfo')}
          </a>
        </div>
      </div>
    </article>
  );
}
```

---

## 🧩 YOUTUBE CARD

```tsx
// components/resources/YouTubeCard.tsx
import Image from 'next/image';
import { Youtube, ExternalLink, Users, Video } from 'lucide-react';
import { Rating } from '@/components/ui/Rating';
import { useTranslations } from 'next-intl';
import { Resource } from '@/lib/services/resources';

interface YouTubeCardProps {
  channel: Resource;
  locale: 'da' | 'en';
}

export function YouTubeCard({ channel, locale }: YouTubeCardProps) {
  const t = useTranslations('resources');

  return (
    <article className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                        hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        <div className="flex gap-4">
          {/* Channel logo */}
          <div className="flex-shrink-0 w-20 h-20 rounded-full overflow-hidden bg-bg-hover">
            {channel.imageUrl ? (
              <Image
                src={channel.imageUrl}
                alt={channel.imageAlt || channel.title}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Youtube className="w-8 h-8 text-red-500" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-text-heading line-clamp-1">
                {channel.title}
              </h3>
              <Rating rating={channel.rating || 0} size="sm" locale={locale} />
            </div>

            <p className="text-sm text-text-secondary line-clamp-2 mb-3">
              {channel.description}
            </p>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
              {channel.youtubeHandle && (
                <span>👤 {channel.youtubeHandle}</span>
              )}
              {channel.youtubeSubscriberCount && (
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" aria-hidden="true" />
                  {channel.youtubeSubscriberCount}
                </span>
              )}
              {channel.youtubeVideoCount && (
                <span className="flex items-center gap-1">
                  <Video className="w-3 h-3" aria-hidden="true" />
                  {channel.youtubeVideoCount}+ {t('videos')}
                </span>
              )}
              <span>🗣️ {channel.contentLanguage}</span>
            </div>
          </div>
        </div>

        {/* Topics */}
        {channel.topics && channel.topics.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {channel.topics.map((topic, index) => (
              <span
                key={index}
                className="px-2.5 py-1 rounded-full text-xs font-medium
                          bg-white/5 text-text-secondary border border-white/10"
              >
                {topic}
              </span>
            ))}
          </div>
        )}

        {/* Recommendation note */}
        {channel.recommendationNote && (
          <div className="mt-4 p-3 rounded-lg bg-accent-primary/10 border border-accent-primary/20">
            <p className="text-sm text-text-body italic">
              💡 "{channel.recommendationNote}"
            </p>
          </div>
        )}

        {/* YouTube link */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <a
            href={channel.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg
                      bg-red-500/20 text-red-400 font-medium
                      hover:bg-red-500/30 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label={t('visitChannel', { title: channel.title })}
          >
            <Youtube className="w-5 h-5" aria-hidden="true" />
            {t('visitYouTube')}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
```

---

## 🧩 RESOURCE FILTERS

```tsx
// components/resources/ResourceFilters.tsx
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, X } from 'lucide-react';

interface ResourceFiltersProps {
  languages: string[];
  topics: string[];
  currentLanguage?: string;
  currentTopic?: string;
  currentRating?: string;
  locale: string;
  basePath: string;
}

export function ResourceFilters({
  languages,
  topics,
  currentLanguage,
  currentTopic,
  currentRating,
  locale,
  basePath,
}: ResourceFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${basePath}?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push(basePath);
  };

  const activeFilters = [
    currentLanguage && { key: 'language', label: currentLanguage },
    currentTopic && { key: 'topic', label: currentTopic },
    currentRating && { key: 'rating', label: `${currentRating}+ ★` },
  ].filter(Boolean) as Array<{ key: string; label: string }>;

  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-wrap gap-4">
        {/* Language filter */}
        <div className="relative">
          <select
            value={currentLanguage || ''}
            onChange={(e) => updateFilter('language', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle sprog' : 'All languages'}</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Topic filter */}
        <div className="relative">
          <select
            value={currentTopic || ''}
            onChange={(e) => updateFilter('topic', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle emner' : 'All topics'}</option>
            {topics.map((topic) => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Rating filter */}
        <div className="relative">
          <select
            value={currentRating || ''}
            onChange={(e) => updateFilter('rating', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle ratings' : 'All ratings'}</option>
            <option value="5">5 ★</option>
            <option value="4">4+ ★</option>
            <option value="3">3+ ★</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => updateFilter(filter.key, null)}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-sm
                        bg-accent-primary/20 text-accent-primary
                        hover:bg-accent-primary/30 transition-colors"
            >
              {filter.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            onClick={clearAllFilters}
            className="text-sm text-text-muted hover:text-text-body"
          >
            {locale === 'da' ? 'Ryd alle' : 'Clear all'}
          </button>
        </div>
      )}
    </div>
  );
}
```

---

## 🧩 SKELETON LOADER

```tsx
// components/resources/ResourceCardSkeleton.tsx
export function ResourceCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6 animate-pulse">
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-24 h-24 rounded-lg bg-bg-hover" />
        <div className="flex-grow space-y-3">
          <div className="flex justify-between">
            <div className="h-5 bg-bg-hover rounded w-3/4" />
            <div className="h-5 bg-bg-hover rounded w-16" />
          </div>
          <div className="h-4 bg-bg-hover rounded w-full" />
          <div className="h-4 bg-bg-hover rounded w-5/6" />
          <div className="flex gap-2">
            <div className="h-3 bg-bg-hover rounded w-20" />
            <div className="h-3 bg-bg-hover rounded w-16" />
            <div className="h-3 bg-bg-hover rounded w-14" />
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <div className="h-6 bg-bg-hover rounded-full w-16" />
        <div className="h-6 bg-bg-hover rounded-full w-20" />
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
      </div>
    </div>
  );
}
```

---

## 📝 I18N TILFØJELSER

```json
// da.json
{
  "resources": {
    "title": "Lyt, Læs & Se",
    "subtitle": "De bedste ressourcer til at lære om AI",
    "viewAll": "Se alle",
    "visitWebsite": "Besøg website",
    "visitYouTube": "Besøg kanal på YouTube",
    "moreInfo": "Mere info",
    "pages": "sider",
    "videos": "videoer",
    "featuredThisMonth": "Anbefalet denne måned",
    "filterByLanguage": "Sprog",
    "filterByTopic": "Emne",
    "filterByRating": "Rating",
    "allLanguages": "Alle sprog",
    "allTopics": "Alle emner",
    "allRatings": "Alle ratings",
    "resourcesCount": "{count} ressourcer",
    "openInSpotify": "Åbn {title} i Spotify",
    "openInApple": "Åbn {title} i Apple Podcasts",
    "buyOnAmazon": "Køb {title} på Amazon",
    "buyOnSaxo": "Køb {title} på Saxo",
    "visitChannel": "Besøg {title} på YouTube",
    "categories": {
      "podcast": {
        "title": "Podcasts",
        "description": "Lyt til de bedste AI-podcasts",
        "countLabel": "podcasts"
      },
      "bog": {
        "title": "Bøger",
        "description": "De bedste bøger om AI og teknologi",
        "countLabel": "bøger"
      },
      "youtube": {
        "title": "YouTube",
        "description": "Kanaler du skal følge",
        "countLabel": "kanaler"
      }
    }
  }
}
```

```json
// en.json
{
  "resources": {
    "title": "Listen, Read & Watch",
    "subtitle": "The best resources to learn about AI",
    "viewAll": "View all",
    "visitWebsite": "Visit website",
    "visitYouTube": "Visit channel on YouTube",
    "moreInfo": "More info",
    "pages": "pages",
    "videos": "videos",
    "featuredThisMonth": "Featured this month",
    "filterByLanguage": "Language",
    "filterByTopic": "Topic",
    "filterByRating": "Rating",
    "allLanguages": "All languages",
    "allTopics": "All topics",
    "allRatings": "All ratings",
    "resourcesCount": "{count} resources",
    "openInSpotify": "Open {title} in Spotify",
    "openInApple": "Open {title} in Apple Podcasts",
    "buyOnAmazon": "Buy {title} on Amazon",
    "buyOnSaxo": "Buy {title} on Saxo",
    "visitChannel": "Visit {title} on YouTube",
    "categories": {
      "podcast": {
        "title": "Podcasts",
        "description": "Listen to the best AI podcasts",
        "countLabel": "podcasts"
      },
      "bog": {
        "title": "Books",
        "description": "The best books on AI and technology",
        "countLabel": "books"
      },
      "youtube": {
        "title": "YouTube",
        "description": "Channels you should follow",
        "countLabel": "channels"
      }
    }
  }
}
```

---

## ✅ KRAV

1. ✅ Rating komponent med ARIA labels
2. ✅ External links med `rel="noopener noreferrer"` og `target="_blank"`
3. ✅ Fokus states på ALLE interaktive elementer
4. ✅ 8px grid spacing system
5. ✅ Skeleton loaders
6. ✅ Platform-specifikke knapper (Spotify, Apple, Amazon, Saxo)
7. ✅ Locale-aware database queries og UI-tekster
8. ✅ Responsive design

Implementer dette med Firebase Firestore som database.
