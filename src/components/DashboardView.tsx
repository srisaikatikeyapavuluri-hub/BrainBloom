import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { sendEmailVerification, type User } from 'firebase/auth';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  FlaskConical,
  Loader2,
  MailCheck,
  Minus,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import { FIREBASE_FIRESTORE_UPGRADE_URL } from '../lib/firebase';
import {
  fetchSubjectProgressMap,
  saveSubjectProgress,
  updateStudentProfile,
} from '../services/studentService';
import type {
  ProfileCompletionValues,
  StudentProfile,
  SubjectItem,
  SubjectProgress,
} from '../types/student';
import {
  calculateCurriculumTotals,
  formatAcademicLabel,
  getSubjectsForSelection,
} from '../utils/academicCatalog';
import {
  FIELD_LIMITS,
  mapFirestoreErrorMessage,
  sanitizeStudyGoal,
  validateAcademicFields,
  type FieldErrors,
} from '../utils/validation';
import { AcademicProfileFields } from './AcademicProfileFields';

interface DashboardViewProps {
  user: User;
  profile: StudentProfile;
  onProfileUpdated: (profile: StudentProfile) => void;
  onOpenResources: (subjectId?: string) => void;
  onOpenTests: () => void;
  onOpenSolved: () => void;
  onOpenProgress: () => void;
  onOpenPyq: () => void;
}

const BANNER_IMAGE_SRC = '/src/assets/images/dashboard_study_banner_1798377125955.jpg';

export function DashboardView({
  user,
  profile,
  onProfileUpdated,
  onOpenResources,
  onOpenTests,
  onOpenSolved,
  onOpenProgress,
  onOpenPyq,
}: DashboardViewProps) {
  const [progressMap, setProgressMap] = useState<Record<string, SubjectProgress>>({});
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState('');
  const [savingSubjectId, setSavingSubjectId] = useState<string | null>(null);
  const [activeGoalSubject, setActiveGoalSubject] = useState<SubjectItem | null>(null);
  const [goalDraft, setGoalDraft] = useState('');
  const [goalNotice, setGoalNotice] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [editValues, setEditValues] = useState<ProfileCompletionValues>({
    fullName: profile.fullName,
    institutionName: profile.institutionName,
    institutionType: profile.institutionType,
    board: profile.board,
    schoolClass: profile.schoolClass || '',
    intermediateYear: profile.intermediateYear || '',
    intermediateGroup: profile.intermediateGroup || '',
  });
  const [editErrors, setEditErrors] = useState<FieldErrors<ProfileCompletionValues>>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [editErrorBanner, setEditErrorBanner] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationSending, setVerificationSending] = useState(false);

  const subjects = useMemo(
    () =>
      getSubjectsForSelection({
        institutionType: profile.institutionType,
        board: profile.board,
        schoolClass: profile.schoolClass,
        intermediateYear: profile.intermediateYear,
        intermediateGroup: profile.intermediateGroup,
      }),
    [profile]
  );

  const totals = useMemo(() => calculateCurriculumTotals(subjects), [subjects]);

  const completedChaptersTotal = useMemo(() => {
    return subjects.reduce((sum, subject) => {
      const record = progressMap[subject.id];
      return sum + (record ? Math.min(subject.totalChapters, record.completedChapters) : 0);
    }, 0);
  }, [subjects, progressMap]);

  const overallPercent =
    totals.totalChapters > 0
      ? Math.round((completedChaptersTotal / totals.totalChapters) * 100)
      : 0;

  useEffect(() => {
    let active = true;
    const loadProgress = async () => {
      setLoadingProgress(true);
      setProgressError('');
      try {
        const data = await fetchSubjectProgressMap(user.uid);
        if (active) setProgressMap(data);
      } catch {
        if (active) setProgressError('Could not load your saved subject progress right now.');
      } finally {
        if (active) setLoadingProgress(false);
      }
    };
    void loadProgress();
    return () => {
      active = false;
    };
  }, [user.uid]);

  const handleAdjustChapter = async (subject: SubjectItem, delta: number) => {
    const existing = progressMap[subject.id];
    const current = existing?.completedChapters ?? 0;
    const nextCompleted = Math.max(0, Math.min(subject.totalChapters, current + delta));
    if (nextCompleted === current) return;

    const optimistic: SubjectProgress = {
      ownerId: user.uid,
      subjectId: subject.id,
      subjectName: subject.name,
      completedChapters: nextCompleted,
      totalChapters: subject.totalChapters,
      status:
        nextCompleted === 0
          ? 'not_started'
          : nextCompleted >= subject.totalChapters
            ? 'completed'
            : 'in_progress',
      studyGoal: existing?.studyGoal || '',
    };

    setSavingSubjectId(subject.id);
    setProgressMap((prev) => ({ ...prev, [subject.id]: optimistic }));
    setProgressError('');

    try {
      const saved = await saveSubjectProgress({
        uid: user.uid,
        subjectId: subject.id,
        subjectName: subject.name,
        completedChapters: nextCompleted,
        totalChapters: subject.totalChapters,
        studyGoal: existing?.studyGoal || '',
      });
      setProgressMap((prev) => ({ ...prev, [subject.id]: saved }));
    } catch {
      setProgressMap((prev) => {
        const reverted = { ...prev };
        if (existing) reverted[subject.id] = existing;
        else delete reverted[subject.id];
        return reverted;
      });
      setProgressError(`Unable to save progress for ${subject.name}. Please try again.`);
    } finally {
      setSavingSubjectId(null);
    }
  };

  const openGoalEditor = (subject: SubjectItem) => {
    setActiveGoalSubject(subject);
    setGoalDraft(progressMap[subject.id]?.studyGoal || '');
    setGoalNotice('');
  };

  const handleSaveGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeGoalSubject) return;
    const subject = activeGoalSubject;
    const existing = progressMap[subject.id];
    const cleanGoal = sanitizeStudyGoal(goalDraft);

    setSavingSubjectId(subject.id);
    setProgressError('');
    try {
      const saved = await saveSubjectProgress({
        uid: user.uid,
        subjectId: subject.id,
        subjectName: subject.name,
        completedChapters: existing?.completedChapters ?? 0,
        totalChapters: subject.totalChapters,
        studyGoal: cleanGoal,
      });
      setProgressMap((prev) => ({ ...prev, [subject.id]: saved }));
      setGoalNotice(`Study note saved for ${subject.name}.`);
      setActiveGoalSubject(null);
    } catch {
      setProgressError(`Could not save your study note for ${subject.name}.`);
    } finally {
      setSavingSubjectId(null);
    }
  };

  const openEditModal = () => {
    setEditValues({
      fullName: profile.fullName,
      institutionName: profile.institutionName,
      institutionType: profile.institutionType,
      board: profile.board,
      schoolClass: profile.schoolClass || '',
      intermediateYear: profile.intermediateYear || '',
      intermediateGroup: profile.intermediateGroup || '',
    });
    setEditErrors({});
    setEditErrorBanner('');
    setEditOpen(true);
  };

  const handleEditFieldChange = <K extends keyof ProfileCompletionValues>(
    field: K,
    value: ProfileCompletionValues[K]
  ) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
    if (editErrors[field]) {
      setEditErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (editErrorBanner) setEditErrorBanner('');
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateAcademicFields(editValues);
    if (Object.keys(validation).length > 0) {
      setEditErrors(validation);
      setEditErrorBanner('Please fix the highlighted fields before saving.');
      return;
    }

    setSavingProfile(true);
    setEditErrorBanner('');
    try {
      const updated = await updateStudentProfile({
        uid: user.uid,
        email: profile.email,
        values: editValues,
        previousInstitutionType: profile.institutionType,
      });
      onProfileUpdated(updated);
      setEditOpen(false);
    } catch (error) {
      const mapped = mapFirestoreErrorMessage(error, FIREBASE_FIRESTORE_UPGRADE_URL);
      setEditErrorBanner(mapped.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleResendVerification = async () => {
    setVerificationSending(true);
    try {
      await sendEmailVerification(user);
      setVerificationSent(true);
    } catch {
      setProgressError('Could not send verification email right now. Please try again shortly.');
    } finally {
      setVerificationSending(false);
    }
  };

  const firstName = profile.fullName.trim().split(' ')[0] || 'Student';
  const academicLabel = formatAcademicLabel(profile);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Optional email verification reminder */}
      {!user.emailVerified && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm text-blue-950">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <p>
              {verificationSent
                ? `Verification link sent to ${user.email}. Please check your inbox and reload after verifying.`
                : `Verify your email address (${user.email}) to keep your student account secure and enable cloud recovery.`}
            </p>
          </div>
          {!verificationSent && (
            <button
              type="button"
              disabled={verificationSending}
              onClick={handleResendVerification}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-blue-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 whitespace-nowrap shrink-0"
            >
              {verificationSending ? 'Sending...' : 'Send Verification Email'}
            </button>
          )}
        </div>
      )}

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D4D8F6] bg-gradient-to-r from-[#F3F5FF] via-[#EAEFFF] to-[#E9E9FF] shadow-card">
        <img
          src={BANNER_IMAGE_SRC}
          alt="Minimalist light blue open book abstract graphic"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-80"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F3F5FF]/95 via-[#EDEFFF]/88 to-[#E9E9FF]/45"
        />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#5E3FA6]">
              BrainBloom <span aria-hidden="true">·</span> Learn Today. Grow Tomorrow.
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#183B73] sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#1E293B]/80">
              <Building2 className="h-4 w-4 shrink-0 text-[#7955C7]" aria-hidden="true" />
              <span>{profile.institutionName}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="font-medium text-[#3159C9]">{academicLabel}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenProgress}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#3159C9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183B73] whitespace-nowrap shrink-0"
            >
              <span>Learning Progress</span>
            </button>
            <button
              type="button"
              onClick={onOpenPyq}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#183B73] shadow-sm transition-colors hover:border-[#7955C7] hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              <span>PYQ Papers</span>
            </button>
            <button
              type="button"
              onClick={onOpenSolved}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#183B73] shadow-sm transition-colors hover:border-[#7955C7] hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              <span>Solved Problems</span>
            </button>
            <button
              type="button"
              onClick={onOpenTests}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#183B73] shadow-sm transition-colors hover:border-[#7955C7] hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              <span>Practice Tests</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenResources()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#183B73] shadow-sm transition-colors hover:border-[#7955C7] hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              <span>Web Search</span>
            </button>
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#DCE1F7] bg-white/95 px-4 py-2.5 text-sm font-semibold text-[#4A3087] shadow-sm transition-colors hover:bg-[#E9E9FF] whitespace-nowrap shrink-0"
            >
              <Pencil className="h-4 w-4 text-[#7955C7]" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip */}
      <section
        aria-label="Academic progress summary"
        className="mt-6 grid grid-cols-2 divide-y divide-[#E3E7F7] overflow-hidden rounded-2xl border border-[#DCE1F7] bg-white shadow-card sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Enrolled Subjects</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">{totals.subjectCount}</p>
          <p className="mt-0.5 text-xs text-slate-500">
            {profile.institutionType === 'intermediate'
              ? `${profile.intermediateGroup} Stream`
              : profile.schoolClass}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Overall Progress</p>
          <p className="mt-1 text-2xl font-bold text-[#3159C9] tabular-nums">{overallPercent}%</p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {completedChaptersTotal} of {totals.totalChapters} chapters
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Weekly Study Plan</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">{totals.weeklyHours} hrs</p>
          <p className="mt-0.5 text-xs text-slate-500">Recommended pace</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Lab Subjects</p>
          <p className="mt-1 text-2xl font-bold text-[#5E3FA6] tabular-nums">{totals.labCount}</p>
          <p className="mt-0.5 text-xs text-slate-500">Practical coursework</p>
        </div>
      </section>

      {progressError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{progressError}</span>
        </div>
      )}

      {goalNotice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            {goalNotice}
          </span>
          <button
            type="button"
            onClick={() => setGoalNotice('')}
            aria-label="Dismiss notification"
            className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Subjects & Progress Grid */}
      <section className="mt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-xl font-bold text-[#183B73]">Your Subjects</h2>
          <p className="text-xs text-slate-500">
            Track completed chapters and add personal study goals for each subject.
          </p>
        </div>

        {loadingProgress ? (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="h-4 w-20 rounded bg-slate-100" />
                <div className="mt-4 h-5 w-40 rounded bg-slate-100" />
                <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-3/4 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const record = progressMap[subject.id];
              const completed = record ? Math.min(subject.totalChapters, record.completedChapters) : 0;
              const percent = Math.round((completed / subject.totalChapters) * 100);
              const isSaving = savingSubjectId === subject.id;
              const statusLabel =
                completed === 0
                  ? 'Not started'
                  : completed >= subject.totalChapters
                    ? 'Completed'
                    : 'In progress';

              return (
                <article
                  key={subject.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-6 shadow-card transition-colors hover:border-[#7955C7]/55"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono text-[#5E3FA6]">{subject.code}</span>
                      <span className="inline-flex items-center gap-1">
                        {subject.hasLab ? (
                          <>
                            <FlaskConical className="h-3.5 w-3.5 text-[#7955C7]" aria-hidden="true" />
                            <span>Lab</span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="h-3.5 w-3.5 text-[#6B86E5]" aria-hidden="true" />
                            <span>Theory</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{subject.weeklyHours} hrs/wk</span>
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold text-[#183B73]">{subject.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {subject.topics.join(' · ')}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-5">
                      <div className="flex items-baseline justify-between text-xs">
                        <span
                          className={`font-medium ${
                            completed >= subject.totalChapters ? 'text-emerald-700' : 'text-slate-700'
                          }`}
                        >
                          {completed >= subject.totalChapters && (
                            <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {statusLabel}
                        </span>
                        <span className="font-medium text-slate-600 tabular-nums">
                          {completed}/{subject.totalChapters} ({percent}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E9E9FF]">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            completed >= subject.totalChapters ? 'bg-[#7955C7]' : 'bg-[#3159C9]'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {record?.studyGoal && (
                      <p className="mt-3 text-xs text-[#1E293B] bg-[#F3F5FF] rounded-lg px-3 py-2 border border-[#DCE1F7]">
                        <span className="font-semibold text-[#5E3FA6]">Goal:</span> {record.studyGoal}
                      </p>
                    )}
                  </div>

                  {/* Interactive controls */}
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E3E7F7] pt-4">
                    <div className="inline-flex items-center rounded-lg border border-[#DCE1F7] bg-[#F3F5FF]">
                      <button
                        type="button"
                        disabled={completed === 0 || isSaving}
                        onClick={() => handleAdjustChapter(subject, -1)}
                        aria-label={`Decrease completed chapters for ${subject.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-l-lg text-[#183B73] transition-colors hover:bg-[#E9E9FF] disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="min-w-[44px] text-center text-xs font-semibold text-[#183B73] tabular-nums">
                        {isSaving ? <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin text-[#7955C7]" /> : `${completed}/${subject.totalChapters}`}
                      </span>
                      <button
                        type="button"
                        disabled={completed >= subject.totalChapters || isSaving}
                        onClick={() => handleAdjustChapter(subject, 1)}
                        aria-label={`Increase completed chapters for ${subject.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-r-lg text-[#3159C9] transition-colors hover:bg-[#E9E9FF] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenResources(subject.id)}
                        className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-[#1E293B] transition-colors hover:bg-[#F3F5FF] whitespace-nowrap"
                      >
                        Resources
                      </button>
                      <button
                        type="button"
                        onClick={() => openGoalEditor(subject)}
                        className="min-h-[36px] rounded-lg px-2.5 text-xs font-semibold text-[#5E3FA6] transition-colors hover:bg-[#E9E9FF] whitespace-nowrap"
                      >
                        {record?.studyGoal ? 'Edit Goal' : 'Add Goal'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Account details footer card */}
      <section className="mt-8 rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-base font-bold text-[#183B73]">Student Enrollment Summary</h2>
          <button
            type="button"
            onClick={openEditModal}
            className="text-sm font-semibold text-[#5E3FA6] hover:text-[#183B73] hover:underline underline-offset-2"
          >
            Update details
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500">Full Name</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">{profile.fullName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Email ID</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900 truncate">{profile.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              {profile.institutionType === 'intermediate' ? 'Intermediate College' : 'School Name'}
            </dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">{profile.institutionName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Program &amp; Board</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">{academicLabel}</dd>
          </div>
        </dl>
      </section>

      {/* Goal Editor Modal */}
      {activeGoalSubject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="goal-dialog-title" className="text-lg font-bold text-[#183B73]">
                  Study Goal · {activeGoalSubject.name}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Set a short personal target for this subject.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGoalSubject(null)}
                aria-label="Close goal editor"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveGoal} className="mt-5 space-y-4">
              <div>
                <label htmlFor="subject-goal-input" className="block text-sm font-medium text-slate-800">
                  Personal Target
                </label>
                <textarea
                  id="subject-goal-input"
                  rows={3}
                  maxLength={FIELD_LIMITS.studyGoal.max}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  placeholder="e.g., Complete Chapter 3 practice problems before Friday"
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-1 text-right text-xs text-slate-500 tabular-nums">
                  {goalDraft.length}/{FIELD_LIMITS.studyGoal.max}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveGoalSubject(null)}
                  className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSubjectId === activeGoalSubject.id}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {savingSubjectId === activeGoalSubject.id && (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>Save Goal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Academic Profile Modal */}
      {editOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 id="edit-profile-title" className="text-xl font-bold text-[#183B73]">
                  Edit Academic Profile
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Update your institution, class or year, board, or group. Your subject list updates automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close edit profile dialog"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {editErrorBanner && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{editErrorBanner}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} noValidate className="mt-6 space-y-6">
              <AcademicProfileFields
                idPrefix="edit"
                values={editValues}
                errors={editErrors}
                onChange={handleEditFieldChange}
                showNameField
                showSubjectPreview
              />

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {savingProfile && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{savingProfile ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
