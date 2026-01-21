import Link from 'next/link';
import Image from 'next/image';
import { Clock, Users, Award, ExternalLink } from 'lucide-react';
import { Course } from '@/lib/types';

interface CourseCardProps {
  course: Course;
  locale: 'da' | 'en';
}

export function CourseCard({ course, locale }: CourseCardProps) {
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
            <span className="text-4xl opacity-30">📚</span>
          </div>
        )}

        {/* Price badge */}
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold
                       bg-bg-primary/90 backdrop-blur text-text-heading">
          {formatPrice()}
        </div>

        {/* Featured badge */}
        {course.featured && (
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold
                         bg-accent-primary text-white">
            {locale === 'da' ? 'Anbefalet' : 'Featured'}
          </div>
        )}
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
            <span className="flex items-center gap-1 text-accent-primary">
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
                <span className="text-accent-primary flex-shrink-0">✓</span>
                <span className="line-clamp-1">{benefit}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Actions */}
        <div className="mt-auto flex gap-3">
          <Link
            href={`/${locale}/kurser/${course.slug}`}
            className="flex-1 text-center px-4 py-2.5 rounded-lg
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
            className="flex items-center justify-center px-4 py-2.5 rounded-lg
                      bg-accent-primary text-white text-sm font-medium
                      hover:bg-accent-primary/80 transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
            aria-label={locale === 'da' ? 'Gå til kursus' : 'Go to course'}
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
