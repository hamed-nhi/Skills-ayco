import React, { useState, useRef, useEffect } from 'react';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'right' | 'left';
  delay?: number;
  className?: string;
  maxWidth?: string;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 120,
  className = '',
  maxWidth = 'max-w-md w-max',
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showTooltip = () => {
    if (!content) return;
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // موقعیت‌های استقرار تولتیپ با تراز دقیق راست به چپ (RTL-Friendly)
  const positionClasses = {
    top: 'bottom-full mb-2 right-0',
    bottom: 'top-full mt-2 right-0',
    right: 'right-full mr-2 top-1/2 -translate-y-1/2',
    left: 'left-full ml-2 top-1/2 -translate-y-1/2',
  };

  return (
    <div
      className="relative inline-flex flex-col"
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}

      {isVisible && content && (
        <div
          role="tooltip"
          className={`absolute z-[100] px-3.5 py-2.5 text-xs text-text-primary bg-surface-elevated border border-border-default rounded-xl shadow-xl pointer-events-none transition-all duration-150 animate-fadeIn text-right leading-relaxed whitespace-normal break-words ${positionClasses[position]} ${maxWidth} ${className}`}
          dir="rtl"
        >
          {content}
        </div>
      )}
    </div>
  );
}
