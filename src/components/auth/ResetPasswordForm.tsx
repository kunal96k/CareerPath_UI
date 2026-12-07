import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useNotification } from '../../hooks/useNotification';
import {
  validateResetPasswordForm,
  type ResetPasswordErrors,
} from '../../utils/validation';
import { PasswordInput } from '../common/PasswordInput';
import { PasswordStrengthMeter } from '../common/PasswordStrengthMeter';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';

export function ResetPasswordForm() {
  const notify = useNotification();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const handleConfirmChange = (value: string) => {
    setConfirmPassword(value);
    if (value && password && value !== password) {
      setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match.' }));
    } else if (errors.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateResetPasswordForm({ password, confirmPassword });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      notify.warning({
        title: 'Check Your Password',
        message: 'Please ensure your new password meets all criteria and matches.',
      });
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setUpdated(true);
      notify.success({
        title: 'Password Updated',
        message: 'Your new password has been saved. You can now sign in.',
      });
    }, 250);
  };

  if (updated) {
    return (
      <div className="space-y-6">
        <AuthBranding />

        <div className="pt-1 space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Password Updated
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your new password has been saved. You can now sign in to CareerPath by TechnoKraft
              with your updated credentials.
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="inline-flex w-full min-h-[46px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AuthBranding />

      <div className="space-y-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900">
          Create a New Password
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Choose a strong password that you have not used before for your CareerPath by TechnoKraft
          account.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-2">
          <PasswordInput
            label="New Password"
            name="password"
            autoComplete="new-password"
            requiredField
            placeholder="Enter a new password"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
            error={errors.password}
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <PasswordInput
          label="Confirm Password"
          name="confirmPassword"
          autoComplete="new-password"
          requiredField
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => handleConfirmChange(e.target.value)}
          error={errors.confirmPassword}
        />

        <PrimaryButton type="submit" isLoading={submitting}>
          Update Password
        </PrimaryButton>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 py-1.5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Login</span>
        </Link>
      </div>
    </div>
  );
}
