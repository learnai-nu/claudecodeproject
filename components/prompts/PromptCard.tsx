'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Copy, Check, ChevronRight } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { incrementCopyCount } from '@/lib/services/prompts';
import { Prompt } from '@/lib/types';

interface PromptCardProps {
  prompt: Prompt;
}

// Highlight [VARIABLES] in prompt text
function highlightVariables(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, index) => {
    if (part.match(/^\[[^\]]+\]$/)) {
      return (
        <span key={index} className="text-accent-secondary font-semibold">
          {part}
        </span>
      );
    }
    return part;
  });
}

export function PromptCard({ prompt }: PromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const locale = useLocale() as 'da' | 'en';
  const { showToast } = useToast();

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAnimating) return;

    setIsAnimating(true);

    try {
      await navigator.clipboard.writeText(prompt.promptText);
      setCopied(true);
      showToast(locale === 'da' ? 'Kopieret til udklipsholder!' : 'Copied to clipboard!', 'success');

      // Increment copy count (fire and forget)
      incrementCopyCount(prompt.id).catch(console.error);

      setTimeout(() => {
        setCopied(false);
        setIsAnimating(false);
      }, 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = prompt.promptText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);

      setCopied(true);
      showToast(locale === 'da' ? 'Kopieret!' : 'Copied!', 'success');

      setTimeout(() => {
        setCopied(false);
        setIsAnimating(false);
      }, 2000);
    }
  };

  // Get first 3-4 lines for preview
  const previewLines = prompt.promptText.split('\n').slice(0, 4).join('\n');
  const hasMore = prompt.promptText.split('\n').length > 4;

  const difficultyLabels = {
    begynder: { da: 'Begynder', en: 'Beginner' },
    øvet: { da: 'Øvet', en: 'Intermediate' },
    ekspert: { da: 'Ekspert', en: 'Expert' }
  };

  return (
    <div className="bg-bg-card rounded-xl border border-white/10 overflow-hidden
                    hover:border-white/20 transition-all duration-300">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <Link
              href={`/${locale}/promptbibliotek/${prompt.slug}`}
              className="font-semibold text-text-heading hover:text-accent-primary
                        transition-colors line-clamp-1
                        focus:outline-none focus:underline"
            >
              {prompt.title}
            </Link>
            <p className="text-sm text-text-secondary mt-1 line-clamp-2">
              {prompt.description}
            </p>
          </div>

          {/* AI Tool Badge */}
          <span className="flex-shrink-0 px-2 py-1 rounded text-xs font-medium
                          bg-accent-primary/20 text-accent-primary">
            {prompt.aiTool}
          </span>
        </div>

        {/* Prompt Preview */}
        <div className="relative bg-bg-primary rounded-lg p-4 mb-4 font-mono text-sm">
          <pre className="text-text-secondary whitespace-pre-wrap line-clamp-4 overflow-hidden">
            {highlightVariables(previewLines)}
          </pre>
          {hasMore && (
            <div className="absolute bottom-0 left-0 right-0 h-8
                           bg-gradient-to-t from-bg-primary to-transparent" />
          )}
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-text-muted mb-4">
          <span className="px-2 py-0.5 rounded bg-bg-hover">
            {difficultyLabels[prompt.difficulty as keyof typeof difficultyLabels]?.[locale] || prompt.difficulty}
          </span>
          <span>{prompt.copyCount} {locale === 'da' ? 'kopier' : 'copies'}</span>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleCopy}
            disabled={isAnimating}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                       font-medium text-sm transition-all duration-200
                       focus:outline-none focus:ring-2 focus:ring-accent-primary
                       ${copied
                         ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                         : 'bg-accent-primary text-white hover:bg-accent-primary/80'}
                       ${isAnimating ? 'animate-pulse' : ''}`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                {locale === 'da' ? 'Kopieret!' : 'Copied!'}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {locale === 'da' ? 'Kopier' : 'Copy'}
              </>
            )}
          </button>

          <Link
            href={`/${locale}/promptbibliotek/${prompt.slug}`}
            className="flex items-center justify-center px-4 py-2.5 rounded-lg
                      bg-bg-hover text-text-body text-sm font-medium
                      hover:bg-bg-elevated transition-colors
                      focus:outline-none focus:ring-2 focus:ring-accent-primary"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
