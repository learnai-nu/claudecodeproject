import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { getCourseBySlug, getRelatedCourses } from '@/lib/services/courses';
import { CourseCard } from '@/components/courses/CourseCard';
import { MarkdownRenderer } from '@/components/ui/MarkdownRenderer';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import {
  Clock,
  Users,
  Award,
  MapPin,
  ExternalLink,
  CheckCircle,
  Globe,
  Building
} from 'lucide-react';

interface Props {
  params: { locale: Locale; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: Props) {
  const course = await getCourseBySlug(locale, slug);
  if (!course) return {};

  return {
    title: course.title,
    description: course.shortDescription,
    openGraph: {
      title: course.title,
      description: course.shortDescription,
      images: course.imageUrl ? [course.imageUrl] : [],
    },
  };
}

export default async function CourseDetailPage({ params: { locale, slug } }: Props) {
  const t = await getTranslations('courses');
  const course = await getCourseBySlug(locale, slug);

  if (!course) {
    notFound();
  }

  const relatedCourses = await getRelatedCourses(locale, course, 3);

  const formatPrice = () => {
    if (course.isFree) return locale === 'da' ? 'Gratis' : 'Free';
    if (course.price === null) return locale === 'da' ? 'Kontakt for pris' : 'Contact for price';
    const price = `${course.price.toLocaleString(locale)} ${course.priceCurrency}`;
    return course.priceNote ? `${price} (${course.priceNote})` : price;
  };

  const levelLabels = {
    begynder: { da: 'Begynder', en: 'Beginner' },
    øvet: { da: 'Øvet', en: 'Intermediate' },
    ekspert: { da: 'Ekspert', en: 'Expert' },
    alle: { da: 'Alle niveauer', en: 'All levels' },
  };

  const formatLabels = {
    online: { da: 'Online', en: 'Online' },
    fysisk: { da: 'Fysisk fremmøde', en: 'In-person' },
    hybrid: { da: 'Hybrid', en: 'Hybrid' },
    selvstudium: { da: 'Selvstudium', en: 'Self-paced' },
  };

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero */}
      <div className="relative bg-bg-card border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Left: Course Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-category-courses text-white">
                  {course.category}
                </span>
                {course.certificate && (
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold
                                  bg-accent-primary/20 text-accent-primary">
                    <Award className="w-3 h-3" />
                    {locale === 'da' ? 'Certifikat' : 'Certificate'}
                  </span>
                )}
              </div>

              <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
                {course.title}
              </h1>

              <p className="text-lg text-text-secondary mb-6">
                {course.shortDescription}
              </p>

              {/* Meta info */}
              <div className="flex flex-wrap gap-4 text-sm text-text-muted mb-6">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  {levelLabels[course.level as keyof typeof levelLabels]?.[locale] || course.level}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  {formatLabels[course.format as keyof typeof formatLabels]?.[locale] || course.format}
                </span>
              </div>

              {/* Price and CTA */}
              <div className="flex items-center gap-4">
                <div>
                  <div className="text-3xl font-bold text-text-heading">
                    {formatPrice()}
                  </div>
                </div>
                <a
                  href={course.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-3 rounded-lg
                            bg-accent-primary text-white font-medium
                            hover:bg-accent-primary/80 transition-colors
                            focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-card"
                >
                  {t('signUp')}
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right: Image */}
            <div className="relative aspect-video rounded-xl overflow-hidden bg-bg-hover">
              {course.imageUrl ? (
                <Image
                  src={course.imageUrl}
                  alt={course.imageAlt || course.title}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-6xl opacity-20">📚</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Benefits */}
            {course.benefits.length > 0 && (
              <section>
                <h2 className="text-2xl font-semibold text-text-heading mb-6">
                  {t('benefits')}
                </h2>
                <ul className="space-y-3">
                  {course.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent-primary flex-shrink-0 mt-0.5" />
                      <span className="text-text-body">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Full Description */}
            <section>
              <h2 className="text-2xl font-semibold text-text-heading mb-6">
                {locale === 'da' ? 'Om kurset' : 'About the course'}
              </h2>
              <div className="prose prose-invert max-w-none">
                <MarkdownRenderer content={course.fullDescription} />
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Practical Info */}
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-text-heading mb-4">
                {t('practicalInfo')}
              </h3>
              <dl className="space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Varighed' : 'Duration'}</dt>
                    <dd className="text-text-body">{course.duration}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Format' : 'Format'}</dt>
                    <dd className="text-text-body">
                      {formatLabels[course.format as keyof typeof formatLabels]?.[locale] || course.format}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-text-muted flex-shrink-0" />
                  <div>
                    <dt className="text-xs text-text-muted">{locale === 'da' ? 'Niveau' : 'Level'}</dt>
                    <dd className="text-text-body">
                      {levelLabels[course.level as keyof typeof levelLabels]?.[locale] || course.level}
                    </dd>
                  </div>
                </div>
                {course.certificate && (
                  <div className="flex items-start gap-3">
                    <Award className="w-5 h-5 text-accent-primary flex-shrink-0" />
                    <div>
                      <dt className="text-xs text-text-muted">{locale === 'da' ? 'Certifikat' : 'Certificate'}</dt>
                      <dd className="text-text-body">{locale === 'da' ? 'Ja, inkluderet' : 'Yes, included'}</dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {/* Provider Info */}
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-text-heading mb-4">
                {t('aboutProvider')}
              </h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-bg-hover flex items-center justify-center">
                  <Building className="w-5 h-5 text-text-muted" />
                </div>
                <div>
                  <div className="font-medium text-text-heading">{course.provider}</div>
                </div>
              </div>
              {course.providerUrl && (
                <a
                  href={course.providerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-accent-primary hover:underline"
                >
                  <Globe className="w-4 h-4" />
                  {locale === 'da' ? 'Besøg hjemmeside' : 'Visit website'}
                </a>
              )}
            </div>

            {/* CTA */}
            <a
              href={course.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full px-6 py-3 rounded-lg
                        bg-accent-primary text-white font-medium
                        hover:bg-accent-primary/80 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary"
            >
              {t('signUp')}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Related Courses */}
      {relatedCourses.length > 0 && (
        <section className="bg-bg-card py-12 px-4 border-t border-white/10">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {locale === 'da' ? 'Relaterede kurser' : 'Related courses'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedCourses.map((related) => (
                <CourseCard key={related.id} course={related} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
