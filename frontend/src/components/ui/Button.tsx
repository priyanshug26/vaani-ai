import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'soft';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-navy text-white hover:bg-navy-soft active:scale-[0.99] shadow-sm disabled:opacity-50',
  secondary:
    'bg-white text-navy border border-slate-900/10 hover:border-slate-900/20 hover:bg-canvas-subtle/60 disabled:opacity-50',
  soft:
    'bg-vaani-tint text-vaani-indigo hover:bg-indigo-100/90 border border-vaani-indigo/10 disabled:opacity-50',
  ghost:
    'text-navy-muted hover:text-navy hover:bg-slate-900/[0.04] disabled:opacity-50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'text-xs font-medium px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-sm font-medium px-4 py-2.5 rounded-xl gap-2',
  lg: 'text-sm font-semibold px-5 py-3 rounded-xl gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-vaani-indigo/30 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </button>
  );
}
