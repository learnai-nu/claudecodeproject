'use client';

import { useMemo } from 'react';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const html = useMemo(() => {
    let processed = content;

    // Headers
    processed = processed.replace(/^### (.*$)/gim, '<h3 class="text-xl font-semibold text-text-heading mt-8 mb-4">$1</h3>');
    processed = processed.replace(/^## (.*$)/gim, '<h2 class="text-2xl font-semibold text-text-heading mt-10 mb-4">$1</h2>');
    processed = processed.replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold text-text-heading mt-10 mb-6">$1</h1>');

    // Bold and italic
    processed = processed.replace(/\*\*\*(.*?)\*\*\*/gim, '<strong><em>$1</em></strong>');
    processed = processed.replace(/\*\*(.*?)\*\*/gim, '<strong class="font-semibold text-text-heading">$1</strong>');
    processed = processed.replace(/\*(.*?)\*/gim, '<em>$1</em>');

    // Links
    processed = processed.replace(
      /\[([^\]]+)\]\(([^)]+)\)/gim,
      '<a href="$2" class="text-accent-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    // Code blocks
    processed = processed.replace(
      /```(\w+)?\n([\s\S]*?)```/gim,
      '<pre class="bg-bg-card rounded-lg p-4 overflow-x-auto my-6 border border-white/10"><code class="text-sm text-text-body">$2</code></pre>'
    );

    // Inline code
    processed = processed.replace(
      /`([^`]+)`/gim,
      '<code class="bg-bg-card px-1.5 py-0.5 rounded text-sm text-accent-primary">$1</code>'
    );

    // Unordered lists
    processed = processed.replace(/^\s*[-*]\s+(.+)$/gim, '<li class="ml-4 text-text-body">$1</li>');
    processed = processed.replace(/(<li.*<\/li>\n?)+/gim, '<ul class="list-disc list-inside space-y-2 my-4">$&</ul>');

    // Ordered lists
    processed = processed.replace(/^\s*\d+\.\s+(.+)$/gim, '<li class="ml-4 text-text-body">$1</li>');

    // Blockquotes
    processed = processed.replace(
      /^>\s+(.+)$/gim,
      '<blockquote class="border-l-4 border-accent-primary pl-4 my-4 italic text-text-secondary">$1</blockquote>'
    );

    // Horizontal rule
    processed = processed.replace(/^---$/gim, '<hr class="my-8 border-white/10" />');

    // Paragraphs
    processed = processed.replace(/\n\n/gim, '</p><p class="text-text-body leading-relaxed mb-4">');

    // Line breaks
    processed = processed.replace(/\n/gim, '<br />');

    return `<p class="text-text-body leading-relaxed mb-4">${processed}</p>`;
  }, [content]);

  return (
    <div
      className="prose-content"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
