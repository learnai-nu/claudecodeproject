# GOOGLE AI STUDIO PROMPT 2: Artikel System
## Version 3.0 - Firebase/Firestore Edition

Udvid Learnai.nu projektet med komplet artikelsystem.

---

## PROMPT

Udvid Learnai.nu projektet med et komplet artikelsystem der understøtter nyheder, viden og guides.

**VIGTIGT:** Alle sider og queries skal respektere den aktive locale fra URL'en (`/[locale]/nyheder`, etc.).

---

## 🗄️ FIRESTORE COLLECTIONS

### Collection: `articles` (udvidet)
```typescript
interface ArticleDoc {
  // Basis info
  title: string;
  slug: string;
  intro: string;                      // Vises som "Hovedpointer" boks
  content: string;                    // Markdown
  type: 'nyhed' | 'viden' | 'guide';
  category: string;
  tags: string[];
  difficulty: 'begynder' | 'øvet' | 'ekspert';
  
  // Billede
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  
  // FAQ (for SEO og brugeroplevelse)
  faq: Array<{
    question: string;
    answer: string;
  }>;
  
  // SEO
  metaTitle: string | null;
  metaDescription: string | null;
  
  // Publicering
  published: boolean;
  publishedAt: Timestamp | null;
  author: string | null;
  viewCount: number;
  
  // Locale
  locale: 'da' | 'en';
  translationOf: string | null;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Firestore Indexes (tilføj til firestore.indexes.json):
```json
{
  "indexes": [
    {
      "collectionGroup": "articles",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "type", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "publishedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "articles",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "category", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "publishedAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "articles",
      "queryScope": "COLLECTION", 
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "tags", "arrayConfig": "CONTAINS" },
        { "fieldPath": "published", "order": "ASCENDING" }
      ]
    }
  ]
}
```

---

## 📦 ARTICLE SERVICE (lib/services/articles.ts)

```typescript
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  getDocs,
  getDoc,
  doc,
  increment,
  updateDoc,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Locale } from '@/i18n.config';

export interface Article {
  id: string;
  title: string;
  slug: string;
  intro: string;
  content: string;
  type: 'nyhed' | 'viden' | 'guide';
  category: string;
  tags: string[];
  difficulty: string;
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

function docToArticle(doc: QueryDocumentSnapshot): Article {
  const data = doc.data();
  return {
    id: doc.id,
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

// Hent artikler med pagination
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
  const articlesRef = collection(db, 'articles');
  
  let constraints: any[] = [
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

// Hent artikel by slug
export async function getArticleBySlug(
  locale: Locale,
  slug: string
): Promise<Article | null> {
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

// Hent relaterede artikler
export async function getRelatedArticles(
  locale: Locale,
  article: Article,
  count: number = 3
): Promise<Article[]> {
  const articlesRef = collection(db, 'articles');
  
  // Først prøv at finde artikler med samme tags
  if (article.tags.length > 0) {
    const q = query(
      articlesRef,
      where('locale', '==', locale),
      where('published', '==', true),
      where('tags', 'array-contains-any', article.tags.slice(0, 10)),
      limit(count + 1) // +1 for at ekskludere den aktuelle
    );
    
    const snapshot = await getDocs(q);
    const related = snapshot.docs
      .map(docToArticle)
      .filter(a => a.id !== article.id)
      .slice(0, count);
    
    if (related.length >= count) return related;
  }
  
  // Fallback: samme type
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

// Increment view count
export async function incrementViewCount(articleId: string): Promise<void> {
  const articleRef = doc(db, 'articles', articleId);
  await updateDoc(articleRef, {
    viewCount: increment(1)
  });
}

// Hent alle unikke kategorier
export async function getCategories(
  locale: Locale,
  type?: 'nyhed' | 'viden' | 'guide'
): Promise<string[]> {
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
```

---

## 📄 ARTIKEL LISTE SIDE

### /app/[locale]/nyheder/page.tsx
```tsx
import { Suspense } from 'react';
import { getArticles, getCategories } from '@/lib/services/articles';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleListSkeleton } from '@/components/ui/Skeleton';
import { ArticleFilters } from '@/components/articles/ArticleFilters';
import { Pagination } from '@/components/ui/Pagination';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: { category?: string; page?: string };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'articles' });
  return {
    title: t('news.title'),
    description: t('news.description'),
  };
}

export default async function NewsPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('articles');
  const page = parseInt(searchParams.page || '1');
  const category = searchParams.category;
  
  const [{ articles }, categories] = await Promise.all([
    getArticles(locale, { 
      type: 'nyhed', 
      category,
      limit: 12 
    }),
    getCategories(locale, 'nyhed')
  ]);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {t('news.title')}
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl">
            {t('news.subtitle')}
          </p>
        </header>

        {/* Filters */}
        <ArticleFilters 
          categories={categories}
          currentCategory={category}
          basePath={`/${locale}/nyheder`}
        />

        {/* Article Grid */}
        <Suspense fallback={<ArticleListSkeleton count={12} />}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          
          {articles.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">{t('noResults')}</p>
            </div>
          )}
        </Suspense>

        {/* Pagination */}
        {articles.length > 0 && (
          <Pagination
            currentPage={page}
            hasMore={articles.length === 12}
            basePath={`/${locale}/nyheder`}
            searchParams={searchParams}
          />
        )}
      </div>
    </main>
  );
}
```

---

## 📄 ARTIKEL DETALJE SIDE

### /app/[locale]/nyheder/[slug]/page.tsx
```tsx
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getArticleBySlug, getRelatedArticles, incrementViewCount } from '@/lib/services/articles';
import { ArticleIntro } from '@/components/articles/ArticleIntro';
import { ArticleFAQ } from '@/components/articles/ArticleFAQ';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: Props) {
  const article = await getArticleBySlug(locale, slug);
  if (!article) return {};
  
  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.intro,
    openGraph: {
      title: article.title,
      description: article.intro,
      images: article.featuredImageUrl ? [article.featuredImageUrl] : [],
    },
  };
}

export default async function ArticlePage({ params: { locale, slug } }: Props) {
  const t = await getTranslations('articles');
  const article = await getArticleBySlug(locale, slug);
  
  if (!article) {
    notFound();
  }
  
  // Increment view count (fire and forget)
  incrementViewCount(article.id);
  
  const relatedArticles = await getRelatedArticles(locale, article, 3);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero Image */}
      {article.featuredImageUrl && (
        <div className="relative w-full h-64 lg:h-96">
          <Image
            src={article.featuredImageUrl}
            alt={article.featuredImageAlt || article.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary to-transparent" />
        </div>
      )}

      <article className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold text-white
                            ${article.type === 'nyhed' ? 'bg-category-news' : 
                              article.type === 'viden' ? 'bg-category-knowledge' : 
                              'bg-category-guides'}`}>
              {article.type === 'nyhed' ? (locale === 'da' ? 'Nyhed' : 'News') :
               article.type === 'viden' ? (locale === 'da' ? 'Viden' : 'Knowledge') :
               'Guide'}
            </span>
            <time className="text-sm text-text-muted" dateTime={article.publishedAt?.toISOString()}>
              {article.publishedAt?.toLocaleDateString(locale, {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </time>
          </div>
          
          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {article.title}
          </h1>
          
          {article.author && (
            <p className="text-text-secondary">
              {locale === 'da' ? 'Af' : 'By'} {article.author}
            </p>
          )}
        </header>

        {/* Intro/Key Points Box */}
        <ArticleIntro intro={article.intro} locale={locale} />

        {/* Content */}
        <div className="prose prose-invert prose-lg max-w-none mt-8">
          <MarkdownRenderer content={article.content} />
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-white/10">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-sm bg-bg-card text-text-secondary
                          border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* FAQ */}
        {article.faq.length > 0 && (
          <ArticleFAQ faq={article.faq} locale={locale} />
        )}
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="bg-bg-card py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {t('relatedArticles')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((related) => (
                <ArticleCard key={related.id} article={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
```

---

## 🧩 ARTICLE INTRO COMPONENT

```tsx
// components/articles/ArticleIntro.tsx
import { Lightbulb } from 'lucide-react';

interface ArticleIntroProps {
  intro: string;
  locale: 'da' | 'en';
}

export function ArticleIntro({ intro, locale }: ArticleIntroProps) {
  return (
    <div className="relative p-6 rounded-xl bg-accent-primary/10 border border-accent-primary/20
                    backdrop-blur-sm">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent-primary/20 
                       flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-accent-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-accent-primary mb-2">
            {locale === 'da' ? 'Hovedpointer' : 'Key Points'}
          </h2>
          <p className="text-text-body leading-relaxed">
            {intro}
          </p>
        </div>
      </div>
    </div>
  );
}
```

---

## 🧩 ARTICLE FAQ COMPONENT

```tsx
// components/articles/ArticleFAQ.tsx
'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQ {
  question: string;
  answer: string;
}

interface ArticleFAQProps {
  faq: FAQ[];
  locale: 'da' | 'en';
}

export function ArticleFAQ({ faq, locale }: ArticleFAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="mt-12 pt-8 border-t border-white/10">
      <h2 className="text-2xl font-semibold text-text-heading mb-6">
        {locale === 'da' ? 'Ofte stillede spørgsmål' : 'Frequently Asked Questions'}
      </h2>
      
      <div className="space-y-4">
        {faq.map((item, index) => (
          <div 
            key={index}
            className="bg-bg-card rounded-xl border border-white/10 overflow-hidden"
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left
                        hover:bg-bg-hover transition-colors
                        focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary"
              aria-expanded={openIndex === index}
              aria-controls={`faq-answer-${index}`}
            >
              <span className="font-medium text-text-heading pr-4">
                {item.question}
              </span>
              <ChevronDown 
                className={`w-5 h-5 text-text-muted flex-shrink-0 transition-transform duration-200
                           ${openIndex === index ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            
            <div
              id={`faq-answer-${index}`}
              className={`overflow-hidden transition-all duration-200
                         ${openIndex === index ? 'max-h-96' : 'max-h-0'}`}
              role="region"
              aria-labelledby={`faq-question-${index}`}
            >
              <p className="p-4 pt-0 text-text-secondary">
                {item.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
```

---

## 🧩 PAGINATION COMPONENT

```tsx
// components/ui/Pagination.tsx
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  hasMore: boolean;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
}

export function Pagination({ currentPage, hasMore, basePath, searchParams = {} }: PaginationProps) {
  const buildUrl = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== 'page') params.set(key, value);
    });
    if (page > 1) params.set('page', String(page));
    const queryString = params.toString();
    return `${basePath}${queryString ? `?${queryString}` : ''}`;
  };

  return (
    <nav 
      className="flex items-center justify-center gap-4 mt-12"
      aria-label="Pagination"
    >
      {currentPage > 1 ? (
        <Link
          href={buildUrl(currentPage - 1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-bg-card hover:bg-bg-hover transition-colors
                    text-text-body
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Forrige</span>
        </Link>
      ) : (
        <span className="flex items-center gap-2 px-4 py-2 rounded-lg
                        bg-bg-card text-text-muted cursor-not-allowed opacity-50">
          <ChevronLeft className="w-4 h-4" />
          <span>Forrige</span>
        </span>
      )}

      <span className="text-text-secondary">
        Side {currentPage}
      </span>

      {hasMore ? (
        <Link
          href={buildUrl(currentPage + 1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-bg-card hover:bg-bg-hover transition-colors
                    text-text-body
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
          aria-label="Next page"
        >
          <span>Næste</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center gap-2 px-4 py-2 rounded-lg
                        bg-bg-card text-text-muted cursor-not-allowed opacity-50">
          <span>Næste</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
```

---

## 🧩 ARTICLE FILTERS COMPONENT

```tsx
// components/articles/ArticleFilters.tsx
'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

interface ArticleFiltersProps {
  categories: string[];
  currentCategory?: string;
  basePath: string;
}

export function ArticleFilters({ categories, currentCategory, basePath }: ArticleFiltersProps) {
  const router = useRouter();

  const handleCategoryChange = (category: string) => {
    if (category === '') {
      router.push(basePath);
    } else {
      router.push(`${basePath}?category=${encodeURIComponent(category)}`);
    }
  };

  return (
    <div className="flex flex-wrap gap-4">
      <div className="relative">
        <select
          value={currentCategory || ''}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="appearance-none bg-bg-card border border-white/10 rounded-lg
                    px-4 py-2 pr-10 text-text-body
                    focus:outline-none focus:ring-2 focus:ring-accent-primary
                    hover:bg-bg-hover transition-colors cursor-pointer"
          aria-label="Vælg kategori"
        >
          <option value="">Alle kategorier</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <ChevronDown 
          className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
```

---

## 🧩 SKELETON LOADERS

```tsx
// components/ui/Skeleton.tsx (udvidet)

export function ArticleCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl overflow-hidden animate-pulse">
      <div className="aspect-video bg-bg-hover" />
      <div className="p-6 space-y-4">
        <div className="h-4 bg-bg-hover rounded w-3/4" />
        <div className="h-4 bg-bg-hover rounded w-1/2" />
        <div className="flex gap-4">
          <div className="h-3 bg-bg-hover rounded w-20" />
          <div className="h-3 bg-bg-hover rounded w-16" />
        </div>
      </div>
    </div>
  );
}

export function ArticleListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ArticlePageSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
      <div className="h-8 bg-bg-hover rounded w-1/4 mb-4" />
      <div className="h-12 bg-bg-hover rounded w-3/4 mb-4" />
      <div className="h-4 bg-bg-hover rounded w-1/3 mb-8" />
      <div className="h-32 bg-bg-hover rounded mb-8" />
      <div className="space-y-4">
        <div className="h-4 bg-bg-hover rounded" />
        <div className="h-4 bg-bg-hover rounded w-5/6" />
        <div className="h-4 bg-bg-hover rounded w-4/6" />
      </div>
    </div>
  );
}
```

---

## 📝 I18N TILFØJELSER

Tilføj til `/messages/da.json`:
```json
{
  "articles": {
    "news": {
      "title": "Nyheder",
      "subtitle": "Hold dig opdateret med de seneste nyheder fra AI-verdenen",
      "description": "De seneste nyheder om kunstig intelligens, maskinlæring og digital transformation"
    },
    "knowledge": {
      "title": "Viden",
      "subtitle": "Dybdegående artikler om AI-koncepter og teknologier",
      "description": "Forståelige forklaringer af AI-koncepter og teknologier"
    },
    "guides": {
      "title": "Guides",
      "subtitle": "Praktiske vejledninger til at komme i gang med AI",
      "description": "Step-by-step guides til at bruge AI-værktøjer effektivt"
    },
    "relatedArticles": "Relaterede artikler",
    "noResults": "Ingen artikler fundet",
    "allCategories": "Alle kategorier"
  }
}
```

Tilføj til `/messages/en.json`:
```json
{
  "articles": {
    "news": {
      "title": "News",
      "subtitle": "Stay updated with the latest news from the AI world",
      "description": "The latest news about artificial intelligence, machine learning and digital transformation"
    },
    "knowledge": {
      "title": "Knowledge",
      "subtitle": "In-depth articles about AI concepts and technologies",
      "description": "Understandable explanations of AI concepts and technologies"
    },
    "guides": {
      "title": "Guides",
      "subtitle": "Practical guides to get started with AI",
      "description": "Step-by-step guides to use AI tools effectively"
    },
    "relatedArticles": "Related articles",
    "noResults": "No articles found",
    "allCategories": "All categories"
  }
}
```

---

## ✅ KRAV

1. ✅ Firestore indexes oprettet
2. ✅ Article service med pagination
3. ✅ Liste- og detaljeside for nyheder
4. ✅ Kopier struktur til viden og guides
5. ✅ FAQ accordion med ARIA support
6. ✅ Intro boks med glassmorphism
7. ✅ Relaterede artikler
8. ✅ Skeleton loaders
9. ✅ Fokus states på alle interaktive elementer
10. ✅ SEO metadata

Implementer dette med Firebase Firestore som database.
