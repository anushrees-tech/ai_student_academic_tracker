import { type ReactNode } from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center animate-fade-in">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-ink-50 text-ink-300 dark:bg-ink-800 dark:text-ink-600 mb-4">
        {icon || <Inbox className="w-8 h-8" />}
      </div>
      <h3 className="text-sm font-bold text-ink-700 dark:text-ink-200 mb-1">{title}</h3>
      <p className="text-sm text-ink-400 dark:text-ink-500 max-w-sm mb-4">{message}</p>
      {action}
    </div>
  );
}

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-ink-200 dark:border-ink-700 border-t-brand-500 rounded-full animate-spin mb-3" />
      <p className="text-sm text-ink-400 dark:text-ink-500">{message}</p>
    </div>
  );
}

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong', onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-danger-50 text-danger-400 mb-4">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <h3 className="text-sm font-bold text-ink-700 mb-1">Error</h3>
      <p className="text-sm text-ink-400 mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-semibold text-brand-600 hover:text-brand-700">
          Try again
        </button>
      )}
    </div>
  );
}
