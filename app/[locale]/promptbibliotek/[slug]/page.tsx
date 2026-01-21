import { notFound } from 'next/navigation';
import { getPromptBySlug, getRelatedPrompts, incrementViewCount } from '@/lib/services/prompts';
import { PromptCard } from '@/components/prompts/PromptCard';
import { PromptCopyButton } from '@/components/prompts/PromptCopyButton';
import { getTranslations } from 'next-intl/server';
import { Locale } from '@/i18n.config';
import { Lightbulb, Info } from 'lucide-react';

interface Props {
  params: { locale: Locale; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: Props) {
  const prompt = await getPromptBySlug(locale, slug);
  if (!prompt) return {};

  return {
    title: prompt.title,
    description: prompt.description,
  };
}

// Highlight [VARIABLES] in prompt text
function highlightVariables(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, index) => {
    if (part.match(/^\[[^\]]+\]$/)) {
      return (
        <span key={index} className="text-accent-secondary font-semibold bg-accent-secondary/10 px-1 rounded">
          {part}
        </span>
      );
    }
    return part;
  });
}

export default async function PromptDetailPage({ params: { locale, slug } }: Props) {
  const t = await getTranslations('prompts');
  const prompt = await getPromptBySlug(locale, slug);

  if (!prompt) {
    notFound();
  }

  // Increment view count (fire and forget)
  incrementViewCount(prompt.id);

  const relatedPrompts = await getRelatedPrompts(locale, prompt, 3);

  const difficultyLabels = {
    begynder: { da: 'Begynder', en: 'Beginner' },
    øvet: { da: 'Øvet', en: 'Intermediate' },
    ekspert: { da: 'Ekspert', en: 'Expert' }
  };

  return (
    <main id="main-content" className="min-h-screen bg-bg-primary py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-semibold
                          bg-accent-primary/20 text-accent-primary">
              {prompt.aiTool}
            </span>
            <span className="px-2 py-0.5 rounded bg-bg-hover text-xs text-text-muted">
              {difficultyLabels[prompt.difficulty as keyof typeof difficultyLabels]?.[locale] || prompt.difficulty}
            </span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold text-text-heading mb-4">
            {prompt.title}
          </h1>

          <p className="text-lg text-text-secondary">
            {prompt.description}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-4 mt-4 text-sm text-text-muted">
            <span>{prompt.copyCount} {locale === 'da' ? 'kopier' : 'copies'}</span>
            <span>•</span>
            <span>{prompt.viewCount} {locale === 'da' ? 'visninger' : 'views'}</span>
          </div>
        </header>

        {/* Prompt Text */}
        <section className="mb-8">
          <div className="bg-bg-card rounded-xl border border-white/10 overflow-hidden">
            <div className="p-6">
              <pre className="font-mono text-text-body whitespace-pre-wrap text-sm leading-relaxed">
                {highlightVariables(prompt.promptText)}
              </pre>
            </div>
            <div className="p-4 bg-bg-hover border-t border-white/10">
              <PromptCopyButton prompt={prompt} locale={locale} />
            </div>
          </div>
        </section>

        {/* Variables */}
        {prompt.variables && prompt.variables.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text-heading mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-accent-primary" />
              {t('variables')}
            </h2>
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <ul className="space-y-3">
                {prompt.variables.map((variable, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="px-2 py-0.5 rounded bg-accent-secondary/20 text-accent-secondary
                                    font-mono text-sm flex-shrink-0">
                      [{variable.name}]
                    </span>
                    <span className="text-text-secondary text-sm">
                      {variable.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Tips */}
        {prompt.tips && (
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text-heading mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-accent-primary" />
              {t('tips')}
            </h2>
            <div className="bg-accent-primary/10 border border-accent-primary/20 rounded-xl p-6">
              <p className="text-text-body leading-relaxed whitespace-pre-wrap">
                {prompt.tips}
              </p>
            </div>
          </section>
        )}

        {/* Example Output */}
        {prompt.exampleOutput && (
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text-heading mb-4">
              {t('exampleOutput')}
            </h2>
            <div className="bg-bg-card rounded-xl border border-white/10 p-6">
              <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                {prompt.exampleOutput}
              </p>
            </div>
          </section>
        )}

        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-12 pt-8 border-t border-white/10">
            {prompt.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-sm bg-bg-card text-text-secondary
                          border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Related Prompts */}
        {relatedPrompts.length > 0 && (
          <section className="pt-8 border-t border-white/10">
            <h2 className="text-2xl font-semibold text-text-heading mb-8">
              {locale === 'da' ? 'Relaterede prompts' : 'Related prompts'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPrompts.map((related) => (
                <PromptCard key={related.id} prompt={related} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
