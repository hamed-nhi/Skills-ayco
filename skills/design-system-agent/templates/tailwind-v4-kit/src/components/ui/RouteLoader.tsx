import { CircleNotchIcon } from '@phosphor-icons/react';

export function RouteLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-base text-text-primary">
      <div className="flex flex-col items-center gap-3">
        <CircleNotchIcon className="h-8 w-8 animate-spin text-accent-500" weight="bold" />
        <span className="text-xs text-text-secondary">درحال بارگذاری صفحه...</span>
      </div>
    </div>
  );
}
