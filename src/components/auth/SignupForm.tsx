import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import {
  generateCaptchaChallenge,
  verifyCaptchaInput,
  type CaptchaChallenge,
} from '../../utils/captcha';
import { filterDigitsOnly, sanitizePlainText } from '../../utils/inputSecurity';
import { validateSignupForm, type SignupErrors } from '../../utils/validation';
import { FormError } from '../common/FormError';
import { FormInput } from '../common/FormInput';
import { PasswordInput } from '../common/PasswordInput';
import { PasswordStrengthMeter } from '../common/PasswordStrengthMeter';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';
import { CaptchaField } from './CaptchaField';

export function SignupForm() {
  const navigate = useNavigate();
  const notify = useNotification();
  const { pendingSignup, setPendingSignup } = useAuth();

  const [fullName, setFullName] = useState(pendingSignup?.fullName ?? '');
  const [email, setEmail] = useState(pendingSignup?.email ?? '');
  const [mobile, setMobile] = useState(pendingSignup?.mobile ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [captchaChallenge, setCaptchaChallenge] = useState<CaptchaChallenge>(() =>
    generateCaptchaChallenge()
  );
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const refreshCaptcha = (clearError = true) => {
    setCaptchaChallenge(generateCaptchaChallenge());
    setCaptchaInput('');
    if (clearError) setCaptchaError(undefined);
  };

  const handleConfirmChange = (value: string) => {
    setConfirmPassword(value);
    if (value && password && value !== password) {
      setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
    } else if (errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: value !== confirmPassword ? 'Passwords do not match.' : undefined,
      }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateSignupForm({
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
      acceptTerms,
    });
    const captchaResult = verifyCaptchaInput(captchaInput, captchaChallenge.code);
    setErrors(nextErrors);
    setCaptchaError(captchaResult.error);

    const hasFieldErrors = Object.keys(nextErrors).length > 0;
    if (hasFieldErrors || !captchaResult.valid) {
      if (
        !captchaResult.valid &&
        captchaInput.trim().length >= captchaChallenge.code.length
      ) {
        refreshCaptcha(false);
      }

      notify.warning({
        title: hasFieldErrors ? 'Incomplete Registration' : 'Security Verification Required',
        message: hasFieldErrors
          ? 'Please complete all highlighted fields and security verification before creating your account.'
          : captchaResult.error || 'Please enter the security code shown on screen.',
      });
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const normalizedEmail = sanitizePlainText(email).toLowerCase();
      setPendingSignup({
        fullName: sanitizePlainText(fullName),
        email: normalizedEmail,
        mobile: filterDigitsOnly(mobile, 12),
      });
      setSubmitting(false);
      notify.success({
        title: 'Verification Code Sent',
        message: `We sent a 6-digit verification code to ${normalizedEmail}.`,
      });
      navigate('/verify-email');
    }, 250);
  };

  return (
    <div className="space-y-5">
      <div className="lg:hidden pb-1">
        <AuthBranding compact showInstitute />
      </div>

      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#172554] dark:text-white">
          Create Your Student Account
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Join our placement portal and explore career opportunities.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormInput
            label="Full Name"
            name="fullName"
            type="text"
            maxLength={80}
            autoComplete="name"
            requiredField
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            error={errors.fullName}
            leftIcon={<User className="h-4 w-4" />}
          />

          <FormInput
            label="Mobile Number"
            name="mobile"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={12}
            autoComplete="tel"
            requiredField
            placeholder="Enter mobile number"
            value={mobile}
            onChange={(e) => {
              setMobile(filterDigitsOnly(e.target.value, 12));
              if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: undefined }));
            }}
            error={errors.mobile}
            leftIcon={<Phone className="h-4 w-4" />}
          />
        </div>

        <FormInput
          label="Email Address"
          name="email"
          type="email"
          maxLength={100}
          autoComplete="email"
          requiredField
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <PasswordInput
              label="Password"
              name="password"
              autoComplete="new-password"
              requiredField
              placeholder="Create password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              error={errors.password}
            />

            <PasswordInput
              label="Confirm Password"
              name="confirmPassword"
              autoComplete="new-password"
              requiredField
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => handleConfirmChange(e.target.value)}
              error={errors.confirmPassword}
            />
          </div>

          <PasswordStrengthMeter password={password} />
        </div>

        <div className="space-y-1.5 pt-0.5">
          <label className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer select-none leading-snug">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked);
                if (errors.acceptTerms) {
                  setErrors((prev) => ({ ...prev, acceptTerms: undefined }));
                }
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#2563EB] accent-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/30 cursor-pointer"
            />
            <span>
              I agree to the{' '}
              <span className="font-medium text-slate-800 dark:text-slate-100">
                Terms and Conditions
              </span>{' '}
              of the Student Career &amp; Placement Portal.
              <span className="ml-0.5 text-rose-500" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          <FormError message={errors.acceptTerms} />
        </div>

        <CaptchaField
          challenge={captchaChallenge}
          value={captchaInput}
          onChange={(next) => {
            setCaptchaInput(next);
            if (captchaError) setCaptchaError(undefined);
          }}
          onRefresh={() => refreshCaptcha()}
          error={captchaError}
          disabled={submitting}
        />

        <PrimaryButton
          type="submit"
          variant="brand"
          isLoading={submitting}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          Create Account
        </PrimaryButton>
      </form>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] dark:text-[#60A5FA] hover:underline underline-offset-2"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
