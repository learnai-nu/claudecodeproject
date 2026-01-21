# GOOGLE AI STUDIO PROMPT 1: Basis Setup & Forside
## Version 3.0 - Firebase/Firestore Edition

Kopier denne prompt ind i Google AI Studio for at starte projektet.

---

## PROMPT

Opret et Next.js projekt med følgende setup:

**PROJEKT:** Learnai.nu - AI Videns Platform  
**TAGLINE:** "The Power of the Prompt - News & Knowledge"  
**SPROG:** Dansk (default) + Engelsk

### TECH STACK:
- Next.js 14 med App Router
- TypeScript
- Tailwind CSS
- **Firebase** (Firestore database, Auth, Hosting)
- **next-intl** (internationalisering)

### FIREBASE SETUP:

**1. Firebase Project Setup:**
```bash
npm install firebase firebase-admin
```

**2. Firebase Config (lib/firebase.ts):**
```typescript
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase (prevent multiple instances)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
```

**3. Firebase Admin for Server Components (lib/firebase-admin.ts):**
```typescript
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const serviceAccount = JSON.parse(
  process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}'
);

const app = getApps().length === 0 
  ? initializeApp({
      credential: cert(serviceAccount),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    })
  : getApps()[0];

export const adminDb = getFirestore(app);
```

**4. Environment Variables (.env.local):**
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
FIREBASE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}
```

---

### INTERNATIONALISERING (i18n):

**Sprog:** Dansk (da) som default, Engelsk (en) som sekundær

**URL-struktur:**
```
learnai.nu/da/         → Dansk forside
learnai.nu/en/         → English homepage
learnai.nu/da/nyheder  → Danske nyheder
learnai.nu/en/news     → English news
```

**i18n.config.ts:**
```typescript
export const locales = ['da', 'en'] as const;
export const defaultLocale = 'da' as const;
export type Locale = (typeof locales)[number];
```

**middleware.ts:**
```typescript
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n.config';

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always'
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
```

**Oversættelsesfiler (/messages/da.json og /messages/en.json):**

```json
// da.json
{
  "common": {
    "search": "Søg",
    "readMore": "Læs mere",
    "loading": "Indlæser...",
    "showMore": "Vis flere",
    "showLess": "Vis færre",
    "moreFilters": "Flere filtre",
    "clearFilters": "Ryd filtre",
    "resultsCount": "{count} resultater"
  },
  "nav": {
    "home": "Forside",
    "news": "Nyheder",
    "knowledge": "Viden",
    "guides": "Guides",
    "prompts": "Promptbibliotek",
    "courses": "Kursusbibliotek",
    "events": "Events",
    "resources": "Lyt, Læs & Se",
    "skipToContent": "Spring til indhold"
  },
  "home": {
    "hero": {
      "title": "The Power of the Prompt",
      "subtitle": "News & Knowledge",
      "description": "Din kilde til den nyeste viden om AI, prompts og digital transformation",
      "ctaNews": "Udforsk nyheder",
      "ctaCourses": "Se kurser"
    },
    "latestPosts": "Seneste fra AI-verdenen",
    "categories": "Udforsk kategorier",
    "featured": "Fremhævet"
  },
  "footer": {
    "copyright": "Alle rettigheder forbeholdes"
  },
  "accessibility": {
    "menuOpen": "Åbn menu",
    "menuClose": "Luk menu",
    "languageSelect": "Vælg sprog",
    "currentLanguage": "Nuværende sprog: Dansk"
  }
}
```

```json
// en.json
{
  "common": {
    "search": "Search",
    "readMore": "Read more",
    "loading": "Loading...",
    "showMore": "Show more",
    "showLess": "Show less",
    "moreFilters": "More filters",
    "clearFilters": "Clear filters",
    "resultsCount": "{count} results"
  },
  "nav": {
    "home": "Home",
    "news": "News",
    "knowledge": "Knowledge",
    "guides": "Guides",
    "prompts": "Prompt Library",
    "courses": "Course Library",
    "events": "Events",
    "resources": "Listen, Read & Watch",
    "skipToContent": "Skip to content"
  },
  "home": {
    "hero": {
      "title": "The Power of the Prompt",
      "subtitle": "News & Knowledge",
      "description": "Your source for the latest knowledge on AI, prompts and digital transformation",
      "ctaNews": "Explore news",
      "ctaCourses": "View courses"
    },
    "latestPosts": "Latest from the AI world",
    "categories": "Explore categories",
    "featured": "Featured"
  },
  "footer": {
    "copyright": "All rights reserved"
  },
  "accessibility": {
    "menuOpen": "Open menu",
    "menuClose": "Close menu",
    "languageSelect": "Select language",
    "currentLanguage": "Current language: English"
  }
}
```

---

## 🎨 DESIGN SYSTEM

### Farver (Mørkt tema):
```css
:root {
  /* Baggrunde */
  --color-bg-primary: #1a1f2e;
  --color-bg-card: #252b3d;
  --color-bg-hover: #353d54;
  --color-bg-elevated: #2d3548;
  
  /* Accent farver */
  --color-accent-primary: #6366f1;
  --color-accent-secondary: #8b5cf6;
  
  /* Tekst - OPTIMERET FOR LÆSBARHED */
  --color-text-heading: #F9FAFB;
  --color-text-body: #D1D5DB;
  --color-text-secondary: #9CA3AF;
  --color-text-muted: #6B7280;
  
  /* Kategorier */
  --color-category-news: #ef4444;
  --color-category-knowledge: #3b82f6;
  --color-category-guides: #10b981;
  --color-category-prompts: #8b5cf6;
  --color-category-courses: #f59e0b;
  --color-category-events: #ec4899;
}
```

### 8px Spacing System:
```css
:root {
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-4: 1rem;      /* 16px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
}
```

### Tailwind Config (tailwind.config.ts):
```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#1a1f2e',
        'bg-card': '#252b3d',
        'bg-hover': '#353d54',
        'bg-elevated': '#2d3548',
        'accent-primary': '#6366f1',
        'accent-secondary': '#8b5cf6',
        'text-heading': '#F9FAFB',
        'text-body': '#D1D5DB',
        'text-secondary': '#9CA3AF',
        'text-muted': '#6B7280',
        'category-news': '#ef4444',
        'category-knowledge': '#3b82f6',
        'category-guides': '#10b981',
        'category-prompts': '#8b5cf6',
        'category-courses': '#f59e0b',
        'category-events': '#ec4899',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(99, 102, 241, 0.3)',
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 🗄️ FIRESTORE DATABASE STRUKTUR

### Collection: `locales`
```typescript
// Document ID: 'da', 'en'
interface LocaleDoc {
  code: string;           // 'da' | 'en'
  name: string;           // 'Danish' | 'English'
  nativeName: string;     // 'Dansk' | 'English'
  isDefault: boolean;
  isActive: boolean;
}
```

### Collection: `articles`
```typescript
// Document ID: auto-generated
interface ArticleDoc {
  // Basis info
  title: string;
  slug: string;
  intro: string;
  content: string;                    // Markdown
  type: 'nyhed' | 'viden' | 'guide';
  category: string;
  tags: string[];
  difficulty: 'begynder' | 'øvet' | 'ekspert';
  
  // Billede
  featuredImageUrl: string | null;
  featuredImageAlt: string | null;
  
  // FAQ
  faq: Array<{ question: string; answer: string }>;
  
  // Publicering
  published: boolean;
  publishedAt: Timestamp | null;
  author: string | null;
  viewCount: number;
  
  // Locale
  locale: 'da' | 'en';
  translationOf: string | null;       // Reference til original artikel ID
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Collection: `siteSettings`
```typescript
// Document ID: 'general'
interface SiteSettingsDoc {
  homepagePostsCount: number;
  featuredArticleId: string | null;
  updatedAt: Timestamp;
}
```

### Firestore Indexes (firestore.indexes.json):
```json
{
  "indexes": [
    {
      "collectionGroup": "articles",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "publishedAt", "order": "DESCENDING" }
      ]
    },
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
        { "fieldPath": "slug", "order": "ASCENDING" },
        { "fieldPath": "locale", "order": "ASCENDING" }
      ]
    }
  ]
}
```

### Firestore Security Rules (firestore.rules):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public read for published content
    match /articles/{articleId} {
      allow read: if resource.data.published == true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    
    match /locales/{localeId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    
    match /siteSettings/{settingId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
  }
}
```

---

## 📦 DATA ACCESS LAYER

### Article Service (lib/services/articles.ts):
```typescript
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  getDoc,
  doc,
  Timestamp,
  increment,
  updateDoc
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
  published: boolean;
  publishedAt: Date | null;
  author: string | null;
  viewCount: number;
  locale: Locale;
  translationOf: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Konverter Firestore doc til Article
function docToArticle(doc: any): Article {
  const data = doc.data();
  return {
    id: doc.id,
    ...data,
    publishedAt: data.publishedAt?.toDate() || null,
    createdAt: data.createdAt?.toDate(),
    updatedAt: data.updatedAt?.toDate(),
  };
}

// Hent seneste artikler for locale
export async function getLatestArticles(
  locale: Locale, 
  count: number = 5
): Promise<Article[]> {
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

// Hent artikler efter type
export async function getArticlesByType(
  locale: Locale,
  type: 'nyhed' | 'viden' | 'guide',
  count: number = 10
): Promise<Article[]> {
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

// Hent enkelt artikel via slug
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

// Opdater view count
export async function incrementViewCount(articleId: string): Promise<void> {
  const articleRef = doc(db, 'articles', articleId);
  await updateDoc(articleRef, {
    viewCount: increment(1)
  });
}

// Hent oversættelse af artikel
export async function getArticleTranslation(
  articleId: string,
  targetLocale: Locale
): Promise<Article | null> {
  const articlesRef = collection(db, 'articles');
  
  // Først tjek om denne artikel ER en oversættelse
  const originalDoc = await getDoc(doc(db, 'articles', articleId));
  const originalData = originalDoc.data();
  
  if (originalData?.translationOf) {
    // Denne er en oversættelse - find originalen eller søskendes oversættelse
    const q = query(
      articlesRef,
      where('translationOf', '==', originalData.translationOf),
      where('locale', '==', targetLocale),
      where('published', '==', true),
      limit(1)
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return docToArticle(snapshot.docs[0]);
    
    // Måske originalen er target locale
    const origDoc = await getDoc(doc(db, 'articles', originalData.translationOf));
    if (origDoc.exists() && origDoc.data()?.locale === targetLocale) {
      return docToArticle(origDoc);
    }
  } else {
    // Denne er originalen - find oversættelsen
    const q = query(
      articlesRef,
      where('translationOf', '==', articleId),
      where('locale', '==', targetLocale),
      where('published', '==', true),
      limit(1)
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return docToArticle(snapshot.docs[0]);
  }
  
  return null;
}
```

---

## 🌐 SPROGVÆLGER KOMPONENT (UDEN FLAG)

```tsx
// components/layout/LanguageSwitcher.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { Globe, ChevronDown, Check } from 'lucide-react';

const languages = [
  { code: 'da', name: 'Dansk' },
  { code: 'en', name: 'English' }
];

export function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('accessibility');

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const switchLanguage = (newLocale: string) => {
    const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPath);
    setIsOpen(false);
  };

  const currentLanguage = languages.find(l => l.code === locale);

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg
                   bg-bg-card hover:bg-bg-hover transition-colors
                   text-text-body text-sm
                   focus:outline-none focus:ring-2 focus:ring-accent-primary 
                   focus:ring-offset-2 focus:ring-offset-bg-primary"
        aria-label={t('languageSelect')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Globe className="w-4 h-4" aria-hidden="true" />
        <span>{currentLanguage?.name}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-40 bg-bg-card border border-white/10 
                     rounded-lg shadow-lg overflow-hidden z-50"
          role="listbox"
          aria-label={t('languageSelect')}
        >
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => switchLanguage(lang.code)}
              className={`w-full flex items-center justify-between px-4 py-3
                         text-left text-sm transition-colors
                         hover:bg-bg-hover
                         focus:outline-none focus:bg-bg-hover
                         ${lang.code === locale ? 'text-accent-primary' : 'text-text-body'}`}
              role="option"
              aria-selected={lang.code === locale}
            >
              <span>{lang.name}</span>
              {lang.code === locale && (
                <Check className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 🎯 SKIP LINK (TILGÆNGELIGHED)

```tsx
// components/layout/SkipLink.tsx
import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('nav');
  
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4
                 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent-primary 
                 focus:text-white focus:rounded-lg focus:outline-none"
    >
      {t('skipToContent')}
    </a>
  );
}
```

---

## 📄 FORSIDE LAYOUT

### Bento Grid Layout for Artikler:
```
┌─────────────────────────────┬───────────┐
│                             │ Artikel 2 │
│   Artikel 1 (FEATURED)      ├───────────┤
│   (Large - spans 2 rows)    │ Artikel 3 │
├─────────────────────────────┴───────────┤
│  Artikel 4  │  Artikel 5   │ Artikel 6  │
└─────────────────────────────────────────┘
```

### Homepage Component:
```tsx
// app/[locale]/page.tsx
import { getLatestArticles } from '@/lib/services/articles';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleCardSkeleton } from '@/components/ui/Skeleton';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
}

export default async function HomePage({ params: { locale } }: Props) {
  const t = await getTranslations('home');
  const articles = await getLatestArticles(locale, 6);

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero Section */}
      <section className="py-16 lg:py-24 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl lg:text-6xl font-bold text-text-heading mb-4">
            {t('hero.title')}
          </h1>
          <p className="text-xl lg:text-2xl text-accent-primary mb-6">
            {t('hero.subtitle')}
          </p>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-8">
            {t('hero.description')}
          </p>
        </div>
      </section>

      {/* Bento Grid Articles */}
      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold text-text-heading mb-8">
            {t('latestPosts')}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Featured large article */}
            {articles[0] && (
              <div className="md:col-span-2 md:row-span-2">
                <ArticleCard article={articles[0]} variant="featured" />
              </div>
            )}
            
            {/* Smaller articles */}
            {articles.slice(1, 3).map((article) => (
              <ArticleCard key={article.id} article={article} variant="compact" />
            ))}
            
            {/* Bottom row */}
            {articles.slice(3, 6).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
```

---

## 🧩 ARTICLE CARD COMPONENT

```tsx
// components/articles/ArticleCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { Article } from '@/lib/services/articles';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'featured' | 'compact' | 'horizontal';
}

const categoryColors = {
  nyhed: 'bg-category-news',
  viden: 'bg-category-knowledge',
  guide: 'bg-category-guides',
};

const typeLabels = {
  nyhed: { da: 'Nyhed', en: 'News' },
  viden: { da: 'Viden', en: 'Knowledge' },
  guide: { da: 'Guide', en: 'Guide' },
};

export function ArticleCard({ article, variant = 'default' }: ArticleCardProps) {
  const locale = useLocale() as 'da' | 'en';

  const getArticleUrl = () => {
    const typeUrls = {
      nyhed: { da: 'nyheder', en: 'news' },
      viden: { da: 'viden', en: 'knowledge' },
      guide: { da: 'guides', en: 'guides' },
    };
    return `/${locale}/${typeUrls[article.type][locale]}/${article.slug}`;
  };

  return (
    <Link
      href={getArticleUrl()}
      className={`group block bg-bg-card rounded-xl overflow-hidden
                  border border-transparent hover:border-white/10
                  transition-all duration-300 hover:shadow-glow hover:-translate-y-1
                  focus:outline-none focus:ring-2 focus:ring-accent-primary 
                  focus:ring-offset-2 focus:ring-offset-bg-primary
                  ${variant === 'featured' ? 'h-full' : ''}`}
    >
      {/* Image */}
      <div className={`relative overflow-hidden
                       ${variant === 'featured' ? 'aspect-[16/10]' : 'aspect-video'}`}>
        <Image
          src={article.featuredImageUrl || '/placeholder.jpg'}
          alt={article.featuredImageAlt || article.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold
                         text-white ${categoryColors[article.type]}`}>
          {typeLabels[article.type][locale]}
        </span>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className={`font-semibold text-text-heading line-clamp-2 mb-2
                        group-hover:text-accent-primary transition-colors
                        ${variant === 'featured' ? 'text-xl' : 'text-base'}`}>
          {article.title}
        </h3>
        
        {variant === 'featured' && (
          <p className="text-text-secondary text-sm line-clamp-3 mb-4">
            {article.intro}
          </p>
        )}

        <div className="flex items-center gap-4 text-xs text-text-muted">
          <time dateTime={article.publishedAt?.toISOString()}>
            {article.publishedAt?.toLocaleDateString(locale, {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </time>
        </div>
      </div>
    </Link>
  );
}
```

---

## 🔧 SKELETON LOADER

```tsx
// components/ui/Skeleton.tsx
export function ArticleCardSkeleton({ variant = 'default' }: { variant?: string }) {
  return (
    <div className={`bg-bg-card rounded-xl overflow-hidden animate-pulse
                     ${variant === 'featured' ? 'h-full' : ''}`}>
      <div className={`bg-bg-hover ${variant === 'featured' ? 'aspect-[16/10]' : 'aspect-video'}`} />
      <div className="p-6 space-y-4">
        <div className="h-4 bg-bg-hover rounded w-3/4" />
        <div className="h-4 bg-bg-hover rounded w-1/2" />
        {variant === 'featured' && (
          <>
            <div className="h-3 bg-bg-hover rounded w-full" />
            <div className="h-3 bg-bg-hover rounded w-5/6" />
          </>
        )}
      </div>
    </div>
  );
}
```

---

## 🚀 FIREBASE HOSTING & DEPLOYMENT

### firebase.json:
```json
{
  "hosting": {
    "public": "out",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

### Deploy Commands:
```bash
# Build Next.js for static export
npm run build

# Deploy to Firebase
firebase deploy
```

### next.config.js for Firebase Hosting:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',  // Static export for Firebase Hosting
  images: {
    unoptimized: true,  // Required for static export
  },
  trailingSlash: true,
};

module.exports = nextConfig;
```

**ALTERNATIV: Firebase Functions for SSR:**
Hvis du har brug for Server-Side Rendering, brug Firebase Functions i stedet:

```bash
npm install -g firebase-tools
firebase init functions
```

---

## ✅ KRAV TIL IMPLEMENTERING

1. ✅ Firebase projekt oprettet med Firestore
2. ✅ Next.js 14 med App Router
3. ✅ TypeScript throughout
4. ✅ Tailwind CSS med custom design system
5. ✅ next-intl for i18n (da/en)
6. ✅ Responsive design (mobile-first)
7. ✅ Fokus states på ALLE interaktive elementer
8. ✅ Skeleton loaders til async data
9. ✅ Sprogvælger UDEN flag (globe + tekst)
10. ✅ Skip-to-content link for tilgængelighed

---

## 📁 PROJEKTSTRUKTUR

```
learnai-nu/
├── app/
│   └── [locale]/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── nyheder/
│       ├── viden/
│       └── guides/
├── components/
│   ├── articles/
│   │   └── ArticleCard.tsx
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── LanguageSwitcher.tsx
│   │   └── SkipLink.tsx
│   └── ui/
│       ├── Button.tsx
│       └── Skeleton.tsx
├── lib/
│   ├── firebase.ts
│   ├── firebase-admin.ts
│   └── services/
│       └── articles.ts
├── messages/
│   ├── da.json
│   └── en.json
├── i18n.config.ts
├── middleware.ts
├── tailwind.config.ts
├── firebase.json
├── firestore.rules
└── firestore.indexes.json
```

Implementer denne struktur med Firebase som database backend.
