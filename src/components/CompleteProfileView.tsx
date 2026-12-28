import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { AlertCircle, Loader2 } from 'lucide-react';
import { createStudentProfile } from '../services/studentService';
import type { ProfileCompletionValues, StudentProfile } from '../types/student';
import { validateAcademicFields, type FieldErrors } from '../utils/validation';
import { AcademicProfileFields } from './AcademicProfileFields';
import { AuthSplitShell } from './AuthSplitShell';

interface CompleteProfileViewProps {
  user: User;
  onSaved: (profile: StudentProfile) => void;
}

export function CompleteProfileView({ user, onSaved }: CompleteProfileViewProps) {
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
  const [submitError, setSubmitError] = useState('');

  const handleChange = <K extends keyof ProfileCompletionValues>(
    field: K,
    value: ProfileCompletionValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateAcademicFields(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setSubmitError('Please complete all required academic fields below.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      const profile = await createStudentProfile({
        uid: user.uid,
        email: user.email || '',
        values,
      });
      onSaved(profile);
    } catch {
      setSubmitError('Could not save your profile right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      heading="Complete your academic profile"
      subheading={`Signed in as ${user.email || 'student'}. Add your school or intermediate college details to personalize your dashboard.`}
    >
      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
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
