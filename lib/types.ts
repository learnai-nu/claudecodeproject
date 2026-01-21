import { Timestamp } from 'firebase/firestore';
import { Locale } from '@/i18n.config';

// ============================================
// ARTICLES
// ============================================
export interface Article {
  id: string;
  title: string;
  slug: string;
  intro: string;
  content: string;
  type: 'nyhed' | 'viden' | 'guide';
  category: string;
  tags: string[];
  difficulty: 'begynder' | 'øvet' | 'ekspert';
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  faq: Array<{ question: string; answer: string }>;
  metaTitle: string | null;
  metaDescription: string | null;
  published: boolean;
  publishedAt: Date | null;
  author: string | null;
  viewCount: number;
  locale: Locale;
  translationOf: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// PROMPTS
// ============================================
export interface Prompt {
  id: string;
  title: string;
  slug: string;
  description: string;
  promptText: string;
  aiTool: 'ChatGPT' | 'Claude' | 'Gemini' | 'Midjourney' | 'DALL-E' | 'Alle';
  categorySlug: string;
  useCase: string;
  tags: string[];
  difficulty: 'begynder' | 'øvet' | 'ekspert';
  variables: Array<{ name: string; description: string }>;
  tips: string | null;
  exampleOutput: string | null;
  copyCount: number;
  viewCount: number;
  locale: Locale;
  translationOf: string | null;
  published: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PromptCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  locale: Locale;
}

// ============================================
// COURSES
// ============================================
export interface Course {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  industries: string[];
  level: 'begynder' | 'øvet' | 'ekspert' | 'alle';
  price: number | null;
  priceCurrency: string;
  priceNote: string | null;
  isFree: boolean;
  duration: string;
  format: 'online' | 'fysisk' | 'hybrid' | 'selvstudium';
  provider: string;
  providerUrl: string | null;
  externalUrl: string;
  benefits: string[];
  certificate: boolean;
  imageUrl: string | null;
  imageAlt: string | null;
  locale: Locale;
  translationOf: string | null;
  published: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// EVENTS
// ============================================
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
  eventType: 'konference' | 'webinar' | 'workshop' | 'meetup' | 'kursus' | 'netværk';
  locationType: 'fysisk' | 'online' | 'hybrid';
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
  level: 'begynder' | 'øvet' | 'ekspert' | 'alle';
  imageUrl: string | null;
  imageAlt: string | null;
  locale: Locale;
  translationOf: string | null;
  published: boolean;
  featured: boolean;
}

// ============================================
// RESOURCES
// ============================================
export interface Resource {
  id: string;
  title: string;
  slug: string;
  description: string;
  resourceType: 'podcast' | 'bog' | 'youtube';
  externalUrl: string;
  
  // Podcast-specific
  podcastPlatform: string | null;
  podcastHost: string | null;
  podcastFrequency: string | null;
  spotifyUrl: string | null;
  appleUrl: string | null;
  
  // Book-specific
  bookAuthor: string | null;
  bookIsbn: string | null;
  bookPublisher: string | null;
  bookYear: number | null;
  bookPages: number | null;
  amazonUrl: string | null;
  saxoUrl: string | null;
  
  // YouTube-specific
  youtubeChannel: string | null;
  youtubeHandle: string | null;
  youtubeSubscriberCount: string | null;
  youtubeVideoCount: number | null;
  
  // Common
  contentLanguage: string;
  topics: string[];
  targetAudience: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  rating: number;
  recommendationNote: string | null;
  
  locale: Locale;
  translationOf: string | null;
  published: boolean;
  featured: boolean;
}
