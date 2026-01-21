import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn('animate-pulse bg-bg-hover rounded', className)} />
  );
}

export function ArticleCardSkeleton({ variant = 'default' }: { variant?: string }) {
  return (
    <div className={cn('bg-bg-card rounded-xl overflow-hidden animate-pulse', {
      'h-full': variant === 'featured'
    })}>
      <div className={cn('bg-bg-hover', {
        'aspect-[16/10]': variant === 'featured',
        'aspect-video': variant !== 'featured'
      })} />
      <div className="p-6 space-y-4">
        <div className="h-4 bg-bg-hover rounded w-3/4" />
        <div className="h-4 bg-bg-hover rounded w-1/2" />
        {variant === 'featured' && (
          <>
            <div className="h-3 bg-bg-hover rounded w-full" />
            <div className="h-3 bg-bg-hover rounded w-5/6" />
          </>
        )}
        <div className="flex gap-4">
          <div className="h-3 bg-bg-hover rounded w-20" />
          <div className="h-3 bg-bg-hover rounded w-16" />
        </div>
      </div>
    </div>
  );
}

export function ArticleListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ArticleCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PromptCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6 animate-pulse">
      <div className="flex justify-between mb-4">
        <div className="space-y-2 flex-1">
          <div className="h-5 bg-bg-hover rounded w-3/4" />
          <div className="h-4 bg-bg-hover rounded w-full" />
        </div>
        <div className="h-6 bg-bg-hover rounded w-16 ml-4" />
      </div>
      <div className="bg-bg-primary rounded-lg p-4 mb-4 space-y-2">
        <div className="h-3 bg-bg-hover rounded" />
        <div className="h-3 bg-bg-hover rounded w-5/6" />
        <div className="h-3 bg-bg-hover rounded w-4/6" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="h-5 bg-bg-hover rounded w-16" />
        <div className="h-5 bg-bg-hover rounded w-20" />
      </div>
      <div className="flex gap-3">
        <div className="h-10 bg-bg-hover rounded flex-1" />
        <div className="h-10 bg-bg-hover rounded w-12" />
      </div>
    </div>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 overflow-hidden animate-pulse">
      <div className="aspect-video bg-bg-hover" />
      <div className="p-6 space-y-4">
        <div className="h-3 bg-bg-hover rounded w-1/3" />
        <div className="h-5 bg-bg-hover rounded w-3/4" />
        <div className="h-4 bg-bg-hover rounded w-full" />
        <div className="flex gap-3">
          <div className="h-4 bg-bg-hover rounded w-16" />
          <div className="h-4 bg-bg-hover rounded w-16" />
        </div>
        <div className="flex gap-3">
          <div className="h-10 bg-bg-hover rounded flex-1" />
          <div className="h-10 bg-bg-hover rounded w-12" />
        </div>
      </div>
    </div>
  );
}

export function ResourceCardSkeleton() {
  return (
    <div className="bg-bg-card rounded-xl border border-white/10 p-6 animate-pulse">
      <div className="flex gap-4">
        <div className="flex-shrink-0 w-24 h-24 rounded-lg bg-bg-hover" />
        <div className="flex-grow space-y-3">
          <div className="flex justify-between">
            <div className="h-5 bg-bg-hover rounded w-3/4" />
            <div className="h-5 bg-bg-hover rounded w-16" />
          </div>
          <div className="h-4 bg-bg-hover rounded w-full" />
          <div className="h-4 bg-bg-hover rounded w-5/6" />
          <div className="flex gap-2">
            <div className="h-3 bg-bg-hover rounded w-20" />
            <div className="h-3 bg-bg-hover rounded w-16" />
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-4">
        <div className="h-6 bg-bg-hover rounded-full w-16" />
        <div className="h-6 bg-bg-hover rounded-full w-20" />
      </div>
      <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
        <div className="h-10 bg-bg-hover rounded-lg w-24" />
      </div>
    </div>
  );
}

export function ArticlePageSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
      {/* Type badge and date */}
      <div className="flex items-center gap-4 mb-4">
        <div className="h-6 bg-bg-hover rounded-full w-16" />
        <div className="h-4 bg-bg-hover rounded w-32" />
      </div>
      {/* Title */}
      <div className="h-10 bg-bg-hover rounded w-3/4 mb-4" />
      {/* Author */}
      <div className="h-4 bg-bg-hover rounded w-1/4 mb-8" />
      {/* Intro box */}
      <div className="h-32 bg-bg-hover rounded-xl mb-8" />
      {/* Content paragraphs */}
      <div className="space-y-4">
        <div className="h-4 bg-bg-hover rounded" />
        <div className="h-4 bg-bg-hover rounded w-5/6" />
        <div className="h-4 bg-bg-hover rounded w-4/6" />
        <div className="h-4 bg-bg-hover rounded" />
        <div className="h-4 bg-bg-hover rounded w-3/4" />
      </div>
      {/* Tags */}
      <div className="flex gap-2 mt-8 pt-8 border-t border-white/10">
        <div className="h-6 bg-bg-hover rounded-full w-16" />
        <div className="h-6 bg-bg-hover rounded-full w-20" />
        <div className="h-6 bg-bg-hover rounded-full w-14" />
      </div>
    </div>
  );
}
