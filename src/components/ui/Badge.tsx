import { type ReactNode } from 'react';

type Variant = 'brand' | 'accent' | 'warning' | 'danger' | 'neutral' | 'info';

interface BadgeProps {
  variant?: Variant;
  children: ReactNode;
  icon?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  accent: 'bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300',
  warning: 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
  danger: 'bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-400',
  neutral: 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-400',
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
};

export function Badge({ variant = 'neutral', children, icon }: BadgeProps) {
  return (
    <span className={`badge ${variantClasses[variant]}`}>
      {icon}
      {children}
    </span>
  );
}
