interface BrainBloomLogoProps {
  variant?: 'default' | 'inverted';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export function BrainBloomLogo({
  variant = 'default',
  size = 'sm',
  showTagline = true,
}: BrainBloomLogoProps) {
  const isInverted = variant === 'inverted';
  const iconBoxSize = size === 'md' ? 'h-10 w-10 rounded-xl' : 'h-9 w-9 rounded-lg';
  const svgSize = size === 'md' ? 'h-6 w-6' : 'h-5 w-5';
  const titleClass =
    size === 'md'
      ? 'text-[22px] font-bold leading-none tracking-[-0.03em]'
      : 'text-[18px] font-bold leading-none tracking-[-0.025em]';
  const taglineClass =
    size === 'md'
      ? 'mt-1 text-[11px] font-medium leading-none tracking-[0.01em]'
      : 'mt-[3px] text-[10px] font-medium leading-none tracking-[0.01em]';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      {/* Education-themed blooming brain / sprouting leaf emblem */}
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center ${iconBoxSize} ${
          isInverted
            ? 'bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm'
            : 'bg-gradient-to-br from-[#183B73] via-[#3159C9] to-[#7955C7] text-white shadow-sm'
        }`}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={svgSize}
        >
          {/* Left & right blooming brain lobes */}
          <path
            d="M14 21.5C10.2 21.5 7 18.7 7 15.1C7 13.6 7.6 12.2 8.7 11.2C8.9 9.2 10.6 7.7 12.6 7.7C13.1 7.7 13.6 7.8 14 8V21.5Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          <path
            d="M14 21.5C17.8 21.5 21 18.7 21 15.1C21 13.6 20.4 12.2 19.3 11.2C19.1 9.2 17.4 7.7 15.4 7.7C14.9 7.7 14.4 7.8 14 8V21.5Z"
            fill="currentColor"
            fillOpacity="0.72"
          />
          {/* Subtle neural/book fold lines */}
          <path
            d="M14 9V21.5"
            stroke="#183B73"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {/* Blooming sprout leaf rising from the top center */}
          <path
            d="M14 8.2C14 5.9 15.6 4.2 17.9 4.2C17.9 6.5 16.3 8.2 14 8.2Z"
            fill="currentColor"
          />
          <path
            d="M14 8.2C14 6.2 12.7 4.7 10.7 4.7C10.7 6.7 12 8.2 14 8.2Z"
            fill="currentColor"
            fillOpacity="0.88"
          />
          {/* Gentle sparkle accent */}
          <circle cx="14" cy="3.2" r="1" fill="currentColor" />
        </svg>
      </span>

      {/* Wordmark & Tagline */}
      <span className="flex flex-col items-start text-left">
        <span className={`${titleClass} ${isInverted ? 'drop-shadow-sm' : ''}`} style={{ fontFamily: 'var(--font-display)' }}>
          <span className={isInverted ? 'text-white' : 'text-[#183B73]'}>Brain</span>
          <span className={isInverted ? 'text-[#DDD6FE]' : 'text-[#7955C7]'}>Bloom</span>
        </span>
        {showTagline && (
          <span className={`${taglineClass} ${isInverted ? 'text-white/95 drop-shadow-sm' : 'text-slate-500'} whitespace-nowrap`}>
            Learn Today. Grow Tomorrow.
          </span>
        )}
      </span>
    </span>
  );
}
