import { WarningCircleIcon } from '@phosphor-icons/react';
import { ApiError } from '@/types/api';

export interface FormErrorProps {
  error: string | ApiError | Error | null | undefined;
  className?: string;
}

export function FormError({ error, className = '' }: FormErrorProps) {
  if (!error) return null;

  let message = '';

  if (typeof error === 'string') {
    message = error;
  } else if (error instanceof ApiError) {
    message = error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-lg border border-error-base/30 bg-error-subtle p-3 text-xs text-error-text animate-fadeIn text-right ${className}`}
      dir="rtl"
    >
      <WarningCircleIcon className="h-4 w-4 shrink-0 mt-0.5" weight="fill" />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}
