interface AudioWaveformProps {
  level: number;
  active: boolean;
  bars?: number;
}

export function AudioWaveform({ level, active, bars = 18 }: AudioWaveformProps) {
  return (
    <div className="flex items-center justify-center gap-1 h-8" aria-hidden="true">
      {Array.from({ length: bars }).map((_, idx) => {
        const center = (bars - 1) / 2;
        const dist = Math.abs(idx - center) / center;
        const envelope = 1 - dist * 0.62;
        const wave = Math.sin(idx * 0.9 + level * 14) * 0.25 + 0.75;
        const height = active
          ? Math.max(5, Math.min(30, 5 + level * envelope * wave * 28))
          : Math.max(4, Math.round(5 + envelope * 4));

        return (
          <span
            key={idx}
            className={`w-1 rounded-full transition-all duration-100 ${
              active ? 'bg-gradient-to-t from-vaani-indigo to-vaani-violet' : 'bg-slate-300/80'
            }`}
            style={{ height: `${height}px` }}
          />
        );
      })}
    </div>
  );
}
