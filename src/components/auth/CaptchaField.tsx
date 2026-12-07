import { useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
  normalizeCaptchaInput,
  verifyCaptchaInput,
  type CaptchaChallenge,
} from '../../utils/captcha';
import { FormError } from '../common/FormError';

interface CaptchaFieldProps {
  challenge: CaptchaChallenge;
  value: string;
  onChange: (value: string) => void;
  onRefresh: () => void;
  error?: string;
  disabled?: boolean;
  label?: string;
}

const LIGHT_GLYPH_PALETTE = ['#172554', '#1D4ED8', '#312E81', '#0F172A'];
const DARK_GLYPH_PALETTE = ['#F8FAFC', '#93C5FD', '#C7D2FE', '#E2E8F0'];

const CANVAS_WIDTH = 220;
const CANVAS_HEIGHT = 46;

export function CaptchaField({
  challenge,
  value,
  onChange,
  onRefresh,
  error,
  disabled = false,
  label = 'Security Verification',
}: CaptchaFieldProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const [refreshSpin, setRefreshSpin] = useState(false);

  const isMatched = verifyCaptchaInput(value, challenge.code).valid;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Subtle themed background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (isDark) {
      bgGrad.addColorStop(0, '#0F172A');
      bgGrad.addColorStop(0.5, '#172033');
      bgGrad.addColorStop(1, '#111827');
    } else {
      bgGrad.addColorStop(0, '#F1F5F9');
      bgGrad.addColorStop(0.5, '#EEF2FF');
      bgGrad.addColorStop(1, '#F8FAFC');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle background dot grid
    ctx.fillStyle = isDark ? 'rgba(148, 163, 184, 0.22)' : 'rgba(100, 116, 139, 0.22)';
    for (const dot of challenge.dots) {
      ctx.beginPath();
      ctx.arc(dot.x * CANVAS_WIDTH, dot.y * CANVAS_HEIGHT, dot.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft Bezier interference lines
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.28)' : 'rgba(37, 99, 235, 0.22)';
    for (const line of challenge.lines) {
      ctx.beginPath();
      ctx.moveTo(line.x1 * CANVAS_WIDTH, line.y1 * CANVAS_HEIGHT);
      ctx.quadraticCurveTo(
        line.cx * CANVAS_WIDTH,
        line.cy * CANVAS_HEIGHT,
        line.x2 * CANVAS_WIDTH,
        line.y2 * CANVAS_HEIGHT
      );
      ctx.stroke();
    }

    // Crisp distorted characters
    const palette = isDark ? DARK_GLYPH_PALETTE : LIGHT_GLYPH_PALETTE;
    const count = challenge.glyphs.length;
    const horizontalPadding = 22;
    const usableWidth = CANVAS_WIDTH - horizontalPadding * 2;
    const step = count > 1 ? usableWidth / (count - 1) : 0;

    challenge.glyphs.forEach((glyph, idx) => {
      const x = count > 1 ? horizontalPadding + idx * step : CANVAS_WIDTH / 2;
      const y = CANVAS_HEIGHT / 2 + glyph.offsetY;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((glyph.rotateDeg * Math.PI) / 180);
      ctx.scale(glyph.scale, glyph.scale);
      ctx.font = '700 22px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette[glyph.colorIndex % palette.length];
      ctx.fillText(glyph.char, 0, 0);
      ctx.restore();
    });
  }, [challenge, isDark]);

  const handleRefreshClick = () => {
    if (disabled) return;
    setRefreshSpin(true);
    onRefresh();
    window.setTimeout(() => setRefreshSpin(false), 320);
  };

  return (
    <div
      data-testid="captcha-field"
      data-captcha-verified={isMatched ? 'true' : 'false'}
      className="space-y-1.5"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0] leading-snug"
        >
          <span>{label}</span>
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        </label>

        {isMatched ? (
          <span
            data-testid="captcha-verified-indicator"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] dark:text-[#34D399]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Verified
          </span>
        ) : (
          <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
            Enter the 6-character code
          </span>
        )}
      </div>

      <div
        className={`rounded-xl border p-2.5 space-y-2.5 transition-colors ${
          error
            ? 'border-[#FB7185] bg-[#FFF1F2]/50 dark:border-[#F87171]/60 dark:bg-[#172033]'
            : isMatched
              ? 'border-[#34D399]/70 bg-[#ECFDF5]/40 dark:border-[#34D399]/40 dark:bg-[#0F172A]'
              : 'border-[#E2E8F0] bg-[#F8FAFC]/80 dark:border-[#334155] dark:bg-[#0F172A]'
        }`}
      >
        {/* Row 1: Visual Challenge + Refresh Action */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 overflow-hidden rounded-lg border border-[#CBD5E1]/90 dark:border-[#334155] bg-[#F1F5F9] dark:bg-[#0F172A] select-none">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              data-testid="captcha-canvas"
              aria-label="Visual CAPTCHA security code image"
              role="img"
              className="block h-[46px] w-full"
            />
          </div>

          <button
            type="button"
            onClick={handleRefreshClick}
            disabled={disabled}
            aria-label="Refresh security code"
            title="Generate a new security code"
            data-testid="captcha-refresh-btn"
            className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#172554] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30"
          >
            <RefreshCw
              className={`h-4 w-4 transition-transform duration-300 ${
                refreshSpin ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Row 2: Code Input */}
        <div className="relative flex items-center">
          <span
            className="pointer-events-none absolute left-3 text-[#94A3B8] dark:text-[#94A3B8] flex items-center"
            aria-hidden="true"
          >
            <ShieldCheck className="h-4 w-4" />
          </span>

          <input
            id={inputId}
            name="captcha"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={challenge.code.length}
            disabled={disabled}
            aria-required="true"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            data-testid="captcha-input"
            placeholder="Enter the security code above"
            value={value}
            onChange={(e) => onChange(normalizeCaptchaInput(e.target.value, challenge.code.length))}
            className={`w-full min-h-[42px] rounded-lg border pl-9 pr-3 text-sm font-mono font-semibold tracking-[0.18em] uppercase bg-[#FFFFFF] dark:bg-[#111827] text-[#0F172A] dark:text-[#F8FAFC] placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:normal-case placeholder:text-[#94A3B8] dark:placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
              error
                ? 'border-[#FB7185] focus:border-[#F43F5E] focus:ring-[#F43F5E]/20 dark:border-[#F87171]'
                : isMatched
                  ? 'border-[#34D399] focus:border-[#10B981] focus:ring-[#10B981]/20 dark:border-[#34D399]/70'
                  : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#94A3B8] dark:hover:border-[#475569] focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-[#2563EB]/20 dark:focus:ring-[#3B82F6]/30'
            }`}
          />
        </div>
      </div>

      {error && <FormError id={errorId} message={error} />}
    </div>
  );
}
