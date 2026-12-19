import { ArrowsClockwiseIcon } from '@phosphor-icons/react';
import { useCountdown } from '@/hooks/useCountdown';

export interface OtpCountdownProps {
  seconds?: number;
  durationSeconds?: number;
  onResend: () => void | Promise<void>;
  isResending?: boolean;
  className?: string;
}

export function OtpCountdown({
  seconds,
  durationSeconds = 120, // Default 120s matching backend LOGIN_OTP_TTL_SECONDS
  onResend,
  isResending = false,
  className = '',
}: OtpCountdownProps) {
  const totalSeconds = seconds ?? durationSeconds;
  const { isExpired, formattedTime, reset } = useCountdown({
    initialSeconds: totalSeconds,
    autoStart: true,
  });

  const handleResend = async () => {
    if (!isExpired || isResending) return;
    await onResend();
    reset(totalSeconds);
  };

  return (
    <div className={`flex items-center justify-between text-xs ${className}`} dir="rtl">
      {!isExpired ? (
        <span className="text-text-muted font-medium flex items-center gap-1.5">
          <span>ارسال مجدد کد تا:</span>
          <span className="font-mono text-accent-400 font-semibold tracking-wider">
            {formattedTime}
          </span>
        </span>
      ) : (
        <span className="text-text-muted">کد دریافت نشد؟</span>
      )}

      <button
        type="button"
        disabled={!isExpired || isResending}
        onClick={handleResend}
        className={`inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md font-medium transition-[color,background-color,transform,opacity] duration-150 ease-out select-none ${
          isExpired && !isResending
            ? 'text-accent-400 hover:text-accent-300 active:scale-95 cursor-pointer'
            : 'text-text-muted/50 cursor-not-allowed opacity-60'
        }`}
      >
        <ArrowsClockwiseIcon
          className={`h-3.5 w-3.5 ${isResending ? 'animate-spin' : ''}`}
          weight="bold"
        />
        <span>{isResending ? 'درحال ارسال...' : 'ارسال مجدد کد'}</span>
      </button>
    </div>
  );
}
