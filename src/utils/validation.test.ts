import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  formatCountdown,
  maskEmailAddress,
  validateForgotPasswordEmail,
  validateLoginForm,
  validateOtpCode,
  validateResetPasswordForm,
  validateSignupForm,
} from './validation';

test('validateLoginForm catches empty and invalid inputs', () => {
  const empty = validateLoginForm({ email: '', password: '' });
  assert.ok(empty.email);
  assert.ok(empty.password);

  const badEmail = validateLoginForm({ email: 'not-an-email', password: '123' });
  assert.ok(badEmail.email);
  assert.ok(badEmail.password);

  const valid = validateLoginForm({
    email: 'kunal.patil11@gmail.com',
    password: 'Password@123',
  });
  assert.deepEqual(valid, {});
});

test('validateSignupForm enforces required fields, password match, and terms', () => {
  const invalid = validateSignupForm({
    fullName: '',
    email: 'bad',
    mobile: '123',
    password: 'short',
    confirmPassword: 'other',
    acceptTerms: false,
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.mobile);
  assert.ok(invalid.password);
  assert.ok(invalid.confirmPassword);
  assert.ok(invalid.acceptTerms);

  const valid = validateSignupForm({
    fullName: 'Kunal Patil',
    email: 'kunal.patil11@gmail.com',
    mobile: '+91 98765 43210',
    password: 'StrongPassword@1',
    confirmPassword: 'StrongPassword@1',
    acceptTerms: true,
  });
  assert.deepEqual(valid, {});
});

test('evaluatePasswordStrength scores empty, weak, fair, good, and strong passwords', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abc').label, 'Weak');
  assert.equal(evaluatePasswordStrength('abcdefgh').label, 'Weak');
  assert.equal(evaluatePasswordStrength('Abcdefgh').label, 'Fair');
  assert.equal(evaluatePasswordStrength('Abcdefg1').label, 'Good');
  assert.equal(evaluatePasswordStrength('Abcdef1!').label, 'Strong');
  assert.equal(evaluatePasswordStrength('Abcdef1!').score, 4);
});

test('maskEmailAddress masks local part cleanly', () => {
  assert.equal(maskEmailAddress('kunal.patil11@gmail.com'), 'ku***1@gmail.com');
  assert.equal(maskEmailAddress('ab@edu.in'), 'a***@edu.in');
  assert.equal(maskEmailAddress('invalid'), 'ku***1@gmail.com');
});

test('validateOtpCode rejects incomplete or invalid code and accepts valid 6 digits', () => {
  assert.equal(validateOtpCode(['1', '2', '3', '', '', '']).valid, false);
  assert.equal(validateOtpCode(['0', '0', '0', '0', '0', '0']).valid, false);
  assert.equal(validateOtpCode(['4', '8', '2', '9', '1', '5']).valid, true);
});

test('formatCountdown formats 60-second resend timer properly', () => {
  assert.equal(formatCountdown(60), '01:00');
  assert.equal(formatCountdown(45), '00:45');
  assert.equal(formatCountdown(5), '00:05');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-5), '00:00');
});

test('forgot and reset password validators work', () => {
  assert.ok(validateForgotPasswordEmail(''));
  assert.ok(validateForgotPasswordEmail('wrong'));
  assert.equal(validateForgotPasswordEmail('kunal.patil11@gmail.com'), undefined);

  const mismatch = validateResetPasswordForm({
    password: 'Password@123',
    confirmPassword: 'Password@999',
  });
  assert.ok(mismatch.confirmPassword);

  const ok = validateResetPasswordForm({
    password: 'Password@123',
    confirmPassword: 'Password@123',
  });
  assert.deepEqual(ok, {});
});
