import { Suspense } from 'react';
import { getCourses, getCourseCategories } from '@/lib/services/courses';
import { CourseCard } from '@/components/courses/CourseCard';
import { CourseFilters } from '@/components/courses/CourseFilters';
import { CourseCardSkeleton } from '@/components/ui/Skeleton';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';

interface Props {
  params: { locale: Locale };
  searchParams: {
    category?: string;
    level?: string;
    format?: string;
    industry?: string;
    priceMax?: string;
    search?: string;
  };
}

export async function generateMetadata({ params: { locale } }: Props) {
  const t = await getTranslations({ locale, namespace: 'courses' });
  return {
    title: t('title'),
    description: t('subtitle'),
  };
}

export default async function CoursesPage({ params: { locale }, searchParams }: Props) {
  const t = await getTranslations('courses');

  const [courses, categories] = await Promise.all([
    getCourses(locale, {
      category: searchParams.category,
      level: searchParams.level,
      format: searchParams.format,
      industry: searchParams.industry,
      priceMax: searchParams.priceMax ? parseInt(searchParams.priceMax) : undefined,
      search: searchParams.search,
    }),
    getCourseCategories(locale),
  ]);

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
        <CourseFilters
          categories={categories}
          currentFilters={searchParams}
          locale={locale}
          resultCount={courses.length}
        />

        {/* Course Grid */}
        <Suspense fallback={<CourseListSkeleton />}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} locale={locale} />
            ))}
          </div>

          {courses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-secondary">{t('noResults')}</p>
            </div>
          )}
        </Suspense>
      </div>
    </main>
  );
}

function CourseListSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 9 }).map((_, i) => (
        <CourseCardSkeleton key={i} />
      ))}
    </div>
  );
}
