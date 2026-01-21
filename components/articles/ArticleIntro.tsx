import { Lightbulb } from 'lucide-react';

interface ArticleIntroProps {
  intro: string;
  locale: 'da' | 'en';
}

export function ArticleIntro({ intro, locale }: ArticleIntroProps) {
  return (
    <div className="relative p-6 rounded-xl bg-accent-primary/10 border border-accent-primary/20
                    backdrop-blur-sm">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent-primary/20
                       flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-accent-primary" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-accent-primary mb-2">
            {locale === 'da' ? 'Hovedpointer' : 'Key Points'}
          </h2>
          <p className="text-text-body leading-relaxed">
            {intro}
          </p>
        </div>
      </div>
    </div>
  );
}
