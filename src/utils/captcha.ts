export interface CaptchaGlyph {
  char: string;
  rotateDeg: number;
  offsetY: number;
  scale: number;
  colorIndex: number;
}

export interface CaptchaLine {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
}

export interface CaptchaDot {
  x: number;
  y: number;
  r: number;
}

export interface CaptchaChallenge {
  id: string;
  code: string;
  glyphs: CaptchaGlyph[];
  lines: CaptchaLine[];
  dots: CaptchaDot[];
}

export interface CaptchaValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Unambiguous alphanumeric alphabet (excludes 0/O, 1/I/L, 2/Z, 5/S, 8/B)
 * so human users can read every character reliably on desktop and mobile.
 */
export const CAPTCHA_ALPHABET = 'ACDEFGHJKMNPQRTUVWXY34679';
export const DEFAULT_CAPTCHA_LENGTH = 6;

export function normalizeCaptchaInput(raw: string, maxLength = DEFAULT_CAPTCHA_LENGTH): string {
  return raw
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, maxLength);
}

export function generateCaptchaChallenge(
  length = DEFAULT_CAPTCHA_LENGTH,
  rng: () => number = Math.random
): CaptchaChallenge {
  const safeLength = Math.max(4, Math.min(8, Math.floor(length)));
  const chars: string[] = [];
  const glyphs: CaptchaGlyph[] = [];

  for (let i = 0; i < safeLength; i += 1) {
    const idx = Math.floor(rng() * CAPTCHA_ALPHABET.length) % CAPTCHA_ALPHABET.length;
    const char = CAPTCHA_ALPHABET[idx];
    chars.push(char);
    glyphs.push({
      char,
      rotateDeg: Math.round((rng() * 28 - 14) * 10) / 10,
      offsetY: Math.round((rng() * 10 - 5) * 10) / 10,
      scale: Math.round((0.92 + rng() * 0.18) * 100) / 100,
      colorIndex: i % 4,
    });
  }

  const lines: CaptchaLine[] = Array.from({ length: 3 }, () => ({
    x1: rng() * 0.15,
    y1: 0.15 + rng() * 0.7,
    cx: 0.3 + rng() * 0.4,
    cy: 0.1 + rng() * 0.8,
    x2: 0.85 + rng() * 0.15,
    y2: 0.15 + rng() * 0.7,
  }));

  const dots: CaptchaDot[] = Array.from({ length: 20 }, () => ({
    x: rng(),
    y: rng(),
    r: 0.8 + rng() * 1.4,
  }));

  const id = `cap-${Math.floor(rng() * 1_000_000_000).toString(36)}`;

  return {
    id,
    code: chars.join(''),
    glyphs,
    lines,
    dots,
  };
}

export function verifyCaptchaInput(
  input: string,
  expectedCode: string
): CaptchaValidationResult {
  const normalizedInput = normalizeCaptchaInput(input, expectedCode.length);
  const normalizedExpected = normalizeCaptchaInput(expectedCode, expectedCode.length);

  if (!normalizedInput) {
    return {
      valid: false,
      error: 'Please enter the security code shown above.',
    };
  }

  if (normalizedInput.length < normalizedExpected.length) {
    return {
      valid: false,
      error: `Please enter all ${normalizedExpected.length} characters of the security code.`,
    };
  }

  if (normalizedInput !== normalizedExpected) {
    return {
      valid: false,
      error: 'Security code does not match. Please enter the new code.',
    };
  }

  return { valid: true };
}
