import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';

export type InputVariant = 'base' | 'elevated';
export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  variant?: InputVariant;
  size?: InputSize;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const sizeClasses: Record<InputSize, { input: string; leftPadding: string; rightPadding: string; iconPos: string; iconSize: string }> = {
  sm: {
    input: 'h-8 px-2.5 text-xs rounded-md',
    leftPadding: 'pl-8',
    rightPadding: 'pr-8',
    iconPos: 'left-2.5',
    iconSize: 'h-3.5 w-3.5',
  },
  md: {
    input: 'h-9.5 px-3 py-2 text-xs rounded-lg',
    leftPadding: 'pl-9',
    rightPadding: 'pr-9',
    iconPos: 'left-3',
    iconSize: 'h-4 w-4',
  },
  lg: {
    input: 'h-11 px-3.5 text-sm rounded-lg',
    leftPadding: 'pl-11',
    rightPadding: 'pr-11',
    iconPos: 'left-3.5',
    iconSize: 'h-4.5 w-4.5',
  },
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      variant = 'base',
      size = 'md',
      required = false,
      type = 'text',
      leftIcon,
      rightIcon,
      className = '',
      id,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordType = type === 'password';
    const inputType = isPasswordType ? (showPassword ? 'text' : 'password') : type;
    const inputId = id || (label ? `input-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);

    const bgClass = variant === 'elevated' ? 'bg-surface-elevated' : 'bg-surface-base';
    const currentSize = sizeClasses[size];

    return (
      <div className="w-full space-y-1.5 text-right" dir="rtl">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-text-secondary">
            <span>{label}</span>
            {required && <span className="text-error-text mr-1 font-bold">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <div className={`absolute ${currentSize.iconPos} flex items-center pointer-events-none text-text-muted transition-colors`}>
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={`w-full ${bgClass} border ${currentSize.input} text-text-primary placeholder:text-text-placeholder transition-[border-color,box-shadow,background-color] duration-150 ease-out focus:outline-none ${
              error
                ? 'border-error-base focus:border-error-base focus:ring-2 focus:ring-error-base/30'
                : 'border-border-default hover:border-border-hover focus:border-border-accent focus:ring-2 focus:ring-accent-500/30'
            } ${leftIcon || isPasswordType ? currentSize.leftPadding : ''} ${rightIcon ? currentSize.rightPadding : ''} ${className}`}
            {...props}
          />

          {isPasswordType ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              className={`absolute ${currentSize.iconPos} flex items-center p-1 rounded text-text-muted hover:text-text-primary transition-[color,transform] duration-150 active:scale-90 cursor-pointer`}
              aria-label={showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'}
            >
              {showPassword ? (
                <EyeSlashIcon className={currentSize.iconSize} weight="regular" />
              ) : (
                <EyeIcon className={currentSize.iconSize} weight="regular" />
              )}
            </button>
          ) : (
            rightIcon && (
              <div className={`absolute right-3.5 flex items-center pointer-events-none text-text-muted transition-colors`}>
                {rightIcon}
              </div>
            )
          )}
        </div>

        {error ? (
          <p className="text-xs text-error-text animate-fadeIn">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-text-muted">{helperText}</p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
