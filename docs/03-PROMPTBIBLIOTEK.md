# GOOGLE AI STUDIO PROMPT 3: Promptbibliotek
## Version 3.0 - Firebase/Firestore Edition

Udvid Learnai.nu projektet med et Promptbibliotek.

---

## PROMPT

Udvid Learnai.nu projektet med et komplet Promptbibliotek hvor brugere kan finde og kopiere prompts til forskellige AI-værktøjer.

**VIGTIGT:** Alle sider og queries skal respektere den aktive locale fra URL'en (`/[locale]/promptbibliotek`).

---

## 🗄️ FIRESTORE COLLECTIONS

### Collection: `prompts`
```typescript
interface PromptDoc {
  // Basis info
  title: string;
  slug: string;
  description: string;
  promptText: string;              // Selve prompten med [VARIABLER]
  
  // Kategorisering
  aiTool: 'ChatGPT' | 'Claude' | 'Gemini' | 'Midjourney' | 'DALL-E' | 'Alle';
  categorySlug: string;
  useCase: string;
  tags: string[];
  difficulty: 'begynder' | 'øvet' | 'ekspert';
  
  // Variabler i prompten
  variables: Array<{
    name: string;
    description: string;
  }>;
  
  // Hjælpetekst
  tips: string | null;             // Markdown
  exampleOutput: string | null;    // Eksempel på resultat
  
  // Stats
  copyCount: number;
  viewCount: number;
  
  // Locale
  locale: 'da' | 'en';
  translationOf: string | null;
  
  // Publicering
  published: boolean;
  featured: boolean;
  
  // Timestamps
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### Collection: `promptCategories`
```typescript
interface PromptCategoryDoc {
  slug: string;
  name: string;                    // Lokaliseret navn
  description: string;
  icon: string;                    // Lucide icon name
  color: string;                   // Tailwind color class
  sortOrder: number;
  locale: 'da' | 'en';
}
```

### Firestore Indexes:
```json
{
  "indexes": [
    {
      "collectionGroup": "prompts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "copyCount", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "prompts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "categorySlug", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "prompts",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "aiTool", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" }
      ]
    }
  ]
}
```

---

## 📦 PROMPT SERVICE (lib/services/prompts.ts)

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
  increment,
  updateDoc,
  runTransaction
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Locale } from '@/i18n.config';

export interface Prompt {
  id: string;
  title: string;
  slug: string;
  description: string;
  promptText: string;
  aiTool: string;
  categorySlug: string;
  useCase: string;
  tags: string[];
  difficulty: string;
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

// Hent prompts med filtrering
export async function getPrompts(
  locale: Locale,
  options: {
    category?: string;
    aiTool?: string;
    difficulty?: string;
    search?: string;
    limit?: number;
  } = {}
): Promise<Prompt[]> {
  const promptsRef = collection(db, 'prompts');
  
  let constraints: any[] = [
    where('locale', '==', locale),
    where('published', '==', true),
  ];
  
  if (options.category) {
    constraints.push(where('categorySlug', '==', options.category));
  }
  
  if (options.aiTool) {
    constraints.push(where('aiTool', '==', options.aiTool));
  }
  
  if (options.difficulty) {
    constraints.push(where('difficulty', '==', options.difficulty));
  }
  
  constraints.push(orderBy('copyCount', 'desc'));
  constraints.push(limit(options.limit || 50));
  
  const q = query(promptsRef, ...constraints);
  const snapshot = await getDocs(q);
  
  let prompts = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Prompt[];
  
  // Client-side search (Firestore doesn't support full-text search)
  if (options.search) {
    const searchLower = options.search.toLowerCase();
    prompts = prompts.filter(p => 
      p.title.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      p.tags.some(t => t.toLowerCase().includes(searchLower))
    );
  }
  
  return prompts;
}

// Hent featured prompts
export async function getFeaturedPrompts(locale: Locale): Promise<Prompt[]> {
  const promptsRef = collection(db, 'prompts');
  const q = query(
    promptsRef,
    where('locale', '==', locale),
    where('published', '==', true),
    where('featured', '==', true),
    limit(6)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Prompt[];
}

// Hent kategorier
export async function getPromptCategories(locale: Locale): Promise<PromptCategory[]> {
  const categoriesRef = collection(db, 'promptCategories');
  const q = query(
    categoriesRef,
    where('locale', '==', locale),
    orderBy('sortOrder', 'asc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as PromptCategory[];
}

// Hent prompt by slug
export async function getPromptBySlug(locale: Locale, slug: string): Promise<Prompt | null> {
  const promptsRef = collection(db, 'prompts');
  const q = query(
    promptsRef,
    where('slug', '==', slug),
    where('locale', '==', locale),
    where('published', '==', true),
    limit(1)
  );
  
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  } as Prompt;
}

// Increment copy count (atomisk)
export async function incrementCopyCount(promptId: string): Promise<void> {
  const promptRef = doc(db, 'prompts', promptId);
  await updateDoc(promptRef, {
    copyCount: increment(1)
  });
}
```

---

## 🎨 TOAST NOTIFICATION SYSTEM

```tsx
// components/ui/Toast.tsx
'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(7);
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  };

  const colors = {
    success: 'bg-green-500/20 border-green-500/50 text-green-400',
    error: 'bg-red-500/20 border-red-500/50 text-red-400',
    info: 'bg-blue-500/20 border-blue-500/50 text-blue-400',
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast container */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map(toast => {
          const Icon = icons[toast.type];
          return (
            <div
              key={toast.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border
                         shadow-lg animate-slide-up ${colors[toast.type]}`}
              role="alert"
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{toast.message}</span>
              <button
                onClick={() => dismissToast(toast.id)}
                className="ml-2 hover:opacity-70 transition-opacity"
                aria-label="Luk"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
```

---

## 🧩 PROMPT CARD WITH COPY BUTTON

```tsx
// components/prompts/PromptCard.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Copy, Check, ChevronRight } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { incrementCopyCount, Prompt } from '@/lib/services/prompts';

interface PromptCardProps {
  prompt: Prompt;
}

// Highlight [VARIABLES] in prompt text
function highlightVariables(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, index) => {
    if (part.match(/^\[[^\]]+\]$/)) {
      return (
        <span key={index} className="text-accent-secondary font-semibold">
          {part}
        </span>
      );
    }
    return part;
  });
}

export function PromptCard({ prompt }: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const locale = useLocale();
  const { showToast } = useToast();

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent link navigation
    e.stopPropagation();
    
    if (isAnimating) return; // Debounce
    
    setIsAnimating(true);
    
    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      showToast(locale === 'da' ? 'Kopieret til udklipsholder!' : 'Copied to clipboard!', 'success');
      
      // Increment copy count (fire and forget)
      incrementCopyCount(prompt.id).catch(console.error);
      
      // Reset after 2 seconds
      setTimeout(() => {
        setCopied(false);
        setIsAnimating(false);
      }, 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = prompt.promptText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      setCopied(true);
      showToast(locale === 'da' ? 'Kopieret!' : 'Copied!', 'success');
      
      setTimeout(() => {
        setCopied(false);
        setIsAnimating(false);
      }, 2000);
    }
  };

  // Get first 3-4 lines for preview
  const previewLines = prompt.promptText.split('\n').slice(0, 4).join('\n');
  const hasMore = prompt.promptText.split('\n').length > 4;

  return (
    <div className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                    hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <Link 
              href={`/${locale}/promptbibliotek/${prompt.slug}`}
              className="font-semibold text-text-heading hover:text-accent-primary 
                        transition-colors line-clamp-1
                        focus:outline-none focus:underline"
            >
              {prompt.title}
            </Link>
            <p className="text-sm text-text-secondary mt-1 line-clamp-2">
              {prompt.description}
            </p>
          </div>
          
          {/* AI Tool Badge */}
          <span className="flex-shrink-0 px-2 py-1 rounded text-xs font-medium
                          bg-accent-primary/20 text-accent-primary">
            {prompt.aiTool}
          </span>
        </div>

        {/* Prompt Preview */}
        <div className="relative bg-bg-primary rounded-lg p-4 mb-4 font-mono text-sm">
          <pre className="text-text-secondary whitespace-pre-wrap line-clamp-4 overflow-hidden">
            {highlightVariables(previewLines)}
          </pre>
          {hasMore && (
            <div className="absolute bottom-0 left-0 right-0 h-8 
                           bg-gradient-to-t from-bg-primary to-transparent" />
          )}
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-text-muted mb-4">
          <span className="px-2 py-0.5 rounded bg-bg-hover">
            {prompt.difficulty === 'begynder' ? (locale === 'da' ? 'Begynder' : 'Beginner') :
             prompt.difficulty === 'øvet' ? (locale === 'da' ? 'Øvet' : 'Intermediate') :
             (locale === 'da' ? 'Ekspert' : 'Expert')}
          </span>
          <span>{prompt.copyCount} {locale === 'da' ? 'kopier' : 'copies'}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleCopy}
            disabled={isAnimating}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                       font-medium text-sm transition-all duration-200
                       focus:outline-none focus:ring-2 focus:ring-accent-primary
                       ${copied 
                         ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
                         : 'bg-accent-primary text-white hover:bg-accent-primary/80'}
                       ${isAnimating ? 'animate-pulse' : ''}`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                {locale === 'da' ? 'Kopieret!' : 'Copied!'} ✓
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {locale === 'da' ? 'Kopier' : 'Copy'}
              </>
            )}
          </button>
          
          <Link
            href={`/${locale}/promptbibliotek/${prompt.slug}`}
            className="flex items-center justify-center px-4 py-2.5 rounded-lg
                      bg-bg-hover text-text-body text-sm font-medium
                      hover:bg-bg-elevated transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
```

---

## 📄 PROMPTBIBLIOTEK HOVEDSIDE

```tsx
// app/[locale]/promptbibliotek/page.tsx
import { Suspense } from 'react';
import { getPrompts, getPromptCategories, getFeaturedPrompts } from '@/lib/services/prompts';
import { PromptCard } from '@/components/prompts/PromptCard';
import { PromptFilters } from '@/components/prompts/PromptFilters';
import { PromptCardSkeleton } from '@/components/ui/Skeleton';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: { 
    category?: string; 
    tool?: string; 
    difficulty?: string;
    search?: string;
  };
}

export default async function PromptLibraryPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('prompts');
  
  const [prompts, categories, featured] = await Promise.all([
    getPrompts(locale, {
      category: searchParams.category,
      aiTool: searchParams.tool,
      difficulty: searchParams.difficulty,
      search: searchParams.search,
    }),
    getPromptCategories(locale),
    getFeaturedPrompts(locale),
  ]);

  const hasFilters = searchParams.category || searchParams.tool || 
                     searchParams.difficulty || searchParams.search;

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

        {/* Filters */}
        <PromptFilters 
          categories={categories}
          currentCategory={searchParams.category}
          currentTool={searchParams.tool}
          currentDifficulty={searchParams.difficulty}
          currentSearch={searchParams.search}
          locale={locale}
        />

        {/* Results count */}
        <div className="mb-6 text-sm text-text-muted">
          {prompts.length} {locale === 'da' ? 'prompts fundet' : 'prompts found'}
        </div>

        {/* Featured section (only when no filters) */}
        {!hasFilters && featured.length > 0 && (
          <section className="mb-12">
            <h2 className="text-xl font-semibold text-text-heading mb-6">
              {t('featured')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((prompt) => (
                <PromptCard key={prompt.id} prompt={prompt} />
              ))}
            </div>
          </section>
        )}

        {/* All prompts */}
        <Suspense fallback={<PromptListSkeleton />}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {prompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
          
          {prompts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">{t('noResults')}</p>
            </div>
          )}
        </Suspense>
      </div>
    </main>
  );
}

function PromptListSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <PromptCardSkeleton key={i} />
      ))}
    </div>
  );
}
```

---

## 🧩 PROMPT FILTERS

```tsx
// components/prompts/PromptFilters.tsx
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';
import { PromptCategory } from '@/lib/services/prompts';

interface PromptFiltersProps {
  categories: PromptCategory[];
  currentCategory?: string;
  currentTool?: string;
  currentDifficulty?: string;
  currentSearch?: string;
  locale: string;
}

const aiTools = ['ChatGPT', 'Claude', 'Gemini', 'Midjourney', 'DALL-E', 'Alle'];
const difficulties = [
  { value: 'begynder', label: { da: 'Begynder', en: 'Beginner' } },
  { value: 'øvet', label: { da: 'Øvet', en: 'Intermediate' } },
  { value: 'ekspert', label: { da: 'Ekspert', en: 'Expert' } },
];

export function PromptFilters({
  categories,
  currentCategory,
  currentTool,
  currentDifficulty,
  currentSearch,
  locale,
}: PromptFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(currentSearch || '');

  const updateFilters = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/${locale}/promptbibliotek?${params.toString()}`);
  };

  const debouncedSearch = useDebouncedCallback((value: string) => {
    updateFilters('search', value || null);
  }, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    debouncedSearch(value);
  };

  const clearAllFilters = () => {
    router.push(`/${locale}/promptbibliotek`);
    setSearchValue('');
  };

  const activeFilters = [
    currentCategory && { key: 'category', value: currentCategory, label: categories.find(c => c.slug === currentCategory)?.name },
    currentTool && { key: 'tool', value: currentTool, label: currentTool },
    currentDifficulty && { key: 'difficulty', value: currentDifficulty, label: difficulties.find(d => d.value === currentDifficulty)?.label[locale as 'da' | 'en'] },
  ].filter(Boolean) as Array<{ key: string; value: string; label: string }>;

  return (
    <div className="mb-8 space-y-4">
      {/* Search and Filters Row */}
      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="search"
            value={searchValue}
            onChange={handleSearchChange}
            placeholder={locale === 'da' ? 'Søg prompts...' : 'Search prompts...'}
            className="w-full pl-10 pr-4 py-2 bg-bg-card border border-white/10 rounded-lg
                      text-text-body placeholder-text-muted
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={currentCategory || ''}
            onChange={(e) => updateFilters('category', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle kategorier' : 'All categories'}</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>{cat.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* AI Tool Filter */}
        <div className="relative">
          <select
            value={currentTool || ''}
            onChange={(e) => updateFilters('tool', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle værktøjer' : 'All tools'}</option>
            {aiTools.map((tool) => (
              <option key={tool} value={tool}>{tool}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>

        {/* Difficulty Filter */}
        <div className="relative">
          <select
            value={currentDifficulty || ''}
            onChange={(e) => updateFilters('difficulty', e.target.value || null)}
            className="appearance-none bg-bg-card border border-white/10 rounded-lg
                      px-4 py-2 pr-10 text-text-body cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <option value="">{locale === 'da' ? 'Alle niveauer' : 'All levels'}</option>
            {difficulties.map((diff) => (
              <option key={diff.value} value={diff.value}>
                {diff.label[locale as 'da' | 'en']}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              onClick={() => updateFilters(filter.key, null)}
              className="flex items-center gap-1 px-3 py-1 rounded-full text-sm
                        bg-accent-primary/20 text-accent-primary
                        hover:bg-accent-primary/30 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              {filter.label}
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            onClick={clearAllFilters}
            className="px-3 py-1 rounded-full text-sm text-text-muted
                      hover:text-text-body transition-colors
                      focus:outline-none focus:underline"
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
// Tilføj til components/ui/Skeleton.tsx

export function PromptCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6 animate-pulse">
      <div className="flex justify-between mb-4">
        <div className="space-y-2 flex-1">
          <div className="h-5 bg-bg-hover rounded w-3/4" />
          <div className="h-4 bg-bg-hover rounded w-full" />
        </div>
        <div className="h-6 bg-bg-hover rounded w-16 ml-4" />
      </div>
      <div className="bg-bg-primary rounded-lg p-4 mb-4 space-y-2">
        <div className="h-3 bg-bg-hover rounded" />
        <div className="h-3 bg-bg-hover rounded w-5/6" />
        <div className="h-3 bg-bg-hover rounded w-4/6" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="h-5 bg-bg-hover rounded w-16" />
        <div className="h-5 bg-bg-hover rounded w-20" />
      </div>
      <div className="flex gap-3">
        <div className="h-10 bg-bg-hover rounded flex-1" />
        <div className="h-10 bg-bg-hover rounded w-12" />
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
  "prompts": {
    "title": "Promptbibliotek",
    "subtitle": "Find den perfekte prompt til enhver opgave. Kopier, tilpas og brug.",
    "featured": "Populære prompts",
    "noResults": "Ingen prompts fundet med de valgte filtre",
    "copied": "Kopieret!",
    "copy": "Kopier",
    "variables": "Variabler",
    "tips": "Tips til brug",
    "exampleOutput": "Eksempel på output"
  }
}

// en.json
{
  "prompts": {
    "title": "Prompt Library",
    "subtitle": "Find the perfect prompt for any task. Copy, customize and use.",
    "featured": "Popular prompts",
    "noResults": "No prompts found with selected filters",
    "copied": "Copied!",
    "copy": "Copy",
    "variables": "Variables",
    "tips": "Usage tips",
    "exampleOutput": "Example output"
  }
}
```

---

## ✅ KRAV

1. ✅ Toast notification system
2. ✅ Copy button med animation (Kopier → Kopieret! ✓)
3. ✅ Variable highlighting i accent-farve
4. ✅ Debounced søgning (300ms)
5. ✅ Filter chips der kan fjernes
6. ✅ Skeleton loaders
7. ✅ Fokus states på alle elementer
8. ✅ Clipboard API med fallback

Implementer dette med Firebase Firestore som database.
