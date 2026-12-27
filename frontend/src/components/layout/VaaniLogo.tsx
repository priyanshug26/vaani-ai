interface VaaniLogoProps {
  compact?: boolean;
}

export function VaaniLogo({ compact = false }: VaaniLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl mic-gradient shadow-sm">
        <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none" aria-hidden="true">
          <path
            d="M5 10.5L11.2 20L14 14.2L16.8 20L23 10.5"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="7.5" r="2" fill="#E0E7FF" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display font-bold text-[17px] tracking-tight text-navy">
            Vaani <span className="text-vaani-indigo">AI</span>
          </div>
          <div className="text-[10px] font-medium tracking-wide text-navy-subtle -mt-0.5">
            Find Your Voice
          </div>
        </div>
      )}
    </div>
  );
}
