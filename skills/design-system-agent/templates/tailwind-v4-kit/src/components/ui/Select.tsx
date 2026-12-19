import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react';

export interface SelectOption<T extends string | number = string> {
  label: string;
  value: T;
  icon?: React.ReactNode;
}

export interface SelectProps<T extends string | number = string> {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  ariaLabel?: string;
}

export function Select<T extends string | number = string>({
  value,
  onChange,
  options,
  placeholder = 'انتخاب کنید...',
  className = '',
  triggerClassName = '',
  ariaLabel,
}: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<'bottom' | 'top'>('bottom');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  // تشخیص هوشمند فضای خالی در صفحه (Collision Detection)
  const calculatePlacement = useCallback(() => {
    if (!dropdownRef.current) return;
    const rect = dropdownRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const estimatedMenuHeight = Math.min(options.length * 36 + 16, 220);

    if (spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight) {
      setPlacement('top');
    } else {
      setPlacement('bottom');
    }
  }, [options.length]);

  const toggleOpen = () => {
    if (!isOpen) {
      calculatePlacement();
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const placementClass =
    placement === 'top' ? 'bottom-full mb-1.5 origin-bottom' : 'top-full mt-1.5 origin-top';

  const defaultTriggerClass =
    'flex items-center justify-between gap-2 w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-default hover:border-border-hover text-text-primary text-xs font-medium transition-colors cursor-pointer select-none focus:outline-none focus:border-border-accent';

  return (
    <div className={`relative ${className}`} ref={dropdownRef} dir="rtl">
      {/* Trigger Button */}
      <button
        type="button"
        onClick={toggleOpen}
        aria-label={ariaLabel || placeholder}
        aria-expanded={isOpen}
        className={triggerClassName || defaultTriggerClass}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <CaretDownIcon
          className={`h-3.5 w-3.5 text-text-muted transition-transform duration-150 shrink-0 ${
            isOpen ? 'rotate-180 text-accent-400' : ''
          }`}
          weight="bold"
        />
      </button>

      {/* Popover Dropdown Menu */}
      {isOpen && (
        <div
          ref={menuRef}
          className={`absolute z-50 min-w-full right-0 rounded-lg border border-border-default bg-surface-elevated p-1 shadow-xl animate-fadeIn space-y-0.5 max-h-56 overflow-y-auto ${placementClass}`}
        >
          {options.map(opt => {
            const isSelected = opt.value === value;

            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer text-right ${
                  isSelected
                    ? 'bg-accent-500/15 text-accent-400 font-semibold'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <CheckIcon className="h-3.5 w-3.5 text-accent-400 shrink-0" weight="bold" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
