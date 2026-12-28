import { useState, type FormEvent } from 'react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { auth, FIREBASE_CONSOLE_AUTH_URL, googleProvider } from '../lib/firebase';
import type { SignInFormValues } from '../types/student';
import {
  FIELD_LIMITS,
  isValidEmail,
  mapAuthErrorMessage,
  validateSignInForm,
  type FieldErrors,
} from '../utils/validation';
import { AuthSplitShell } from './AuthSplitShell';
import { GoogleButton } from './GoogleButton';

interface SignInViewProps {
  onGoToRegister: () => void;
  onAuthComplete: () => void;
}

export function SignInView({ onGoToRegister, onAuthComplete }: SignInViewProps) {
  const [values, setValues] = useState<SignInFormValues>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<SignInFormValues>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authBanner, setAuthBanner] = useState<{ message: string; isProviderDisabled?: boolean } | null>(null);

  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);

  const updateField = <K extends keyof SignInFormValues>(field: K, value: SignInFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (authBanner) setAuthBanner(null);
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateSignInForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    setAuthBanner(null);
    try {
      await signInWithEmailAndPassword(auth, values.email.trim(), values.password);
      onAuthComplete();
    } catch (error) {
      setAuthBanner(mapAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setAuthBanner(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onAuthComplete();
    } catch (error) {
      setAuthBanner(mapAuthErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = resetEmail.trim();
    if (!trimmed) {
      setResetError('Please enter your registered email ID.');
      return;
    }
    if (!isValidEmail(trimmed)) {
      setResetError('Enter a valid email address.');
      return;
    }

    setResetSubmitting(true);
    setResetError('');
    setResetSuccess('');
    try {
      await sendPasswordResetEmail(auth, trimmed);
      setResetSuccess(`If an account exists for ${trimmed}, a password reset link has been sent.`);
    } catch (error) {
      setResetError(mapAuthErrorMessage(error).message);
    } finally {
      setResetSubmitting(false);
    }
  };

  if (resetMode) {
    return (
      <AuthSplitShell
        heading="Reset your password"
        subheading="Enter the email ID linked to your student account and we will send you a password reset link."
      >
        <form onSubmit={handleResetSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="reset-email" className="block text-sm font-medium text-slate-800">
              Email ID
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.email.max}
                value={resetEmail}
                onChange={(e) => {
                  setResetEmail(e.target.value);
                  setResetError('');
                  setResetSuccess('');
                }}
                placeholder="student@school.edu"
                aria-invalid={Boolean(resetError)}
                className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  resetError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
            </div>
            {resetError && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{resetError}</span>
              </p>
            )}
            {resetSuccess && (
              <p
                role="status"
                className="mt-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{resetSuccess}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={resetSubmitting}
            className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resetSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>{resetSubmitting ? 'Sending link...' : 'Send Reset Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setResetMode(false);
              setResetError('');
              setResetSuccess('');
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5E3FA6] hover:text-[#183B73]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Sign In</span>
          </button>
        </form>
      </AuthSplitShell>
    );
  }

  return (
    <AuthSplitShell
      heading="Student Sign In"
      subheading="Sign in to access your subjects, board syllabus, and personalized study dashboard."
    >
      {/* Mode switcher tabs */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="mb-6 grid grid-cols-2 rounded-lg bg-[#E9E9FF]/75 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected="true"
          className="min-h-[40px] rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#183B73] shadow-sm whitespace-nowrap"
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          onClick={onGoToRegister}
          className="min-h-[40px] rounded-md px-4 py-2 text-sm font-medium text-[#4A3087] transition-colors hover:text-[#183B73] whitespace-nowrap"
        >
          Create Account
        </button>
      </div>

      {authBanner && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="font-medium">{authBanner.message}</p>
              {authBanner.isProviderDisabled && (
                <a
                  href={FIREBASE_CONSOLE_AUTH_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
                >
                  Open Firebase Authentication Settings
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSignInSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="signin-email" className="block text-sm font-medium text-slate-800">
            Email ID
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={FIELD_LIMITS.email.max}
              value={values.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="student@school.edu"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signin-email-error' : undefined}
              className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
          </div>
          {errors.email && (
            <p id="signin-email-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="signin-password" className="block text-sm font-medium text-slate-800">
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(values.email);
                setResetMode(true);
              }}
              className="text-xs font-medium text-[#5E3FA6] hover:text-[#183B73] hover:underline underline-offset-2 whitespace-nowrap"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative mt-1.5">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="signin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              maxLength={FIELD_LIMITS.password.max}
              value={values.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'signin-password-error' : undefined}
              className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                  : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
          {errors.password && (
            <p id="signin-password-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#DCE1F7]" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-500">or</span>
        <span className="h-px flex-1 bg-[#DCE1F7]" aria-hidden="true" />
      </div>

      <GoogleButton
        label="Continue with Google"
        loading={googleLoading}
        disabled={submitting}
        onClick={handleGoogleSignIn}
      />

      <p className="mt-6 text-center text-sm text-[#1E293B]/75">
        New to BrainBloom?{' '}
        <button
          type="button"
          onClick={onGoToRegister}
          className="font-semibold text-[#5E3FA6] hover:text-[#183B73] hover:underline underline-offset-2"
        >
          Create a student account
        </button>
      </p>
    </AuthSplitShell>
  );
}
