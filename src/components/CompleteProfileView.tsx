import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { AlertCircle, Loader2 } from 'lucide-react';
import { FIREBASE_FIRESTORE_UPGRADE_URL } from '../lib/firebase';
import { createStudentProfile } from '../services/studentService';
import type { ProfileCompletionValues, StudentProfile } from '../types/student';
import {
  mapFirestoreErrorMessage,
  validateAcademicFields,
  type FieldErrors,
} from '../utils/validation';
import { AcademicProfileFields } from './AcademicProfileFields';
import { AuthSplitShell } from './AuthSplitShell';

interface CompleteProfileViewProps {
  user: User;
  onSaved: (profile: StudentProfile) => void;
}

export function CompleteProfileView({ user, onSaved }: CompleteProfileViewProps) {
  const resolvedEmail = (user.email || user.providerData[0]?.email || '').trim().toLowerCase();
  const [values, setValues] = useState<ProfileCompletionValues>({
    fullName: user.displayName || '',
    institutionName: '',
    institutionType: '',
    board: '',
    schoolClass: '',
    intermediateYear: '',
    intermediateGroup: '',
  });
  const [errors, setErrors] = useState<FieldErrors<ProfileCompletionValues>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    actionUrl?: string;
    actionLabel?: string;
  } | null>(null);

  const handleChange = <K extends keyof ProfileCompletionValues>(
    field: K,
    value: ProfileCompletionValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateAcademicFields(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setSubmitError({ message: 'Please complete all required academic fields below.' });
      return;
    }

    if (!resolvedEmail) {
      setSubmitError({
        message: 'No email address is linked to this account. Please sign out and sign in with Google or email.',
      });
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const profile = await createStudentProfile({
        uid: user.uid,
        email: resolvedEmail,
        values,
      });
      onSaved(profile);
    } catch (error) {
      const mapped = mapFirestoreErrorMessage(error, FIREBASE_FIRESTORE_UPGRADE_URL);
      setSubmitError({
        message: mapped.message,
        actionUrl: mapped.actionUrl,
        actionLabel: mapped.actionLabel,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      heading="Complete your academic profile"
      subheading={`Signed in as ${resolvedEmail || 'student'}. Add your school or intermediate college details to personalize your dashboard.`}
    >
      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1.5">
            <p>{submitError.message}</p>
            {submitError.actionUrl && submitError.actionLabel && (
              <a
                href={submitError.actionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-block font-semibold text-blue-700 underline underline-offset-2 hover:text-blue-800"
              >
                {submitError.actionLabel}
              </a>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <AcademicProfileFields
          idPrefix="complete"
          values={values}
          errors={errors}
          onChange={handleChange}
          showNameField
          showSubjectPreview
        />

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Saving profile...' : 'Save & Open Dashboard'}</span>
        </button>
      </form>
    </AuthSplitShell>
  );
}
