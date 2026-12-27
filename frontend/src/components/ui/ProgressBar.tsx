interface ProgressBarProps {
  value: number;
  max?: number;
  colorClass?: string;
  heightClass?: string;
}

export function ProgressBar({
  value,
  max = 100,
  colorClass = 'bg-gradient-to-r from-vaani-indigo to-vaani-violet',
  heightClass = 'h-2',
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className={`w-full rounded-full bg-slate-900/[0.06] overflow-hidden ${heightClass}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
