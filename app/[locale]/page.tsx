import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import Link from 'next/link';
import { ArrowRight, Newspaper, BookOpen, Lightbulb, Sparkles, GraduationCap, Calendar, Headphones } from 'lucide-react';
import { getArticlesByType } from '@/lib/services/articles';
import { getPrompts } from '@/lib/services/prompts';
import { getCourses } from '@/lib/services/courses';
import { getUpcomingEvents } from '@/lib/services/events';
import { getResources } from '@/lib/services/resources';

interface Props {
  params: { locale: Locale };
}

export default async function HomePage({ params: { locale } }: Props) {
  const t = await getTranslations('home');
  const tNav = await getTranslations('nav');

  // Fetch latest items for each category
  const [news, knowledge, guides, prompts, courses, events, resources] = await Promise.all([
    getArticlesByType(locale, 'nyhed', 3),
    getArticlesByType(locale, 'viden', 3),
    getArticlesByType(locale, 'guide', 3),
    getPrompts(locale, { limit: 3 }),
    getCourses(locale, { limit: 3 }),
    getUpcomingEvents(locale, { limit: 3 }),
    getResources(locale, { limit: 3 }),
  ]);

  const categories = [
    {
      key: 'news',
      href: `/${locale}/nyheder`,
      icon: Newspaper,
      color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      label: tNav('news'),
      items: news.map(a => ({ title: a.title, slug: a.slug, href: `/${locale}/nyheder/${a.slug}` })),
    },
    {
      key: 'knowledge',
      href: `/${locale}/viden`,
      icon: BookOpen,
      color: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      label: tNav('knowledge'),
      items: knowledge.map(a => ({ title: a.title, slug: a.slug, href: `/${locale}/viden/${a.slug}` })),
    },
    {
      key: 'guides',
      href: `/${locale}/guides`,
      icon: Lightbulb,
      color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      label: tNav('guides'),
      items: guides.map(a => ({ title: a.title, slug: a.slug, href: `/${locale}/guides/${a.slug}` })),
    },
    {
      key: 'prompts',
      href: `/${locale}/promptbibliotek`,
      icon: Sparkles,
      color: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      label: tNav('prompts'),
      items: prompts.map(p => ({ title: p.title, slug: p.slug, href: `/${locale}/promptbibliotek/${p.slug}` })),
    },
    {
      key: 'courses',
      href: `/${locale}/kurser`,
      icon: GraduationCap,
      color: 'bg-green-500/10 text-green-400 border-green-500/20',
      label: tNav('courses'),
      items: courses.map(c => ({ title: c.title, slug: c.slug, href: `/${locale}/kurser/${c.slug}` })),
    },
    {
      key: 'events',
      href: `/${locale}/events`,
      icon: Calendar,
      color: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      label: tNav('events'),
      items: events.map(e => ({ title: e.title, slug: e.slug, href: `/${locale}/events/${e.slug}` })),
    },
    {
      key: 'resources',
      href: `/${locale}/ressourcer`,
      icon: Headphones,
      color: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
      label: tNav('resources'),
      items: resources.map(r => ({ title: r.title, slug: r.slug, href: `/${locale}/ressourcer/${r.slug}` })),
    },
  ];

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/10 via-transparent to-accent-secondary/10" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold text-text-heading mb-4">
            {t('hero.title')}
          </h1>
          <p className="text-xl md:text-2xl text-accent-primary font-medium mb-6">
            {t('hero.subtitle')}
          </p>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto mb-8">
            {t('hero.description')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href={`/${locale}/nyheder`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg
                        bg-accent-primary text-white font-medium
                        hover:bg-accent-primary/80 transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-primary"
            >
              {t('hero.ctaNews')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/${locale}/kurser`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg
                        bg-bg-card border border-white/10 text-text-body font-medium
                        hover:bg-bg-hover transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary focus:ring-offset-2 focus:ring-offset-bg-primary"
            >
              {t('hero.ctaCourses')}
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-semibold text-text-heading mb-8 text-center">
            {t('categories')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <div
                  key={category.key}
                  className="bg-bg-card rounded-xl border border-white/5 overflow-hidden"
                >
                  {/* Category Header */}
                  <Link
                    href={category.href}
                    className="group flex items-center gap-4 p-5 border-b border-white/5
                              hover:bg-bg-hover transition-colors"
                  >
                    <div className={`w-12 h-12 rounded-xl ${category.color} border flex items-center justify-center flex-shrink-0`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold text-text-heading group-hover:text-accent-primary transition-colors">
                        {category.label}
                      </h3>
                      <p className="text-sm text-text-muted">
                        {category.items.length > 0 ? `${category.items.length} seneste` : 'Ingen indlæg endnu'}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-text-muted group-hover:text-accent-primary transition-colors" />
                  </Link>

                  {/* Latest Items */}
                  {category.items.length > 0 && (
                    <ul className="divide-y divide-white/5">
                      {category.items.map((item, index) => (
                        <li key={item.slug || index}>
                          <Link
                            href={item.href}
                            className="block px-5 py-3 text-sm text-text-body hover:bg-bg-hover
                                      hover:text-accent-primary transition-colors line-clamp-1"
                          >
                            {item.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
