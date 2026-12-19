import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Select } from '@/components/ui/Select';

export interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export function Pagination({
  currentPage,
  totalCount,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  className = '',
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  if (totalCount <= 0) return null;

  // Calculate the range of records currently displayed
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  // Calculate page number range
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const sizeOptions = pageSizeOptions.map(opt => ({
    label: `${opt} items`,
    value: opt,
  }));

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border-subtle text-xs text-text-secondary ${className}`}
      dir="rtl"
    >
      {/* ── Summary & Page Size Picker ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] text-text-muted">
          Showing <strong className="text-text-primary">{startItem}</strong> to{' '}
          <strong className="text-text-primary">{endItem}</strong> of{' '}
          <strong className="text-text-primary">{totalCount}</strong> items
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-text-muted">Count:</span>
            <Select<number>
              value={pageSize}
              onChange={onPageSizeChange}
              options={sizeOptions}
              ariaLabel="Items per page"
            />
          </div>
        )}
      </div>

      {/* ── Pagination Nav Controls ────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 self-center sm:self-auto" dir="ltr">
        {/* Next / Right in LTR (meaning previous page in RTL) */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-default bg-surface-elevated text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <CaretLeftIcon className="h-4 w-4" weight="bold" />
        </button>

        {/* Numeric Page Pills */}
        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, idx) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex h-8 w-6 items-center justify-center text-text-muted text-xs"
                >
                  ...
                </span>
              );
            }

            const isCurrent = page === currentPage;
            return (
              <button
                key={`page-${page}`}
                type="button"
                onClick={() => onPageChange(Number(page))}
                className={`flex h-8 min-w-8 px-2 items-center justify-center rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-accent-fill text-text-primary border border-accent-500 shadow-sm'
                    : 'border border-border-default bg-surface-elevated text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Prev / Left in LTR (meaning next page in RTL) */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-default bg-surface-elevated text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
        >
          <CaretRightIcon className="h-4 w-4" weight="bold" />
        </button>
      </div>
    </div>
  );
}
