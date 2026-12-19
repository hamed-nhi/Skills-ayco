import React from 'react';
import { CircleNotchIcon } from '@phosphor-icons/react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-fill text-text-primary shadow-sm hover:bg-accent-fill-hover active:bg-accent-fill-active border border-transparent shadow-accent active:scale-[0.98]',
  secondary:
    'bg-surface-elevated text-text-primary border border-border-default hover:bg-surface-hover hover:border-border-hover active:bg-surface-active active:scale-[0.98]',
  outline:
    'bg-transparent text-text-primary border border-border-default hover:bg-surface-hover hover:border-border-hover active:bg-surface-active active:scale-[0.98]',
  ghost:
    'bg-transparent text-accent-400 hover:bg-accent-500/10 active:bg-accent-500/20 border border-transparent active:scale-[0.98]',
  danger:
    'bg-error-subtle text-error-text border border-error-base/30 hover:bg-error-base/20 active:bg-error-base/30 active:scale-[0.98]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'text-xs px-3 py-1.5 rounded-md gap-1.5',
  md: 'text-sm px-4 py-2.5 rounded-md gap-2',
  lg: 'text-base px-5 py-3 rounded-lg gap-2.5',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      className = '',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={`inline-flex items-center justify-center font-medium transition-[transform,background-color,border-color,box-shadow,opacity] duration-150 ease-[cubic-bezier(0.2,0,0,1)] select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base ${
          variantStyles[variant]
        } ${sizeStyles[size]} ${
          isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
        } ${className}`}
        {...props}
      >
        {isLoading ? (
          <CircleNotchIcon className="h-4 w-4 animate-spin shrink-0" weight="bold" />
        ) : (
          leftIcon && <span className="shrink-0 transition-transform duration-150">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span className="shrink-0 transition-transform duration-150">{rightIcon}</span>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
