interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: 'brand' | 'accent' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
}

const variantClasses = {
  brand: 'bg-brand-500',
  accent: 'bg-accent-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
};

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3',
};

export function ProgressBar({
  value,
  max = 100,
  variant = 'brand',
  size = 'md',
  showLabel = false,
  label,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between mb-1.5">
          <span className="text-xs font-medium text-ink-500 dark:text-ink-400">{label || 'Progress'}</span>
          <span className="text-xs font-semibold text-ink-700 dark:text-ink-300">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={`w-full ${sizeClasses[size]} bg-ink-100 dark:bg-ink-800 rounded-full overflow-hidden`}>
        <div
          className={`${variantClasses[variant]} ${sizeClasses[size]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
