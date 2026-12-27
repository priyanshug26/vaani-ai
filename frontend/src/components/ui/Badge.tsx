import React from 'react';

type BadgeTone = 'neutral' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/70',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/60',
  violet: 'bg-violet-50 text-violet-700 border-violet-200/60',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
