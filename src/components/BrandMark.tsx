interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
}

export function BrandMark({ size = 'md' }: BrandMarkProps) {
  const iconBoxClass =
    size === 'lg'
      ? 'w-10 h-10 rounded-xl'
      : size === 'sm'
        ? 'w-7 h-7 rounded-lg'
        : 'w-8 h-8 rounded-lg';

  const iconSizeClass =
    size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-4 h-4' : 'w-4 h-4';

  const textClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl'
      : size === 'sm'
        ? 'text-lg'
        : 'text-lg sm:text-xl';

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <span
        className={`${iconBoxClass} bg-slate-900 text-amber-400 inline-flex items-center justify-center shrink-0 shadow-xs`}
        aria-hidden="true"
      >
        <svg
          className={iconSizeClass}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z"
          />
        </svg>
      </span>
      <span className={`${textClass} font-black tracking-tight text-slate-900`}>
        Barber<span className="text-amber-600">Flow</span>
      </span>
    </span>
  );
}
