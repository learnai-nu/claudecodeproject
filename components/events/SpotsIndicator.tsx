interface SpotsIndicatorProps {
  spotsLeft: number | null;
  spotsTotal: number | null;
  locale: 'da' | 'en';
}

export function SpotsIndicator({ spotsLeft, spotsTotal, locale }: SpotsIndicatorProps) {
  if (spotsLeft === null) return null;

  const getColorClass = () => {
    if (spotsLeft === 0) return 'text-red-500 bg-red-500/20';
    if (spotsLeft <= 5) return 'text-red-400 bg-red-400/20';
    if (spotsLeft <= 10) return 'text-yellow-400 bg-yellow-400/20';
    return 'text-green-400 bg-green-400/20';
  };

  const getText = () => {
    if (spotsLeft === 0) {
      return locale === 'da' ? 'Udsolgt' : 'Sold out';
    }
    return locale === 'da'
      ? `${spotsLeft} pladser tilbage`
      : `${spotsLeft} spots left`;
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getColorClass()}`}
      role="status"
      aria-live="polite"
    >
      {getText()}
    </span>
  );
}
