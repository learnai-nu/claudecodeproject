import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Course } from '@/lib/types';
import { Locale } from '@/i18n.config';

function docToCourse(docSnapshot: QueryDocumentSnapshot): Course {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    title: data.title,
    slug: data.slug,
    shortDescription: data.shortDescription,
    fullDescription: data.fullDescription,
    category: data.category,
    industries: data.industries || [],
    level: data.level,
    price: data.price,
    priceCurrency: data.priceCurrency || 'DKK',
    priceNote: data.priceNote,
    isFree: data.isFree || false,
    duration: data.duration,
    format: data.format,
    provider: data.provider,
    providerUrl: data.providerUrl,
    externalUrl: data.externalUrl,
    benefits: data.benefits || [],
    certificate: data.certificate || false,
    imageUrl: data.imageUrl,
    imageAlt: data.imageAlt,
    locale: data.locale,
    translationOf: data.translationOf,
    published: data.published,
    featured: data.featured || false,
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  };
}

// Get courses with filtering
export async function getCourses(
  locale: Locale,
  options: {
    category?: string;
    level?: string;
    format?: string;
    industry?: string;
    isFree?: boolean;
    priceMax?: number;
    search?: string;
    limit?: number;
  } = {}
): Promise<Course[]> {
  if (!isFirebaseConfigured || !db) return [];
  const coursesRef = collection(db, 'courses');

  const constraints: Parameters<typeof query>[1][] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];

  if (options.category) {
    constraints.push(where('category', '==', options.category));
  }

  if (options.level) {
    constraints.push(where('level', '==', options.level));
  }

  if (options.format) {
    constraints.push(where('format', '==', options.format));
  }

  if (options.isFree !== undefined) {
    constraints.push(where('isFree', '==', options.isFree));
  }

  constraints.push(orderBy('featured', 'desc'));
  constraints.push(limit(options.limit || 50));

  const q = query(coursesRef, ...constraints);
  const snapshot = await getDocs(q);

  let courses = snapshot.docs.map(docToCourse);

  // Client-side filtering for industry and price
  if (options.industry && options.industry !== 'alle') {
    courses = courses.filter(c => c.industries.includes(options.industry!));
  }

  if (options.priceMax) {
    courses = courses.filter(c => c.price === null || c.price <= options.priceMax!);
  }

  // Client-side search
  if (options.search) {
    const searchLower = options.search.toLowerCase();
    courses = courses.filter(c =>
      c.title.toLowerCase().includes(searchLower) ||
      c.shortDescription.toLowerCase().includes(searchLower) ||
      c.provider.toLowerCase().includes(searchLower)
    );
  }

  return courses;
}

// Get course by slug
export async function getCourseBySlug(locale: Locale, slug: string): Promise<Course | null> {
  if (!isFirebaseConfigured || !db) return null;
  const coursesRef = collection(db, 'courses');
  const q = query(
    coursesRef,
    where('slug', '==', slug),
    where('locale', '==', locale),
    where('published', '==', true),
    limit(1)
  );

  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;

  return docToCourse(snapshot.docs[0]);
}

// Get related courses
export async function getRelatedCourses(
  locale: Locale,
  course: Course,
  count: number = 3
): Promise<Course[]> {
  if (!isFirebaseConfigured || !db) return [];
  const coursesRef = collection(db, 'courses');

  const q = query(
    coursesRef,
    where('locale', '==', locale),
    where('category', '==', course.category),
    where('published', '==', true),
    orderBy('featured', 'desc'),
    limit(count + 1)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToCourse)
    .filter(c => c.id !== course.id)
    .slice(0, count);
}

// Get unique categories
export async function getCourseCategories(locale: Locale): Promise<string[]> {
  if (!isFirebaseConfigured || !db) return [];
  const coursesRef = collection(db, 'courses');
  const q = query(
    coursesRef,
    where('locale', '==', locale),
    where('published', '==', true)
  );

  const snapshot = await getDocs(q);
  const categories = new Set<string>();
  snapshot.docs.forEach(doc => {
    const cat = doc.data().category;
    if (cat) categories.add(cat);
  });

  return Array.from(categories).sort();
}

// Get featured courses
export async function getFeaturedCourses(locale: Locale, count: number = 6): Promise<Course[]> {
  if (!isFirebaseConfigured || !db) return [];
  const coursesRef = collection(db, 'courses');
  const q = query(
    coursesRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('featured', '==', true),
    limit(count)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToCourse);
}
