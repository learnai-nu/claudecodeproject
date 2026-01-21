import { cn } from '@/lib/utils';

interface RatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  locale?: 'da' | 'en';
}

const sizeClasses = {
  sm: 'text-sm gap-0.5',
  md: 'text-base gap-0.5',
  lg: 'text-xl gap-1',
};

export function Rating({ rating, size = 'md', showLabel = false, locale = 'da' }: RatingProps) {
  const ariaLabel = locale === 'da' 
    ? `Rating: ${rating} ud af 5 stjerner`
    : `Rating: ${rating} out of 5 stars`;

  return (
    <div 
      className={cn('flex items-center', sizeClasses[size])}
      role="img"
      aria-label={ariaLabel}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rating ? 'text-yellow-400' : 'text-text-muted'}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
      {showLabel && (
        <span className="sr-only">{rating} {locale === 'da' ? 'ud af' : 'out of'} 5</span>
      )}
    </div>
  );
}
