'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import { incrementCopyCount } from '@/lib/services/prompts';
import { Prompt } from '@/lib/types';

interface PromptCopyButtonProps {
  prompt: Prompt;
  locale: string;
}

export function PromptCopyButton({ prompt, locale }: PromptCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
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

  return (
    <button
      onClick={handleCopy}
      disabled={isAnimating}
      className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg
                 font-medium transition-all duration-200
                 focus:outline-none focus:ring-2 focus:ring-accent-primary
                 ${copied
                   ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                   : 'bg-accent-primary text-white hover:bg-accent-primary/80'}
                 ${isAnimating ? 'animate-pulse' : ''}`}
    >
      {copied ? (
        <>
          <Check className="w-5 h-5" />
          {locale === 'da' ? 'Kopieret til udklipsholder!' : 'Copied to clipboard!'}
        </>
      ) : (
        <>
          <Copy className="w-5 h-5" />
          {locale === 'da' ? 'Kopier prompt' : 'Copy prompt'}
        </>
      )}
    </button>
  );
}
