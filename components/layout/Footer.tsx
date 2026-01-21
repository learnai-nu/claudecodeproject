'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

export function Footer() {
  const locale = useLocale();
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');

  const currentYear = new Date().getFullYear();

  const navItems = [
    { href: `/${locale}/nyheder`, label: tNav('news') },
    { href: `/${locale}/viden`, label: tNav('knowledge') },
    { href: `/${locale}/guides`, label: tNav('guides') },
    { href: `/${locale}/promptbibliotek`, label: tNav('prompts') },
    { href: `/${locale}/kurser`, label: tNav('courses') },
    { href: `/${locale}/events`, label: tNav('events') },
    { href: `/${locale}/ressourcer`, label: tNav('resources') },
  ];

  return (
    <footer className="bg-bg-card border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link
              href={`/${locale}`}
              className="text-xl font-bold text-text-heading hover:text-accent-primary transition-colors"
            >
              Learnai.nu
            </Link>
            <p className="mt-2 text-sm text-text-secondary max-w-md">
              The Power of the Prompt - News & Knowledge
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-text-heading mb-4">Navigation</h3>
            <ul className="space-y-2">
              {navItems.slice(0, 4).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-secondary hover:text-text-heading transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-text-heading mb-4">&nbsp;</h3>
            <ul className="space-y-2">
              {navItems.slice(4).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-secondary hover:text-text-heading transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-white/10 text-center">
          <p className="text-sm text-text-muted">
            © {currentYear} Learnai.nu. {t('copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}
