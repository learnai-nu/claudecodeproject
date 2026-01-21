# GOOGLE AI STUDIO PROMPT 4: Kursusbibliotek
## Version 3.0 - Firebase/Firestore Edition

Udvid Learnai.nu projektet med et Kursusbibliotek.

---

## PROMPT

Udvid Learnai.nu projektet med et Kursusbibliotek der viser eksterne AI-kurser fra forskellige udbydere.

**VIGTIGT:** Alle sider og queries skal respektere den aktive locale fra URL'en (`/[locale]/kurser`).

---

## 🗄️ FIRESTORE COLLECTIONS

### Collection: `courses`
```typescript
interface CourseDoc {
  // Basis info
  title: string;
  slug: string;
  shortDescription: string;         // Max 200 tegn til kort
  fullDescription: string;          // Markdown
  
  // Kategorisering
  category: string;
  industries: string[];             // ['alle', 'it-tech', 'finans', etc.]
  level: 'begynder' | 'øvet' | 'ekspert' | 'alle';
  
  // Pris
  price: number | null;
  priceCurrency: string;            // 'DKK', 'EUR', 'USD'
  priceNote: string | null;         // 'eks. moms', 'early bird', etc.
  isFree: boolean;
  
  // Praktisk info
  duration: string;                 // '4 timer', '2 dage', '6 uger'
  format: 'online' | 'fysisk' | 'hybrid' | 'selvstudium';
  
  // Udbyder
  provider: string;
  providerUrl: string | null;
  externalUrl: string;              // Link til kurset
  
  // Features
  benefits: string[];               // Konkrete udbytter
  certificate: boolean;
  
  // Billede
  imageUrl: string | null;
  imageAlt: string | null;
  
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

### Firestore Indexes:
```json
{
  "indexes": [
    {
      "collectionGroup": "courses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" },
        { "fieldPath": "featured", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "courses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "category", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" }
      ]
    },
    {
      "collectionGroup": "courses",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "locale", "order": "ASCENDING" },
        { "fieldPath": "level", "order": "ASCENDING" },
        { "fieldPath": "published", "order": "ASCENDING" }
      ]
    }
  ]
}
```

---

## 📦 COURSE SERVICE (lib/services/courses.ts)

```typescript
import { 
  collection, query, where, orderBy, limit, getDocs, getDoc, doc 
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Locale } from '@/i18n.config';

export interface Course {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  industries: string[];
  level: string;
  price: number | null;
  priceCurrency: string;
  priceNote: string | null;
  isFree: boolean;
  duration: string;
  format: string;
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
  const coursesRef = collection(db, 'courses');
  
  let constraints: any[] = [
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
  
  let courses = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Course[];
  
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

export async function getCourseBySlug(locale: Locale, slug: string): Promise<Course | null> {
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
  
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  } as Course;
}

export async function getCategories(locale: Locale): Promise<string[]> {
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
```

---

## 🧩 COURSE FILTERS (PROGRESSIVE DISCLOSURE)

```tsx
// components/courses/CourseFilters.tsx
'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, ChevronDown, X, SlidersHorizontal } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

interface CourseFiltersProps {
  categories: string[];
  currentFilters: {
    category?: string;
    level?: string;
    format?: string;
    industry?: string;
    priceMax?: string;
    search?: string;
  };
  locale: string;
  resultCount: number;
}

export function CourseFilters({ categories, currentFilters, locale, resultCount }: CourseFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [searchValue, setSearchValue] = useState(currentFilters.search || '');

  const levels = [
    { value: 'begynder', da: 'Begynder', en: 'Beginner' },
    { value: 'øvet', da: 'Øvet', en: 'Intermediate' },
    { value: 'ekspert', da: 'Ekspert', en: 'Expert' },
    { value: 'alle', da: 'Alle niveauer', en: 'All levels' },
  ];

  const formats = [
    { value: 'online', da: 'Online', en: 'Online' },
    { value: 'fysisk', da: 'Fysisk', en: 'In-person' },
    { value: 'hybrid', da: 'Hybrid', en: 'Hybrid' },
    { value: 'selvstudium', da: 'Selvstudium', en: 'Self-paced' },
  ];

  const industries = [
    { value: 'alle', da: 'Alle brancher', en: 'All industries' },
    { value: 'it-tech', da: 'IT & Tech', en: 'IT & Tech' },
    { value: 'finans', da: 'Finans', en: 'Finance' },
    { value: 'marketing', da: 'Marketing', en: 'Marketing' },
    { value: 'hr', da: 'HR', en: 'HR' },
    { value: 'offentlig', da: 'Offentlig sektor', en: 'Public sector' },
  ];

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/${locale}/kurser?${params.toString()}`);
  };

  const debouncedSearch = useDebouncedCallback((value: string) => {
    updateFilter('search', value || null);
  }, 300);

  const clearAllFilters = () => {
    router.push(`/${locale}/kurser`);
    setSearchValue('');
  };

  // Build active filters for chips
  const activeFilters = Object.entries(currentFilters)
    .filter(([key, value]) => value && key !== 'search')
    .map(([key, value]) => ({ key, value: value as string }));

  return (
    <div className="mb-8 space-y-4">
      {/* Primary Filters Row */}
      <div className="flex flex-wrap gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              debouncedSearch(e.target.value);
            }}
            placeholder={locale === 'da' ? 'Søg kurser...' : 'Search courses...'}
            className="w-full pl-10 pr-4 py-2 bg-bg-card border border-white/10 rounded-lg
                      text-text-body placeholder-text-muted
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          />
        </div>

        {/* Category (Primary) */}
        <FilterSelect
          value={currentFilters.category || ''}
          onChange={(v) => updateFilter('category', v || null)}
          options={[{ value: '', label: locale === 'da' ? 'Alle kategorier' : 'All categories' }, 
                   ...categories.map(c => ({ value: c, label: c }))]}
        />

        {/* Level (Primary) */}
        <FilterSelect
          value={currentFilters.level || ''}
          onChange={(v) => updateFilter('level', v || null)}
          options={[{ value: '', label: locale === 'da' ? 'Alle niveauer' : 'All levels' },
                   ...levels.map(l => ({ value: l.value, label: l[locale as 'da' | 'en'] }))]}
        />

        {/* More Filters Button */}
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors
                     focus:outline-none focus:ring-2 focus:ring-accent-primary
                     ${showAdvanced 
                       ? 'bg-accent-primary/20 border-accent-primary text-accent-primary' 
                       : 'bg-bg-card border-white/10 text-text-body hover:bg-bg-hover'}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {locale === 'da' ? 'Flere filtre' : 'More filters'}
        </button>
      </div>

      {/* Advanced Filters (Collapsible) */}
      {showAdvanced && (
        <div className="flex flex-wrap gap-4 p-4 bg-bg-card rounded-lg border border-white/10">
          {/* Industry */}
          <FilterSelect
            value={currentFilters.industry || ''}
            onChange={(v) => updateFilter('industry', v || null)}
            options={industries.map(i => ({ value: i.value, label: i[locale as 'da' | 'en'] }))}
            label={locale === 'da' ? 'Branche' : 'Industry'}
          />

          {/* Format */}
          <FilterSelect
            value={currentFilters.format || ''}
            onChange={(v) => updateFilter('format', v || null)}
            options={[{ value: '', label: locale === 'da' ? 'Alle formater' : 'All formats' },
                     ...formats.map(f => ({ value: f.value, label: f[locale as 'da' | 'en'] }))]}
            label={locale === 'da' ? 'Format' : 'Format'}
          />

          {/* Price Range */}
          <div>
            <label className="block text-xs text-text-muted mb-1">
              {locale === 'da' ? 'Max pris' : 'Max price'}
            </label>
            <input
              type="number"
              value={currentFilters.priceMax || ''}
              onChange={(e) => updateFilter('priceMax', e.target.value || null)}
              placeholder="DKK"
              className="w-32 px-3 py-2 bg-bg-primary border border-white/10 rounded-lg
                        text-text-body focus:outline-none focus:ring-2 focus:ring-accent-primary"
            />
          </div>
        </div>
      )}

      {/* Active Filter Chips + Result Count */}
      <div className="flex flex-wrap items-center gap-2">
        {activeFilters.map((filter) => (
          <button
            key={filter.key}
            onClick={() => updateFilter(filter.key, null)}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-sm
                      bg-accent-primary/20 text-accent-primary
                      hover:bg-accent-primary/30 transition-colors"
          >
            {filter.value}
            <X className="w-3 h-3" />
          </button>
        ))}
        
        {activeFilters.length > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-text-muted hover:text-text-body"
          >
            {locale === 'da' ? 'Ryd alle' : 'Clear all'}
          </button>
        )}

        {/* Result Count */}
        <span className="ml-auto text-sm text-text-muted">
          <span className="font-semibold text-text-body">{resultCount}</span>
          {' '}{locale === 'da' ? 'kurser matcher' : 'courses match'}
        </span>
      </div>
    </div>
  );
}

// Helper component for filter selects
function FilterSelect({ 
  value, 
  onChange, 
  options, 
  label 
}: { 
  value: string; 
  onChange: (v: string) => void; 
  options: Array<{ value: string; label: string }>;
  label?: string;
}) {
  return (
    <div>
      {label && <label className="block text-xs text-text-muted mb-1">{label}</label>}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-bg-card border border-white/10 rounded-lg
                    px-4 py-2 pr-10 text-text-body cursor-pointer
                    focus:outline-none focus:ring-2 focus:ring-accent-primary"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
      </div>
    </div>
  );
}
```

---

## 🧩 COURSE CARD

```tsx
// components/courses/CourseCard.tsx
import Link from 'next/link';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { Clock, Users, Award, ExternalLink } from 'lucide-react';
import { Course } from '@/lib/services/courses';

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const locale = useLocale() as 'da' | 'en';

  const formatPrice = () => {
    if (course.isFree) return locale === 'da' ? 'Gratis' : 'Free';
    if (course.price === null) return locale === 'da' ? 'Kontakt for pris' : 'Contact for price';
    return `${course.price.toLocaleString(locale)} ${course.priceCurrency}`;
  };

  const levelLabels = {
    begynder: { da: 'Begynder', en: 'Beginner' },
    øvet: { da: 'Øvet', en: 'Intermediate' },
    ekspert: { da: 'Ekspert', en: 'Expert' },
    alle: { da: 'Alle niveauer', en: 'All levels' },
  };

  return (
    <div className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                    hover:border-white/20 transition-all duration-300 flex flex-col">
      {/* Image */}
      <div className="relative aspect-video bg-bg-hover">
        {course.imageUrl ? (
          <Image
            src={course.imageUrl}
            alt={course.imageAlt || course.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl">📚</span>
          </div>
        )}
        
        {/* Price badge */}
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold
                       bg-bg-primary/90 backdrop-blur text-text-heading">
          {formatPrice()}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-2 text-xs text-text-muted">
          {course.provider}
        </div>
        
        <h3 className="font-semibold text-text-heading line-clamp-2 mb-2">
          {course.title}
        </h3>
        
        <p className="text-sm text-text-secondary line-clamp-2 mb-4">
          {course.shortDescription}
        </p>

        {/* Meta */}
        <div className="flex flex-wrap gap-3 text-xs text-text-muted mb-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {course.duration}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {levelLabels[course.level as keyof typeof levelLabels]?.[locale] || course.level}
          </span>
          {course.certificate && (
            <span className="flex items-center gap-1">
              <Award className="w-3 h-3" />
              {locale === 'da' ? 'Certifikat' : 'Certificate'}
            </span>
          )}
        </div>

        {/* Benefits preview */}
        {course.benefits.length > 0 && (
          <ul className="text-sm text-text-secondary space-y-1 mb-4">
            {course.benefits.slice(0, 2).map((benefit, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-accent-primary">✓</span>
                <span className="line-clamp-1">{benefit}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-3">
          <Link
            href={`/${locale}/kurser/${course.slug}`}
            className="flex-1 text-center px-4 py-2 rounded-lg
                      bg-bg-hover text-text-body text-sm font-medium
                      hover:bg-bg-elevated transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            {locale === 'da' ? 'Læs mere' : 'Learn more'}
          </Link>
          <a
            href={course.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center px-4 py-2 rounded-lg
                      bg-accent-primary text-white text-sm font-medium
                      hover:bg-accent-primary/80 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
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
  "courses": {
    "title": "Kursusbibliotek",
    "subtitle": "Find det perfekte AI-kursus til dig eller dit team",
    "noResults": "Ingen kurser fundet med de valgte filtre",
    "benefits": "Det får du ud af kurset",
    "practicalInfo": "Praktisk information",
    "aboutProvider": "Om udbyderen",
    "signUp": "Tilmeld dig"
  }
}

// en.json
{
  "courses": {
    "title": "Course Library",
    "subtitle": "Find the perfect AI course for you or your team",
    "noResults": "No courses found with selected filters",
    "benefits": "What you'll learn",
    "practicalInfo": "Practical information",
    "aboutProvider": "About the provider",
    "signUp": "Sign up"
  }
}
```

---

## ✅ KRAV

1. ✅ Progressive disclosure filters (primære synlige, sekundære bag knap)
2. ✅ Live result counter
3. ✅ Active filter chips med fjern-knap
4. ✅ URL-baserede filtre (shareable)
5. ✅ Debounced search
6. ✅ Skeleton loaders
7. ✅ Fokus states
8. ✅ External links med rel="noopener noreferrer"

Implementer dette med Firebase Firestore som database.
