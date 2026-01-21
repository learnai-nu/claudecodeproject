'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SkipLink } from './SkipLink';

export function Header() {
  const locale = useLocale();
  const t = useTranslations('nav');
  const tA11y = useTranslations('accessibility');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { href: `/${locale}/nyheder`, label: t('news') },
    { href: `/${locale}/viden`, label: t('knowledge') },
    { href: `/${locale}/guides`, label: t('guides') },
    { href: `/${locale}/promptbibliotek`, label: t('prompts') },
    { href: `/${locale}/kurser`, label: t('courses') },
    { href: `/${locale}/events`, label: t('events') },
    { href: `/${locale}/ressourcer`, label: t('resources') },
  ];

  return (
    <>
      <SkipLink />
      <header className="sticky top-0 z-50 bg-bg-card/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href={`/${locale}`}
              className="text-xl font-bold text-text-heading hover:text-accent-primary transition-colors
                        focus:outline-none focus:ring-2 focus:ring-accent-primary rounded"
            >
              Learnai.nu
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-text-secondary hover:text-text-heading transition-colors
                            focus:outline-none focus:ring-2 focus:ring-accent-primary rounded px-2 py-1"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Language Switcher & Mobile Menu Button */}
            <div className="flex items-center gap-4">
              <LanguageSwitcher />

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 rounded-lg hover:bg-bg-hover transition-colors
                          focus:outline-none focus:ring-2 focus:ring-accent-primary"
                aria-label={isMenuOpen ? tA11y('menuClose') : tA11y('menuOpen')}
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? (
                  <X className="w-6 h-6 text-text-body" />
                ) : (
                  <Menu className="w-6 h-6 text-text-body" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <nav className="lg:hidden py-4 border-t border-white/10">
              <div className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-2 text-text-secondary hover:text-text-heading hover:bg-bg-hover
                              rounded-lg transition-colors
                              focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
