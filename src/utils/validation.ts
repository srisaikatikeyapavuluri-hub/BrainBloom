import type {
  EducationBoard,
  IntermediateGroup,
  IntermediateYear,
  ProfileCompletionValues,
  RegistrationFormValues,
  SchoolClass,
  SignInFormValues,
  StudentProfile,
  SubjectStatus,
} from '../types/student';
import {
  EDUCATION_BOARDS,
  INTERMEDIATE_GROUPS,
  INTERMEDIATE_YEARS,
  SCHOOL_CLASSES,
} from './academicCatalog';

// Constraints kept strictly synchronized with firebase-blueprint.json
export const FIELD_LIMITS = {
  uid: { min: 1, max: 128 },
  fullName: { min: 2, max: 80 },
  email: { min: 5, max: 120 },
  password: { min: 8, max: 128 },
  institutionName: { min: 2, max: 120 },
  studyGoal: { min: 0, max: 200 },
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HAS_LETTER_PATTERN = /[a-zA-Z]/;
export const HAS_NUMBER_PATTERN = /\d/;

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return (
    trimmed.length >= FIELD_LIMITS.email.min &&
    trimmed.length <= FIELD_LIMITS.email.max &&
    EMAIL_PATTERN.test(trimmed)
  );
}

export function validateSignInForm(values: SignInFormValues): FieldErrors<SignInFormValues> {
  const errors: FieldErrors<SignInFormValues> = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = 'Please enter your email ID.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address (for example, student@school.edu).';
  }

  if (!values.password) {
    errors.password = 'Please enter your password.';
  } else if (values.password.length > FIELD_LIMITS.password.max) {
    errors.password = `Password must be ${FIELD_LIMITS.password.max} characters or fewer.`;
  }

  return errors;
}

export function validateAcademicFields(
  values: ProfileCompletionValues
): FieldErrors<ProfileCompletionValues> {
  const errors: FieldErrors<ProfileCompletionValues> = {};

  const fullName = values.fullName.trim();
  if (!fullName) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length < FIELD_LIMITS.fullName.min) {
    errors.fullName = `Name must be at least ${FIELD_LIMITS.fullName.min} characters.`;
  } else if (fullName.length > FIELD_LIMITS.fullName.max) {
    errors.fullName = `Name must be ${FIELD_LIMITS.fullName.max} characters or fewer.`;
  }

  const institutionName = values.institutionName.trim();
  if (!institutionName) {
    errors.institutionName = values.institutionType === 'intermediate'
      ? 'Please enter your Intermediate College name.'
      : 'Please enter your School or College name.';
  } else if (institutionName.length < FIELD_LIMITS.institutionName.min) {
    errors.institutionName = `Institution name must be at least ${FIELD_LIMITS.institutionName.min} characters.`;
  } else if (institutionName.length > FIELD_LIMITS.institutionName.max) {
    errors.institutionName = `Institution name must be ${FIELD_LIMITS.institutionName.max} characters or fewer.`;
  }

  if (values.institutionType !== 'school' && values.institutionType !== 'intermediate') {
    errors.institutionType = 'Please select whether you attend School or Intermediate College.';
  }

  if (!values.board || !EDUCATION_BOARDS.includes(values.board as EducationBoard)) {
    errors.board = 'Please select your education board (CBSE, ICSE, or State Board).';
  }

  if (values.institutionType === 'school') {
    if (!values.schoolClass || !SCHOOL_CLASSES.includes(values.schoolClass as SchoolClass)) {
      errors.schoolClass = 'Please select your class (Class 6 to Class 10).';
    }
  } else if (values.institutionType === 'intermediate') {
    if (!values.intermediateYear || !INTERMEDIATE_YEARS.includes(values.intermediateYear as IntermediateYear)) {
      errors.intermediateYear = 'Please select First Year or Second Year.';
    }
    const validGroups = INTERMEDIATE_GROUPS.map((g) => g.id);
    if (!values.intermediateGroup || !validGroups.includes(values.intermediateGroup as IntermediateGroup)) {
      errors.intermediateGroup = 'Please select your group: MPC or BiPC.';
    }
  }

  return errors;
}

export function validateRegistrationForm(
  values: RegistrationFormValues
): FieldErrors<RegistrationFormValues> {
  const errors: FieldErrors<RegistrationFormValues> = {
    ...validateAcademicFields(values),
  };

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Please enter your email ID.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address (for example, name@example.com).';
  }

  if (!values.password) {
    errors.password = 'Please create a password.';
  } else if (values.password.length < FIELD_LIMITS.password.min) {
    errors.password = `Password must be at least ${FIELD_LIMITS.password.min} characters.`;
  } else if (values.password.length > FIELD_LIMITS.password.max) {
    errors.password = `Password must be ${FIELD_LIMITS.password.max} characters or fewer.`;
  } else if (!HAS_LETTER_PATTERN.test(values.password) || !HAS_NUMBER_PATTERN.test(values.password)) {
    errors.password = 'Include at least one letter and one number.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function sanitizeStudyGoal(raw: string): string {
  return raw.trim().slice(0, FIELD_LIMITS.studyGoal.max);
}

export function computeSubjectStatus(completedChapters: number, totalChapters: number): SubjectStatus {
  if (totalChapters <= 0 || completedChapters <= 0) return 'not_started';
  if (completedChapters >= totalChapters) return 'completed';
  return 'in_progress';
}

export function buildStudentProfilePayload(params: {
  uid: string;
  email: string;
  values: ProfileCompletionValues;
}): Omit<StudentProfile, 'createdAt' | 'updatedAt'> {
  const { uid, email, values } = params;
  const base: Omit<StudentProfile, 'createdAt' | 'updatedAt'> = {
    uid: uid.trim(),
    fullName: values.fullName.trim().slice(0, FIELD_LIMITS.fullName.max),
    email: email.trim().toLowerCase().slice(0, FIELD_LIMITS.email.max),
    institutionName: values.institutionName.trim().slice(0, FIELD_LIMITS.institutionName.max),
    institutionType: values.institutionType as 'school' | 'intermediate',
    board: values.board as EducationBoard,
  };

  if (base.institutionType === 'school') {
    base.schoolClass = values.schoolClass as SchoolClass;
  } else {
    base.intermediateYear = values.intermediateYear as IntermediateYear;
    base.intermediateGroup = values.intermediateGroup as IntermediateGroup;
  }

  return base;
}

export function mapAuthErrorMessage(error: unknown): { message: string; isProviderDisabled?: boolean } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { message: 'Incorrect email ID or password. Please check your details and try again.' };
    case 'auth/email-already-in-use':
      return { message: 'An account with this email ID already exists. Try signing in instead.' };
    case 'auth/invalid-email':
      return { message: 'Please enter a valid email address.' };
    case 'auth/weak-password':
      return { message: 'Password is too weak. Use at least 8 characters with letters and numbers.' };
    case 'auth/too-many-requests':
      return { message: 'Too many attempts. Please wait a minute and try again.' };
    case 'auth/network-request-failed':
      return { message: 'Network error. Please check your internet connection and try again.' };
    case 'auth/popup-closed-by-user':
      return { message: 'Sign-in window was closed before completing. Please try again.' };
    case 'auth/popup-blocked':
      return { message: 'Your browser blocked the sign-in popup. Allow popups for this site and retry.' };
    case 'auth/operation-not-allowed':
      return {
        isProviderDisabled: true,
        message:
          'Email & Password sign-in is not yet enabled in this Firebase project. Please enable the Email/Password provider in the Firebase Console under Authentication → Sign-in method, or use Continue with Google.',
      };
    case 'auth/unauthorized-domain':
      return {
        message: 'This domain is not yet authorized for Google Sign-In in Firebase Console.',
      };
    default:
      return { message: 'Unable to complete authentication right now. Please try again.' };
  }
}

export function mapFirestoreErrorMessage(
  error: unknown,
  upgradeUrl?: string
): { message: string; isPermissionError?: boolean; isQuotaError?: boolean; actionUrl?: string; actionLabel?: string } {
  let rawMessage = '';
  let code = '';

  if (error instanceof Error) {
    rawMessage = error.message;
    try {
      const parsed = JSON.parse(error.message) as { error?: unknown };
      if (parsed && typeof parsed.error === 'string') {
        rawMessage = parsed.error;
      }
    } catch {
      // Not a JSON-encoded FirestoreErrorInfo payload
    }
  } else if (typeof error === 'object' && error !== null) {
    if ('code' in error) code = String((error as { code: unknown }).code);
    if ('message' in error) rawMessage = String((error as { message: unknown }).message);
  } else {
    rawMessage = String(error ?? '');
  }

  const normalized = `${code} ${rawMessage}`.toLowerCase();

  if (
    normalized.includes('free daily') ||
    normalized.includes('quota exceeded') ||
    normalized.includes('resource-exhausted')
  ) {
    return {
      isQuotaError: true,
      message:
        'Daily free database quota has been reached. Quota resets daily at midnight Pacific time.',
      actionUrl: upgradeUrl,
      actionLabel: upgradeUrl ? 'View Firestore Quota & Upgrade Options' : undefined,
    };
  }

  if (
    normalized.includes('permission-denied') ||
    normalized.includes('missing or insufficient permissions')
  ) {
    return {
      isPermissionError: true,
      message:
        'Your account did not have permission to save to the database. Please sign out and sign in again, or verify that the Firestore security rules are deployed for this project.',
    };
  }

  if (normalized.includes('unauthenticated')) {
    return {
      message: 'Your sign-in session has expired. Please sign out and sign in again to save your profile.',
    };
  }

  if (
    normalized.includes('client is offline') ||
    normalized.includes('unavailable') ||
    normalized.includes('network') ||
    normalized.includes('failed to fetch')
  ) {
    return {
      message: 'Could not reach the database right now. Please check your internet connection and try again.',
    };
  }

  if (normalized.includes('not-found') || normalized.includes('does not exist')) {
    return {
      message:
        'The configured Firestore database could not be found. Please verify your Firebase project and database settings.',
    };
  }

  if (normalized.includes('invalid-argument')) {
    return {
      message: 'Some profile details could not be accepted. Please review your entries and try again.',
    };
  }

  return {
    message: 'Could not save your profile right now. Please try again.',
  };
}

export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
} {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (HAS_LETTER_PATTERN.test(password) && HAS_NUMBER_PATTERN.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password) || password.length >= 12) score += 1;

  const labels: Record<number, string> = {
    1: 'Weak',
    2: 'Fair',
    3: 'Good',
    4: 'Strong',
  };
  return {
    score: score as 0 | 1 | 2 | 3 | 4,
    label: labels[score] || 'Weak',
  };
}
