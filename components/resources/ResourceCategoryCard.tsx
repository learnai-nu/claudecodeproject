'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Headphones, BookOpen, Youtube, ArrowRight } from 'lucide-react';

interface ResourceCategoryCardProps {
  type: 'podcast' | 'bog' | 'youtube';
  count: number;
}

const categoryConfig = {
  podcast: {
    icon: Headphones,
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    hoverGlow: 'hover:shadow-green-500/20',
  },
  bog: {
    icon: BookOpen,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    hoverGlow: 'hover:shadow-blue-500/20',
  },
  youtube: {
    icon: Youtube,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    hoverGlow: 'hover:shadow-red-500/20',
  },
};

const routeMap = {
  podcast: 'podcasts',
  bog: 'boeger',
  youtube: 'youtube',
};

export function ResourceCategoryCard({ type, count }: ResourceCategoryCardProps) {
  const locale = useLocale();
  const t = useTranslations('resources');
  const config = categoryConfig[type];
  const Icon = config.icon;

  return (
    <Link
      href={`/${locale}/ressourcer/${routeMap[type]}`}
      className={`group block p-6 rounded-xl border transition-all duration-300
                  bg-bg-card ${config.borderColor}
                  hover:shadow-lg ${config.hoverGlow}
                  focus:outline-none focus:ring-2 focus:ring-accent-primary
                  focus:ring-offset-2 focus:ring-offset-bg-primary`}
    >
      <div className={`w-12 h-12 rounded-xl ${config.bgColor} flex items-center
                      justify-center mb-4`}>
        <Icon className={`w-6 h-6 ${config.color}`} aria-hidden="true" />
      </div>

      <h3 className="text-lg font-semibold text-text-heading mb-2
                    group-hover:text-accent-primary transition-colors">
        {t(`categories.${type}.title`)}
      </h3>

      <p className="text-sm text-text-secondary mb-4">
        {t(`categories.${type}.description`)}
      </p>

      <div className="flex items-center justify-between">
        <span className="text-sm text-text-muted">
          {count} {t(`categories.${type}.countLabel`)}
        </span>
        <span className={`flex items-center gap-1 text-sm font-medium ${config.color}
                         group-hover:gap-2 transition-all`}>
          {t('viewAll')}
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
