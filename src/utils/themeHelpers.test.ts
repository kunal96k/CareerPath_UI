import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_LOGOS,
  getLogoForTheme,
  parseStoredThemeMode,
  resolveThemeMode,
} from './themeHelpers';

test('parseStoredThemeMode defaults to system for missing or invalid values', () => {
  assert.equal(parseStoredThemeMode(null), 'system');
  assert.equal(parseStoredThemeMode(undefined), 'system');
  assert.equal(parseStoredThemeMode('unknown'), 'system');
  assert.equal(parseStoredThemeMode('light'), 'light');
  assert.equal(parseStoredThemeMode('dark'), 'dark');
  assert.equal(parseStoredThemeMode('system'), 'system');
});

test('resolveThemeMode honors explicit light/dark and follows device preference for system', () => {
  assert.equal(resolveThemeMode('system', false), 'light');
  assert.equal(resolveThemeMode('system', true), 'dark');
  assert.equal(resolveThemeMode('light', true), 'light');
  assert.equal(resolveThemeMode('dark', false), 'dark');
});

test('getLogoForTheme returns light and dark brand logos accurately', () => {
  assert.equal(getLogoForTheme('light'), BRAND_LOGOS.light);
  assert.equal(getLogoForTheme('dark'), BRAND_LOGOS.dark);
});
