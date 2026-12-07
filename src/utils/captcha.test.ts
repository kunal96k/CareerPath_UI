import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPTCHA_ALPHABET,
  DEFAULT_CAPTCHA_LENGTH,
  generateCaptchaChallenge,
  normalizeCaptchaInput,
  verifyCaptchaInput,
} from './captcha.ts';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('generateCaptchaChallenge produces unambiguous 6-character code with glyph geometry', () => {
  const challenge = generateCaptchaChallenge(DEFAULT_CAPTCHA_LENGTH, makeSeededRng(42));

  assert.equal(challenge.code.length, 6);
  assert.equal(challenge.glyphs.length, 6);
  assert.equal(challenge.lines.length, 3);
  assert.equal(challenge.dots.length, 20);

  for (const ch of challenge.code) {
    assert.ok(CAPTCHA_ALPHABET.includes(ch), `Unexpected ambiguous char: ${ch}`);
  }
  assert.equal(
    challenge.glyphs.map((g) => g.char).join(''),
    challenge.code
  );
});

test('generateCaptchaChallenge produces distinct challenges on subsequent calls', () => {
  const rng = makeSeededRng(1337);
  const first = generateCaptchaChallenge(6, rng);
  const second = generateCaptchaChallenge(6, rng);

  assert.notEqual(first.code, second.code);
  assert.notEqual(first.id, second.id);
});

test('normalizeCaptchaInput strips non-alphanumeric characters, uppercases, and clamps length', () => {
  assert.equal(normalizeCaptchaInput(' a3-k9 m!p2z '), 'A3K9MP');
  assert.equal(normalizeCaptchaInput('  f7r4  '), 'F7R4');
  assert.equal(normalizeCaptchaInput('---'), '');
});

test('verifyCaptchaInput validates empty, short, mismatched, and case-insensitive matches', () => {
  const emptyResult = verifyCaptchaInput('   ', 'K7M4P9');
  assert.equal(emptyResult.valid, false);
  assert.match(emptyResult.error ?? '', /enter the security code/i);

  const shortResult = verifyCaptchaInput('K7M', 'K7M4P9');
  assert.equal(shortResult.valid, false);
  assert.match(shortResult.error ?? '', /all 6 characters/i);

  const wrongResult = verifyCaptchaInput('ABCDEF', 'K7M4P9');
  assert.equal(wrongResult.valid, false);
  assert.match(wrongResult.error ?? '', /does not match/i);

  const exactMatch = verifyCaptchaInput('K7M4P9', 'K7M4P9');
  assert.equal(exactMatch.valid, true);
  assert.equal(exactMatch.error, undefined);

  const lowerMatch = verifyCaptchaInput(' k7m4p9 ', 'K7M4P9');
  assert.equal(lowerMatch.valid, true);
  assert.equal(lowerMatch.error, undefined);
});
