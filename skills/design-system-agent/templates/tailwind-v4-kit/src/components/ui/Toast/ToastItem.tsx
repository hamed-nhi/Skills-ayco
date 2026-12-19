import { useEffect, useState } from 'react';
import {
  CheckCircleIcon,
  WarningOctagonIcon,
  WarningCircleIcon,
  InfoIcon,
  XIcon,
} from '@phosphor-icons/react';
import type { ToastItemData, ToastType } from '@/contexts/toastContextDef';

const TYPE_CONFIGS: Record<
  ToastType,
  {
    icon: typeof CheckCircleIcon;
    borderClass: string;
    iconClass: string;
    bgClass: string;
  }
> = {
  success: {
    icon: CheckCircleIcon,
    borderClass: 'border-success-base/40',
    iconClass: 'text-success-base',
    bgClass: 'bg-surface-elevated',
  },
  error: {
    icon: WarningOctagonIcon,
    borderClass: 'border-error-base/40',
    iconClass: 'text-error-text',
    bgClass: 'bg-surface-elevated',
  },
  warning: {
    icon: WarningCircleIcon,
    borderClass: 'border-warning-base/40',
    iconClass: 'text-warning-text',
    bgClass: 'bg-surface-elevated',
  },
  info: {
    icon: InfoIcon,
    borderClass: 'border-info-base/40',
    iconClass: 'text-info-text',
    bgClass: 'bg-surface-elevated',
  },
};

export interface ToastItemProps {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [isPaused, setIsPaused] = useState(false);
  const duration = toast.duration ?? 3500;
  const config = TYPE_CONFIGS[toast.type];
  const Icon = config.icon;

  useEffect(() => {
    if (duration <= 0 || isPaused) return;

    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);

    return () => clearTimeout(timer);
  }, [toast.id, duration, isPaused, onDismiss]);

  return (
    <div
      dir="rtl"
      role="alert"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={`group relative flex w-full items-start gap-3 rounded-xl border p-3.5 shadow-xl transition-all duration-200 animate-fadeIn ${config.bgClass} ${config.borderClass}`}
    >
      <div className="mt-0.5 shrink-0">
        <Icon className={`h-5 w-5 ${config.iconClass}`} weight="duotone" />
      </div>

      <div className="min-w-0 flex-1 space-y-0.5 text-right">
        {toast.title && (
          <h4 className="text-xs font-bold text-text-primary leading-snug">{toast.title}</h4>
        )}
        <p className="text-xs text-text-secondary leading-relaxed break-words">{toast.message}</p>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 cursor-pointer rounded-md p-1 text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
      >
        <XIcon className="h-3.5 w-3.5" weight="bold" />
      </button>
    </div>
  );
}
