import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEMO_LOGIN_CREDENTIALS } from '../../data/mockData';
import { useNotification } from '../../hooks/useNotification';
import {
  authenticateAccount,
  LOGIN_MODE_COPY,
  type AuthenticatedUser,
  type LoginMode,
} from '../../utils/authService';
import {
  generateCaptchaChallenge,
  verifyCaptchaInput,
  type CaptchaChallenge,
} from '../../utils/captcha';
import { validateLoginForm, type LoginErrors } from '../../utils/validation';
import { FormInput } from '../common/FormInput';
import { PasswordInput } from '../common/PasswordInput';
import { PrimaryButton } from '../common/PrimaryButton';
import { AuthBranding } from './AuthBranding';
import { CaptchaField } from './CaptchaField';
import { LoginModeSwitcher } from './LoginModeSwitcher';

interface LoginFormProps {
  mode: LoginMode;
  onModeChange: (mode: LoginMode) => void;
  onForgotPassword: () => void;
}

export function LoginForm({ mode, onModeChange, onForgotPassword }: LoginFormProps) {
  const navigate = useNavigate();
  const notify = useNotification();
  const { pendingSignup, setLastSignedInEmail, setAuthenticatedUser, signOut } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [captchaChallenge, setCaptchaChallenge] = useState<CaptchaChallenge>(() =>
    generateCaptchaChallenge()
  );
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [adminSession, setAdminSession] = useState<AuthenticatedUser | null>(null);

  const copy = LOGIN_MODE_COPY[mode];
  const isMissingRequiredFields = !email.trim() || !password;

  const refreshCaptcha = (clearError = true) => {
    setCaptchaChallenge(generateCaptchaChallenge());
    setCaptchaInput('');
    if (clearError) setCaptchaError(undefined);
  };

  const handleModeChange = (nextMode: LoginMode) => {
    if (nextMode === mode) return;
    onModeChange(nextMode);
    setErrors({});
    refreshCaptcha();
  };

  const handleFillDemoCredentials = (targetMode: LoginMode) => {
    if (submitting) return;
    const creds = DEMO_LOGIN_CREDENTIALS[targetMode];
    let activeChallenge = captchaChallenge;

    if (targetMode !== mode) {
      onModeChange(targetMode);
      activeChallenge = generateCaptchaChallenge();
      setCaptchaChallenge(activeChallenge);
    }

    setEmail(creds.email);
    setPassword(creds.password);
    setCaptchaInput(activeChallenge.code);
    setErrors({});
    setCaptchaError(undefined);

    notify.info({
      title: `${creds.label} Credentials Filled`,
      message: `Ready to open the ${
        targetMode === 'admin' ? 'Admin Dashboard' : 'Student Dashboard'
      }. Click Sign In to continue.`,
    });
  };

  const handleEmailBlur = () => {
    if (!email.trim()) return;
    const { email: emailErr } = validateLoginForm({ email, password: password || 'placeholder' });
    setErrors((prev) => ({ ...prev, email: emailErr }));
  };

  const handlePasswordBlur = () => {
    if (!password) return;
    const { password: pwdErr } = validateLoginForm({
      email: email.trim() || 'student@example.com',
      password,
    });
    setErrors((prev) => ({ ...prev, password: pwdErr }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateLoginForm({ email, password });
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
        title: hasFieldErrors ? 'Check Your Credentials' : 'Security Verification Required',
        message: hasFieldErrors
          ? 'Please enter a valid email address, password, and security code to continue.'
          : captchaResult.error || 'Please enter the security code shown on screen.',
      });
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const result = authenticateAccount({
        email,
        password,
        selectedMode: mode,
        pendingSignup,
      });

      setSubmitting(false);

      if (!result.ok || !result.user) {
        refreshCaptcha();
        notify.error({
          title: 'Sign In Failed',
          message:
            result.error ||
            'Invalid email address or password. Please check your credentials and try again.',
        });
        return;
      }

      setAuthenticatedUser(result.user);
      setLastSignedInEmail(result.user.email);
      notify.success({
        title: result.user.role === 'admin' ? 'Admin Session Active' : 'Welcome Back',
        message: `Signed in as ${result.user.fullName || result.user.email}.`,
      });

      if (result.redirectTo) {
        navigate(result.redirectTo);
        return;
      }

      if (result.user.role === 'admin') {
        setAdminSession(result.user);
      }
    }, 260);
  };

  const handleAdminSignOut = () => {
    setAdminSession(null);
    setPassword('');
    refreshCaptcha();
    signOut();
    notify.info({
      title: 'Signed Out',
      message: 'Your administrator session has ended safely.',
    });
  };

  if (adminSession) {
    return (
      <div className="space-y-6">
        <div className="lg:hidden">
          <AuthBranding compact showInstitute />
        </div>

        <div className="space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA]">
              Verified Administrator Session
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Signed In as Admin
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Authenticated as{' '}
              <span className="font-semibold text-slate-900 dark:text-white break-all">
                {adminSession.email}
              </span>
              . Your placement administrator session is active and kept separate from student
              portal routes.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 text-xs text-slate-600 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Role verified from account credentials (<span className="font-semibold text-slate-800">Admin</span>).
            Student routes remain restricted from administrator sessions.
          </span>
        </div>

        <PrimaryButton
          type="button"
          variant="secondary"
          onClick={handleAdminSignOut}
          leftIcon={<LogOut className="h-4 w-4" />}
        >
          Sign Out &amp; Return to Sign In
        </PrimaryButton>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Compact Brand Header on Mobile & Tablet */}
      <div className="lg:hidden pb-1">
        <AuthBranding compact showInstitute />
      </div>

      {/* Unified Student / Admin Mode Switcher */}
      <LoginModeSwitcher mode={mode} onChange={handleModeChange} disabled={submitting} />

      {/* Dynamic Heading & Subtitle */}
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#172554] dark:text-white">
          {copy.heading}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {copy.subtitle}
        </p>
      </div>

      {/* Credentials Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormInput
          label={copy.emailLabel}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={120}
          requiredField
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          onBlur={handleEmailBlur}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          maxLength={128}
          requiredField
          placeholder="Enter your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          onBlur={handlePasswordBlur}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex items-center gap-2 min-h-[40px] text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#2563EB] accent-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/30 cursor-pointer"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={onForgotPassword}
            className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] dark:text-[#60A5FA] dark:hover:text-blue-300 hover:underline underline-offset-2 whitespace-nowrap py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md"
          >
            Forgot password?
          </button>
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
          disabled={isMissingRequiredFields}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {copy.submitLabel}
        </PrimaryButton>
      </form>

      {/* One-Click Demo Credentials */}
      <div
        data-testid="demo-credentials-panel"
        className="rounded-xl border border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC]/85 dark:bg-[#0F172A]/90 p-3 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E293B] dark:text-[#F8FAFC]">
            <KeyRound
              className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]"
              aria-hidden="true"
            />
            Demo Credentials
          </span>
          <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Click to autofill
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleFillDemoCredentials('student')}
            data-testid="demo-fill-student"
            className={`group flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30 ${
              mode === 'student'
                ? 'border-[#93C5FD] bg-[#EFF6FF]/75 hover:bg-[#DBEAFE]/70 dark:border-[#3B82F6]/60 dark:bg-[#1A2742] dark:hover:bg-[#1E293B]'
                : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:hover:bg-[#1E293B]'
            }`}
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#DBEAFE] text-[#2563EB] dark:bg-[#3B82F6]/20 dark:text-[#60A5FA]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                Student Demo
              </span>
              <span className="block text-[10px] font-mono text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                {DEMO_LOGIN_CREDENTIALS.student.email}
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => handleFillDemoCredentials('admin')}
            data-testid="demo-fill-admin"
            className={`group flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30 ${
              mode === 'admin'
                ? 'border-[#93C5FD] bg-[#EFF6FF]/75 hover:bg-[#DBEAFE]/70 dark:border-[#3B82F6]/60 dark:bg-[#1A2742] dark:hover:bg-[#1E293B]'
                : 'border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#CBD5E1] hover:bg-[#F1F5F9] dark:border-[#334155] dark:bg-[#111827] dark:hover:bg-[#1E293B]'
            }`}
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E0E7FF] text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-[#A5B4FC]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                Admin Demo
              </span>
              <span className="block text-[10px] font-mono text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                {DEMO_LOGIN_CREDENTIALS.admin.email}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Contextual Footer Note (Maintains consistent form height across modes) */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-600 dark:text-slate-400">
        {mode === 'student' ? (
          <p>
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] dark:text-[#60A5FA] hover:underline underline-offset-2"
            >
              Create Account
            </Link>
          </p>
        ) : (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Authorized institute personnel only. Contact placement cell support for access.
          </p>
        )}
      </div>
    </div>
  );
}
