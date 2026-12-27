import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  const base =
    'bg-canvas-elevated border border-slate-900/[0.06] rounded-2xl shadow-soft transition-all duration-200';
  const interactive = hover
    ? 'hover:border-vaani-indigo/25 hover:shadow-elevated hover:-translate-y-[1px] cursor-pointer'
    : '';
  return (
    <div onClick={onClick} className={`${base} ${interactive} ${className}`}>
      {children}
    </div>
  );
}
