import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  doc,
  increment,
  updateDoc,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { Article } from '@/lib/types';
import { Locale } from '@/i18n.config';

function docToArticle(docSnapshot: QueryDocumentSnapshot): Article {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    title: data.title,
    slug: data.slug,
    intro: data.intro,
    content: data.content,
    type: data.type,
    category: data.category,
    tags: data.tags || [],
    difficulty: data.difficulty,
    featuredImageUrl: data.featuredImageUrl,
    featuredImageAlt: data.featuredImageAlt,
    faq: data.faq || [],
    metaTitle: data.metaTitle,
    metaDescription: data.metaDescription,
    published: data.published,
    publishedAt: data.publishedAt?.toDate() || null,
    author: data.author,
    viewCount: data.viewCount || 0,
    locale: data.locale,
    translationOf: data.translationOf,
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  };
}

export async function getLatestArticles(
  locale: Locale,
  count: number = 5
): Promise<Article[]> {
  if (!isFirebaseConfigured || !db) return [];
  const articlesRef = collection(db, 'articles');
  const q = query(
    articlesRef,
    where('locale', '==', locale),
    where('published', '==', true),
    orderBy('publishedAt', 'desc'),
    limit(count)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToArticle);
}

// Get articles with pagination
export async function getArticles(
  locale: Locale,
  options: {
    type?: 'nyhed' | 'viden' | 'guide';
    category?: string;
    tag?: string;
    limit?: number;
    lastDoc?: QueryDocumentSnapshot;
  } = {}
): Promise<{ articles: Article[]; lastDoc: QueryDocumentSnapshot | null }> {
  if (!isFirebaseConfigured || !db) return { articles: [], lastDoc: null };
  const articlesRef = collection(db, 'articles');

  const constraints: Parameters<typeof query>[1][] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];

  if (options.type) {
    constraints.push(where('type', '==', options.type));
  }

  if (options.category) {
    constraints.push(where('category', '==', options.category));
  }

  if (options.tag) {
    constraints.push(where('tags', 'array-contains', options.tag));
  }

  constraints.push(orderBy('publishedAt', 'desc'));

  if (options.lastDoc) {
    constraints.push(startAfter(options.lastDoc));
  }

  constraints.push(limit(options.limit || 10));

  const q = query(articlesRef, ...constraints);
  const snapshot = await getDocs(q);

  return {
    articles: snapshot.docs.map(docToArticle),
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || null
  };
}

export async function getArticlesByType(
  locale: Locale,
  type: 'nyhed' | 'viden' | 'guide',
  count: number = 10
): Promise<Article[]> {
  if (!isFirebaseConfigured || !db) return [];
  const articlesRef = collection(db, 'articles');
  const q = query(
    articlesRef,
    where('locale', '==', locale),
    where('type', '==', type),
    where('published', '==', true),
    orderBy('publishedAt', 'desc'),
    limit(count)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(docToArticle);
}

export async function getArticleBySlug(
  locale: Locale,
  slug: string
): Promise<Article | null> {
  if (!isFirebaseConfigured || !db) return null;
  const articlesRef = collection(db, 'articles');
  const q = query(
    articlesRef,
    where('slug', '==', slug),
    where('locale', '==', locale),
    where('published', '==', true),
    limit(1)
  );
  
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  
  return docToArticle(snapshot.docs[0]);
}

export async function getRelatedArticles(
  locale: Locale,
  article: Article,
  count: number = 3
): Promise<Article[]> {
  if (!isFirebaseConfigured || !db) return [];
  const articlesRef = collection(db, 'articles');
  
  // Try to find articles with same tags first
  if (article.tags.length > 0) {
    const q = query(
      articlesRef,
      where('locale', '==', locale),
      where('published', '==', true),
      where('tags', 'array-contains-any', article.tags.slice(0, 10)),
      limit(count + 1)
    );
    
    const snapshot = await getDocs(q);
    const related = snapshot.docs
      .map(docToArticle)
      .filter(a => a.id !== article.id)
      .slice(0, count);
    
    if (related.length >= count) return related;
  }
  
  // Fallback: same type
  const q = query(
    articlesRef,
    where('locale', '==', locale),
    where('type', '==', article.type),
    where('published', '==', true),
    orderBy('publishedAt', 'desc'),
    limit(count + 1)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(docToArticle)
    .filter(a => a.id !== article.id)
    .slice(0, count);
}

export async function incrementViewCount(articleId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const articleRef = doc(db, 'articles', articleId);
  await updateDoc(articleRef, {
    viewCount: increment(1)
  });
}

export async function getCategories(
  locale: Locale,
  type?: 'nyhed' | 'viden' | 'guide'
): Promise<string[]> {
  if (!isFirebaseConfigured || !db) return [];
  const articlesRef = collection(db, 'articles');
  
  let constraints: any[] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];
  
  if (type) {
    constraints.push(where('type', '==', type));
  }
  
  const q = query(articlesRef, ...constraints);
  const snapshot = await getDocs(q);
  
  const categories = new Set<string>();
  snapshot.docs.forEach(doc => {
    const category = doc.data().category;
    if (category) categories.add(category);
  });
  
  return Array.from(categories).sort();
}
