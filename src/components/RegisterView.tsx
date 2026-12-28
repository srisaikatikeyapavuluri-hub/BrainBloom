import { useRef, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { auth, FIREBASE_CONSOLE_AUTH_URL, FIREBASE_FIRESTORE_UPGRADE_URL, googleProvider } from '../lib/firebase';
import { createStudentProfile } from '../services/studentService';
import type {
  EducationBoard,
  InstitutionType,
  IntermediateGroup,
  IntermediateYear,
  ProfileCompletionValues,
  RegistrationFormValues,
  SchoolClass,
  StudentProfile,
} from '../types/student';
import {
  FIELD_LIMITS,
  getPasswordStrength,
  mapAuthErrorMessage,
  mapFirestoreErrorMessage,
  validateRegistrationForm,
  type FieldErrors,
} from '../utils/validation';
import { AcademicProfileFields } from './AcademicProfileFields';
import { AuthSplitShell } from './AuthSplitShell';
import { GoogleButton } from './GoogleButton';

export interface RegistrationPreset {
  institutionType?: InstitutionType;
  board?: EducationBoard;
  schoolClass?: SchoolClass;
  intermediateYear?: IntermediateYear;
  intermediateGroup?: IntermediateGroup;
}

interface RegisterViewProps {
  preset?: RegistrationPreset | null;
  onGoToSignIn: () => void;
  onRegistered: (profile: StudentProfile) => void;
  onGoogleAuthComplete: () => void;
}

export function RegisterView({
  preset,
  onGoToSignIn,
  onRegistered,
  onGoogleAuthComplete,
}: RegisterViewProps) {
  const [values, setValues] = useState<RegistrationFormValues>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    institutionName: '',
    institutionType: preset?.institutionType || '',
    board: preset?.board || '',
    schoolClass: preset?.schoolClass || '',
    intermediateYear: preset?.intermediateYear || '',
    intermediateGroup: preset?.intermediateGroup || '',
  });
  const [errors, setErrors] = useState<FieldErrors<RegistrationFormValues>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authBanner, setAuthBanner] = useState<{ message: string; isProviderDisabled?: boolean } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  const strength = getPasswordStrength(values.password);

  const updateField = <K extends keyof RegistrationFormValues>(
    field: K,
    value: RegistrationFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (authBanner) setAuthBanner(null);
  };

  const handleAcademicChange = <K extends keyof ProfileCompletionValues>(
    field: K,
    value: ProfileCompletionValues[K]
  ) => {
    updateField(field, value as RegistrationFormValues[K]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateRegistrationForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setAuthBanner({
        message: 'Please review the highlighted fields below before creating your account.',
      });
      requestAnimationFrame(() => {
        bannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    setSubmitting(true);
    setAuthBanner(null);
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        values.email.trim(),
        values.password
      );
      await updateProfile(credential.user, {
        displayName: values.fullName.trim(),
      });

      let savedProfile: StudentProfile;
      try {
        savedProfile = await createStudentProfile({
          uid: credential.user.uid,
          email: credential.user.email || values.email.trim().toLowerCase(),
          values: {
            fullName: values.fullName,
            institutionName: values.institutionName,
            institutionType: values.institutionType,
            board: values.board,
            schoolClass: values.schoolClass,
            intermediateYear: values.intermediateYear,
            intermediateGroup: values.intermediateGroup,
          },
        });
      } catch (profileError) {
        const mapped = mapFirestoreErrorMessage(profileError, FIREBASE_FIRESTORE_UPGRADE_URL);
        setAuthBanner({ message: mapped.message });
        return;
      }

      // Best-effort verification email so student email ownership can be verified
      void sendEmailVerification(credential.user).catch(() => {});

      onRegistered(savedProfile);
    } catch (error) {
      setAuthBanner(mapAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setGoogleLoading(true);
    setAuthBanner(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onGoogleAuthComplete();
    } catch (error) {
      setAuthBanner(mapAuthErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const strengthColors: Record<number, string> = {
    1: 'bg-red-500',
    2: 'bg-amber-500',
    3: 'bg-blue-600',
    4: 'bg-emerald-600',
  };

  return (
    <AuthSplitShell
      heading="Create Student Account"
      subheading="Set up your account with your school or intermediate college details to unlock your personalized study dashboard."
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
          aria-selected="false"
          onClick={onGoToSignIn}
          className="min-h-[40px] rounded-md px-4 py-2 text-sm font-medium text-[#4A3087] transition-colors hover:text-[#183B73] whitespace-nowrap"
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="true"
          className="min-h-[40px] rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#183B73] shadow-sm whitespace-nowrap"
        >
          Create Account
        </button>
      </div>

      {authBanner && (
        <div
          ref={bannerRef}
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-relaxed text-red-800"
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

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Section 1: Account Credentials */}
        <div className="space-y-5">
          <div className="border-b border-[#DCE1F7] pb-2">
            <h2 className="text-sm font-semibold text-[#183B73]">1. Account Details</h2>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-800">
              Email ID <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={FIELD_LIMITS.email.max}
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="student@school.edu"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'reg-email-error' : undefined}
                className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                }`}
              />
            </div>
            {errors.email && (
              <p id="reg-email-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.email}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-slate-800">
                Password <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={FIELD_LIMITS.password.max}
                  value={values.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Min 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'reg-password-error' : undefined}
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
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {values.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1 rounded-full transition-colors ${
                          strength.score >= step ? strengthColors[strength.score] : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-slate-600">{strength.label}</span>
                </div>
              )}
              {errors.password && (
                <p id="reg-password-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm-password" className="block text-sm font-medium text-slate-800">
                Confirm Password <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  maxLength={FIELD_LIMITS.password.max}
                  value={values.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'reg-confirm-password-error' : undefined}
                  className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirmPassword}
                  className="absolute right-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="reg-confirm-password-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Student & Academic Details */}
        <div className="space-y-5">
          <div className="border-b border-[#DCE1F7] pb-2">
            <h2 className="text-sm font-semibold text-[#183B73]">2. Student &amp; Academic Details</h2>
          </div>

          <AcademicProfileFields
            idPrefix="reg"
            values={values}
            errors={errors}
            onChange={handleAcademicChange}
            showNameField
            showSubjectPreview
          />
        </div>

        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Creating account...' : 'Create Account & Go to Dashboard'}</span>
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-[#DCE1F7]" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-500">or register quickly with</span>
        <span className="h-px flex-1 bg-[#DCE1F7]" aria-hidden="true" />
      </div>

      <GoogleButton
        label="Continue with Google"
        loading={googleLoading}
        disabled={submitting}
        onClick={handleGoogleRegister}
      />

      <p className="mt-6 text-center text-sm text-[#1E293B]/75">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onGoToSignIn}
          className="font-semibold text-[#5E3FA6] hover:text-[#183B73] hover:underline underline-offset-2"
        >
          Sign in here
        </button>
      </p>
    </AuthSplitShell>
  );
}
