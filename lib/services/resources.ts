import {
  collection, query, where, orderBy, limit, getDocs
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Locale } from '@/i18n.config';
import { Resource } from '@/lib/types';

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
  if (!isFirebaseConfigured || !db) return [];
  const resourcesRef = collection(db, 'resources');

  const constraints: any[] = [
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
  if (!isFirebaseConfigured || !db) return [];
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
  if (!isFirebaseConfigured || !db) return { podcast: 0, bog: 0, youtube: 0 };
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
  if (!isFirebaseConfigured || !db) return [];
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
  if (!isFirebaseConfigured || !db) return [];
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
