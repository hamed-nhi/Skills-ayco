import React, { useRef, useEffect } from 'react';

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}

export function OtpInput({
  value = '',
  onChange,
  length = 4, // Backend generate_otp_code defaults to 4 digits
  disabled = false,
  error = false,
  autoFocus = true,
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length }, (_, i) => value[i] || '');

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const char = e.target.value.slice(-1);
    if (char && !/^\d$/.test(char)) return;

    const newDigits = [...digits];
    newDigits[index] = char;
    const combined = newDigits.join('');
    onChange(combined);

    // Auto advance focus if a digit was entered
    if (char && index < length - 1 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0 && inputRefs.current[index - 1]) {
        // Move back and delete previous
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'ArrowRight' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').trim();
    // Extract only digits up to length
    const numeric = pastedData.replace(/\D/g, '').slice(0, length);
    if (numeric) {
      onChange(numeric);
      const nextIndex = Math.min(numeric.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5" dir="ltr">
      {Array.from({ length }).map((_, i) => {
        const isFilled = !!digits[i];
        return (
          <input
            key={i}
            ref={el => {
              inputRefs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digits[i] || ''}
            disabled={disabled}
            onChange={e => handleChange(i, e)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={handlePaste}
            className={`h-12 w-11 sm:h-14 sm:w-12 rounded-lg bg-surface-base border text-center text-xl font-bold font-mono text-text-primary transition-[border-color,box-shadow,transform,background-color] duration-150 ease-out focus:outline-none ${
              error
                ? 'border-error-base focus:border-error-base focus:ring-2 focus:ring-error-base/30'
                : isFilled
                  ? 'border-accent-500/60 bg-surface-panel focus:border-border-accent focus:ring-2 focus:ring-accent-500/30'
                  : 'border-border-default hover:border-border-hover focus:border-border-accent focus:ring-2 focus:ring-accent-500/30'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'focus:scale-[1.03]'}`}
          />
        );
      })}
    </div>
  );
}
