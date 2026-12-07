import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  Loader2,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { NotificationProgress } from './NotificationProgress';
import type { FloatingToastItem, FloatingToastType } from './notificationUtils';

interface ToastNotificationProps {
  toast: FloatingToastItem;
  onDismiss: (id: string) => void;
}

interface VariantVisuals {
  Icon: LucideIcon;
  accentBar: string;
  iconBox: string;
  actionClass: string;
  spin?: boolean;
}

const VARIANT_VISUALS: Record<FloatingToastType, VariantVisuals> = {
  success: {
    Icon: CheckCircle2,
    accentBar: 'bg-emerald-500',
    iconBox: 'bg-emerald-50 text-emerald-600 border-emerald-200/80',
    actionClass: 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100/80 border-emerald-200/80',
  },
  error: {
    Icon: XCircle,
    accentBar: 'bg-rose-500',
    iconBox: 'bg-rose-50 text-rose-600 border-rose-200/80',
    actionClass: 'text-rose-700 bg-rose-50 hover:bg-rose-100/80 border-rose-200/80',
  },
  warning: {
    Icon: AlertTriangle,
    accentBar: 'bg-amber-500',
    iconBox: 'bg-amber-50 text-amber-600 border-amber-200/80',
    actionClass: 'text-amber-800 bg-amber-50 hover:bg-amber-100/80 border-amber-200/80',
  },
  info: {
    Icon: Info,
    accentBar: 'bg-[#2563EB]',
    iconBox: 'bg-blue-50 text-[#2563EB] border-blue-200/80',
    actionClass: 'text-[#2563EB] bg-blue-50 hover:bg-blue-100/80 border-blue-200/80',
  },
  loading: {
    Icon: Loader2,
    accentBar: 'bg-[#4F46E5]',
    iconBox: 'bg-indigo-50 text-[#4F46E5] border-indigo-200/80',
    actionClass: 'text-[#4F46E5] bg-indigo-50 hover:bg-indigo-100/80 border-indigo-200/80',
    spin: true,
  },
  custom: {
    Icon: Bell,
    accentBar: 'bg-[#4F46E5]',
    iconBox: 'bg-indigo-50 text-[#4F46E5] border-indigo-200/80',
    actionClass: 'text-[#2563EB] bg-blue-50 hover:bg-blue-100/80 border-blue-200/80',
  },
};

export function ToastNotification({ toast, onDismiss }: ToastNotificationProps) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef<number>(toast.duration);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Reset remaining duration whenever the toast is newly created or updated in place
  useEffect(() => {
    clearTimer();
    remainingRef.current = toast.duration;
    setPaused(false);
  }, [toast.id, toast.version, toast.duration]);

  // Run auto-dismiss timer synced with hover/focus pause state
  useEffect(() => {
    clearTimer();

    if (toast.isExiting || toast.persistent || toast.duration <= 0) {
      return undefined;
    }

    if (paused) {
      return undefined;
    }

    const delay = Math.max(0, remainingRef.current);
    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onDismiss(toast.id);
    }, delay);

    return clearTimer;
  }, [toast.id, toast.version, toast.duration, toast.persistent, toast.isExiting, paused, onDismiss]);

  const pauseCountdown = () => {
    if (toast.persistent || toast.duration <= 0 || toast.isExiting || paused) return;
    if (startedAtRef.current > 0) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(250, remainingRef.current - elapsed);
    }
    clearTimer();
    setPaused(true);
  };

  const resumeCountdown = () => {
    if (toast.persistent || toast.duration <= 0 || toast.isExiting || !paused) return;
    setPaused(false);
  };

  const handleBlurCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    const nextFocused = event.relatedTarget as Node | null;
    if (cardRef.current && nextFocused && cardRef.current.contains(nextFocused)) {
      return;
    }
    resumeCountdown();
  };

  const visuals = VARIANT_VISUALS[toast.type];
  const Icon = toast.icon ?? visuals.Icon;
  const isAssertive = toast.type === 'error' || toast.type === 'warning';

  return (
    <div
      ref={cardRef}
      role={isAssertive ? 'alert' : 'status'}
      aria-live={isAssertive ? 'assertive' : 'polite'}
      aria-atomic="true"
      data-testid={`floating-toast-${toast.type}`}
      data-toast-id={toast.id}
      onMouseEnter={pauseCountdown}
      onMouseLeave={resumeCountdown}
      onFocusCapture={pauseCountdown}
      onBlurCapture={handleBlurCapture}
      className={`pointer-events-auto w-full rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-[0_14px_34px_-10px_rgba(23,37,84,0.16),0_4px_12px_-4px_rgba(15,23,42,0.06)] overflow-hidden transition-shadow ${
        toast.isExiting ? 'cp-toast-exit' : 'cp-toast-enter'
      }`}
    >
      <div className="flex items-stretch">
        {/* Subtle Semantic Left Accent Strip */}
        <span aria-hidden="true" className={`w-1 shrink-0 ${visuals.accentBar}`} />

        <div className="flex flex-1 min-w-0 items-start gap-3 px-3.5 py-3.5">
          {/* Status Icon */}
          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${visuals.iconBox}`}
          >
            <Icon className={`h-4 w-4 ${visuals.spin ? 'animate-spin' : ''}`} />
          </span>

          {/* Title, Message & Optional Action */}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-[13.5px] font-bold text-[#172554] dark:text-slate-100 leading-snug break-words">
                {toast.title}
              </p>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label={`Dismiss ${toast.title} notification`}
                data-testid="floating-toast-close"
                className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {toast.message && (
              <p className="mt-0.5 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                {toast.message}
              </p>
            )}

            {toast.action && (
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    if (toast.action?.dismissOnClick !== false) {
                      onDismiss(toast.id);
                    }
                  }}
                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] cursor-pointer ${visuals.actionClass}`}
                >
                  {toast.action.label}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto-Dismiss / Loading Progress Bar */}
      <NotificationProgress
        type={toast.type}
        duration={toast.persistent ? 0 : toast.duration}
        paused={paused}
        animationKey={`${toast.id}-${toast.version}`}
      />
    </div>
  );
}
