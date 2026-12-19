import React, { useState, useEffect, useCallback, useRef, useImperativeHandle } from 'react';
import { ArrowsClockwiseIcon, CircleNotchIcon } from '@phosphor-icons/react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface CaptchaValue {
  captcha_key: string;
  captcha_value: string;
}

export interface CaptchaInputHandle {
  /** Fetches a fresh captcha challenge and clears the typed value. */
  refresh: () => Promise<void>;
}

export interface CaptchaInputProps {
  value?: string | CaptchaValue;
  onChange: (value: CaptchaValue) => void;
  error?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
}

interface CaptchaResponse {
  key: string;
  image_url: string;
  audio_url: string | null;
}

export const CaptchaInput = React.forwardRef<CaptchaInputHandle, CaptchaInputProps>(
  ({ value, onChange, error, label = 'Security code', disabled = false, className = '' }, ref) => {
    const [captchaKey, setCaptchaKey] = useState<string>('');
    const [imageUrl, setImageUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const didMountRef = useRef<boolean>(false);

    const inputValue =
      typeof value === 'object' && value !== null ? value.captcha_value : value || '';

    // Keep the latest onChange in a ref so `fetchCaptcha` stays referentially
    // stable — otherwise every parent render would recreate it and the
    // imperative handle would churn.
    const onChangeRef = useRef(onChange);
    useEffect(() => {
      onChangeRef.current = onChange;
    }, [onChange]);

    /**
     * Loads a new captcha challenge. Always clears the previously typed value:
     * the old answer can never be valid for a new image, and leaving stale text
     * behind is a classic source of "why did it fail again?" confusion.
     */
    const fetchCaptcha = useCallback(async () => {
      setIsLoading(true);
      try {
        const res = await axios.get<CaptchaResponse>(`${API_BASE_URL}/auth/captcha/refresh/`, {
          headers: { 'X-Requested-With': 'XMLHttpRequest' },
        });
        const key = res.data.key;
        setCaptchaKey(key);
        setImageUrl(`${API_BASE_URL}/auth/captcha/image/${key}/`);
        onChangeRef.current({ captcha_key: key, captcha_value: '' });
      } catch (err) {
        console.error('Failed to load captcha', err);
      } finally {
        setIsLoading(false);
      }
    }, []);

    useImperativeHandle(ref, () => ({ refresh: fetchCaptcha }), [fetchCaptcha]);

    useEffect(() => {
      if (!didMountRef.current) {
        didMountRef.current = true;
        fetchCaptcha();
      }
    }, [fetchCaptcha]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ captcha_key: captchaKey, captcha_value: e.target.value });
    };

    return (
      <div className={`w-full space-y-1.5 text-right ${className}`} dir="rtl">
        {label && <label className="block text-xs font-medium text-text-secondary">{label}</label>}

        {/* RTL: first child renders on the right (input), second on the left (image). */}
        <div className="flex items-start gap-2.5">
          <div className="flex-1">
            <input
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              maxLength={10}
              value={inputValue}
              disabled={disabled}
              onChange={handleInputChange}
              placeholder="Enter the security code from the image"
              className={`h-11 w-full rounded-md border bg-surface-base px-3.5 text-sm text-text-primary transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-text-placeholder focus:outline-none ${
                error
                  ? 'border-error-base focus:border-error-base focus:ring-2 focus:ring-error-base/30'
                  : 'border-border-default hover:border-border-hover focus:border-border-accent focus:ring-2 focus:ring-accent-500/30'
              } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
            />
          </div>

          {/* Captcha image with a refresh control that only surfaces on hover/focus */}
          <div className="group relative h-11 w-32 shrink-0">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-md border border-border-default bg-surface-elevated">
              {isLoading || !imageUrl ? (
                <div className="h-full w-full flex items-center justify-center bg-surface-hover">
                  <CircleNotchIcon className="h-4 w-4 animate-spin text-text-muted" />
                </div>
              ) : (
                <img
                  src={imageUrl}
                  alt="Security code"
                  className="h-full w-full select-none object-cover"
                  draggable={false}
                />
              )}
            </div>

            <button
              type="button"
              onClick={fetchCaptcha}
              disabled={disabled || isLoading}
              title="New code"
              aria-label="Get new security code"
              className="absolute top-1 left-1 rounded-full bg-surface-base/80 p-1.5 text-text-secondary opacity-0 shadow-sm backdrop-blur-sm transition-[opacity,color,background-color,transform] duration-150 ease-out group-hover:opacity-100 hover:bg-surface-base hover:text-accent-400 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/50 active:scale-90 disabled:cursor-not-allowed"
            >
              <ArrowsClockwiseIcon
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                weight="bold"
              />
            </button>
          </div>
        </div>

        {error && <p className="animate-fadeIn text-xs text-error-text">{error}</p>}
      </div>
    );
  },
);

CaptchaInput.displayName = 'CaptchaInput';
