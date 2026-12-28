import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  fetchSubjectProgressMap,
  fetchTestAttempts,
  saveTestAttempt,
} from '../services/studentService';
import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  PracticeTestDefinition,
  StudentProfile,
  TestAnswerValue,
  TestAttemptRecord,
  TestAttemptSummary,
} from '../types/student';
import { EDUCATION_BOARDS, INTERMEDIATE_GROUPS } from '../utils/academicCatalog';
import { getPracticeTestsForScope } from '../utils/practiceTestsCatalog';
import {
  buildRevisionTest,
  computeTestStats,
  formatTimerSeconds,
  gradeTestAttempt,
} from '../utils/testGrading';
import { PracticeTestResults } from './PracticeTestResults';
import { PracticeTestRunner } from './PracticeTestRunner';

type HubTab = 'tests' | 'revision' | 'progress';

const ALL_CLASSES: readonly ClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

const ATTEMPTS_STORAGE_KEY = 'brightclass_test_attempts_v1';
const COMPLETED_CHAPTERS_KEY = 'brightclass_completed_chapters_v1';

interface PracticeTestsViewProps {
  user: User | null;
  profile: StudentProfile | null;
  onGoToDashboard?: () => void;
  onGoToRegister?: () => void;
}

function deriveInitialClass(profile: StudentProfile | null): ClassLevel {
  if (!profile) return 'Class 10';
  if (profile.institutionType === 'school' && profile.schoolClass) {
    return profile.schoolClass;
  }
  return profile.intermediateYear === 'Second Year' ? 'Class 12' : 'Class 11';
}

function readLocalAttempts(): TestAttemptRecord[] {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TestAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalAttempts(items: TestAttemptRecord[]): void {
  try {
    window.localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readLocalCompletedChapters(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_CHAPTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function writeLocalCompletedChapters(ids: string[]): void {
  try {
    window.localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(ids.slice(0, 200)));
  } catch {
    // Ignore storage errors cleanly
  }
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Today';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function kindLabel(kind: TestAttemptRecord['kind']): string {
  if (kind === 'subject_timed') return 'Timed Test';
  if (kind === 'revision') return 'Revision';
  return 'Chapter Test';
}

export function PracticeTestsView({
  user,
  profile,
  onGoToDashboard,
  onGoToRegister,
}: PracticeTestsViewProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('tests');
  const [classLevel, setClassLevel] = useState<ClassLevel>(() => deriveInitialClass(profile));
  const [board, setBoard] = useState<EducationBoard>(() => profile?.board || 'CBSE');
  const [group, setGroup] = useState<IntermediateGroup>(() => profile?.intermediateGroup || 'MPC');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [optionalTimerOn, setOptionalTimerOn] = useState(false);

  const [attempts, setAttempts] = useState<TestAttemptRecord[]>(() =>
    user ? [] : readLocalAttempts()
  );
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>(() =>
    readLocalCompletedChapters()
  );
  const [loadingCloud, setLoadingCloud] = useState(false);

  const [activeTest, setActiveTest] = useState<PracticeTestDefinition | null>(null);
  const [activeTimedMode, setActiveTimedMode] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<{
    test: PracticeTestDefinition;
    summary: TestAttemptSummary;
    timeTakenSeconds: number;
    savedToCloud: boolean;
  } | null>(null);

  const isIntermediate = classLevel === 'Class 11' || classLevel === 'Class 12';

  const { subjects, chapterTests, timedSubjectTests } = useMemo(
    () =>
      getPracticeTestsForScope({
        classLevel,
        board,
        intermediateGroup: isIntermediate ? group : undefined,
      }),
    [classLevel, board, isIntermediate, group]
  );

  // Reset subject filter when subject list changes
  useEffect(() => {
    if (selectedSubjectId !== 'all' && !subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId('all');
    }
  }, [subjects, selectedSubjectId]);

  // Load saved attempts (Firestore when signed in, localStorage for guests)
  useEffect(() => {
    let active = true;
    if (!user) {
      setAttempts(readLocalAttempts());
      setLoadingCloud(false);
      return;
    }

    const loadCloudData = async () => {
      setLoadingCloud(true);
      try {
        const [cloudAttempts, progressMap] = await Promise.all([
          fetchTestAttempts(user.uid),
          fetchSubjectProgressMap(user.uid),
        ]);
        if (!active) return;
        setAttempts(cloudAttempts);

        // Also seed completed chapters from dashboard subjectProgress counts
        const derivedIds = new Set<string>(readLocalCompletedChapters());
        const scopedTests = getPracticeTestsForScope({
          classLevel: deriveInitialClass(profile),
          board: profile?.board || 'CBSE',
          intermediateGroup: profile?.intermediateGroup,
        });
        for (const subject of scopedTests.subjects) {
          const rec = progressMap[subject.id];
          if (rec && rec.completedChapters > 0) {
            const matches = scopedTests.chapterTests.filter((t) => t.subjectId === subject.id);
            for (const t of matches.slice(0, rec.completedChapters)) {
              derivedIds.add(t.id);
            }
          }
        }
        const nextList = Array.from(derivedIds);
        setCompletedChapterIds(nextList);
        writeLocalCompletedChapters(nextList);
      } catch {
        if (active) setAttempts(readLocalAttempts());
      } finally {
        if (active) setLoadingCloud(false);
      }
    };

    void loadCloudData();
    return () => {
      active = false;
    };
  }, [user, profile]);

  const filteredChapterTests = useMemo(() => {
    if (selectedSubjectId === 'all') return chapterTests;
    return chapterTests.filter((t) => t.subjectId === selectedSubjectId);
  }, [chapterTests, selectedSubjectId]);

  const filteredTimedTests = useMemo(() => {
    if (selectedSubjectId === 'all') return timedSubjectTests;
    return timedSubjectTests.filter((t) => t.subjectId === selectedSubjectId);
  }, [timedSubjectTests, selectedSubjectId]);

  const bestScoreByTestId = useMemo(() => {
    const map: Record<string, { best: number; attempts: number }> = {};
    for (const att of attempts) {
      const prev = map[att.testId] || { best: 0, attempts: 0 };
      map[att.testId] = {
        best: Math.max(prev.best, att.percentage),
        attempts: prev.attempts + 1,
      };
    }
    return map;
  }, [attempts]);

  const completedChapterTests = useMemo(
    () =>
      chapterTests.filter(
        (t) =>
          completedChapterIds.includes(t.id) ||
          (bestScoreByTestId[t.id]?.best ?? 0) >= 60
      ),
    [chapterTests, completedChapterIds, bestScoreByTestId]
  );

  const mixedRevisionTest = useMemo(
    () =>
      buildRevisionTest({
        id: `revision-${classLevel}-${board}${isIntermediate ? `-${group}` : ''}`
          .toLowerCase()
          .replace(/\s+/g, '-'),
        title: `${classLevel} Completed Chapters Revision`,
        classLevel,
        board,
        intermediateGroup: isIntermediate ? group : undefined,
        chapterTests: completedChapterTests,
        maxQuestions: 8,
      }),
    [classLevel, board, isIntermediate, group, completedChapterTests]
  );

  const stats = useMemo(() => computeTestStats(attempts), [attempts]);

  const handleToggleChapterCompleted = (testId: string) => {
    setCompletedChapterIds((prev) => {
      const next = prev.includes(testId)
        ? prev.filter((id) => id !== testId)
        : [...prev, testId];
      writeLocalCompletedChapters(next);
      return next;
    });
  };

  const handleStartTest = (test: PracticeTestDefinition, forceTimed?: boolean) => {
    setLastResult(null);
    setActiveTest(test);
    setActiveTimedMode(
      forceTimed !== undefined ? forceTimed : test.isTimerRequired || optionalTimerOn
    );
    setRunKey((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitTest = async (
    answers: Record<string, TestAnswerValue>,
    timeTakenSeconds: number
  ) => {
    if (!activeTest) return;
    const summary = gradeTestAttempt(activeTest.questions, answers);

    const newRecord: TestAttemptRecord = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ownerId: user?.uid,
      testId: activeTest.id,
      testTitle: activeTest.title,
      kind: activeTest.kind,
      classLevel: activeTest.classLevel,
      board: activeTest.board,
      subjectId: activeTest.subjectId,
      subjectName: activeTest.subjectName,
      chapterTitle: activeTest.chapterTitle,
      score: summary.correctCount,
      totalQuestions: summary.totalQuestions,
      percentage: summary.percentage,
      timeTakenSeconds,
      timedMode: activeTimedMode,
      completedAt: new Date().toISOString(),
    };

    // Mark chapter completed automatically when student passes a chapter test
    if (activeTest.kind === 'chapter' && summary.passed) {
      setCompletedChapterIds((prev) => {
        if (prev.includes(activeTest.id)) return prev;
        const next = [...prev, activeTest.id];
        writeLocalCompletedChapters(next);
        return next;
      });
    }

    let savedToCloud = false;
    if (user) {
      try {
        const saved = await saveTestAttempt({
          uid: user.uid,
          attempt: {
            id: newRecord.id,
            testId: newRecord.testId,
            testTitle: newRecord.testTitle,
            kind: newRecord.kind,
            classLevel: newRecord.classLevel,
            board: newRecord.board,
            subjectId: newRecord.subjectId,
            subjectName: newRecord.subjectName,
            chapterTitle: newRecord.chapterTitle,
            score: newRecord.score,
            totalQuestions: newRecord.totalQuestions,
            percentage: newRecord.percentage,
            timeTakenSeconds: newRecord.timeTakenSeconds,
            timedMode: newRecord.timedMode,
          },
        });
        setAttempts((prev) => [saved, ...prev]);
        savedToCloud = true;
      } catch {
        const nextLocal = [newRecord, ...readLocalAttempts()];
        writeLocalAttempts(nextLocal);
        setAttempts((prev) => [newRecord, ...prev]);
      }
    } else {
      const nextLocal = [newRecord, ...readLocalAttempts()];
      writeLocalAttempts(nextLocal);
      setAttempts(nextLocal);
    }

    setLastResult({
      test: activeTest,
      summary,
      timeTakenSeconds,
      savedToCloud,
    });
    setActiveTest(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryFromHistory = (record: TestAttemptRecord) => {
    const match =
      chapterTests.find((t) => t.id === record.testId) ||
      timedSubjectTests.find((t) => t.id === record.testId) ||
      (mixedRevisionTest?.id === record.testId ? mixedRevisionTest : null);
    if (match) {
      handleStartTest(match, record.timedMode);
    } else {
      setActiveTab('tests');
    }
  };

  // Active Test Runner Mode
  if (activeTest) {
    return (
      <PracticeTestRunner
        key={runKey}
        test={activeTest}
        timedMode={activeTimedMode}
        onSubmit={handleSubmitTest}
        onExit={() => setActiveTest(null)}
      />
    );
  }

  // Immediate Results & Explanations Mode
  if (lastResult) {
    return (
      <PracticeTestResults
        test={lastResult.test}
        summary={lastResult.summary}
        timeTakenSeconds={lastResult.timeTakenSeconds}
        savedToCloud={lastResult.savedToCloud}
        onRetry={() => handleStartTest(lastResult.test, activeTimedMode)}
        onBackToTests={() => {
          setLastResult(null);
          setActiveTab('tests');
        }}
        onViewProgress={() => {
          setLastResult(null);
          setActiveTab('progress');
        }}
      />
    );
  }

  const scopeLabel = [
    classLevel === 'Class 11'
      ? 'Class 11 (Inter 1st Year)'
      : classLevel === 'Class 12'
        ? 'Class 12 (Inter 2nd Year)'
        : classLevel,
    board,
    isIntermediate ? group : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-9">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">{scopeLabel}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#183B73]">
            Practice Tests &amp; Revision
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Take chapter-wise MCQs, True/False, and Fill-in-the-Blank quizzes one question at a
            time with optional timers, instant scoring, and simple explanations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {profile && onGoToDashboard ? (
            <button
              type="button"
              onClick={onGoToDashboard}
              className="inline-flex min-h-[40px] items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
            >
              Dashboard
            </button>
          ) : (
            onGoToRegister && (
              <button
                type="button"
                onClick={onGoToRegister}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                Save Scores to Account
              </button>
            )
          )}
        </div>
      </div>

      {/* Progress Summary Strip */}
      <section
        aria-label="Practice test progress summary"
        className="mt-6 grid grid-cols-2 divide-y divide-[#E3E7F7] overflow-hidden rounded-2xl border border-[#DCE1F7] bg-white shadow-card sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
      >
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Completed Tests</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">
            {stats.completedTests}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {stats.totalQuestionsAnswered} questions answered
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Average Score</p>
          <p className="mt-1 text-2xl font-bold text-[#3159C9] tabular-nums">
            {stats.averageScore}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {stats.passedCount} passed (60%+)
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Best Score</p>
          <p className="mt-1 text-2xl font-bold text-[#5E3FA6] tabular-nums">
            {stats.bestScore}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Highest attempt</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Revision Ready</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">
            {completedChapterTests.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Completed {completedChapterTests.length === 1 ? 'chapter' : 'chapters'}
          </p>
        </div>
      </section>

      {/* Class, Board, Group, Subject Selector */}
      <section
        aria-label="Filter practice tests by class, board, and subject"
        className="mt-5 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card sm:p-5"
      >
        <div>
          <p className="text-xs font-semibold text-slate-600">Select Class (6–12)</p>
          <div
            role="tablist"
            aria-label="Classes 6 to 12"
            className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7"
          >
            {ALL_CLASSES.map((lvl) => (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={classLevel === lvl}
                onClick={() => setClassLevel(lvl)}
                className={`min-h-[38px] rounded-lg border px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  classLevel === lvl
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 ${
            isIntermediate ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          <div>
            <label htmlFor="tests-board-select" className="block text-xs font-semibold text-slate-600">
              Education Board
            </label>
            <select
              id="tests-board-select"
              value={board}
              onChange={(e) => setBoard(e.target.value as EducationBoard)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {EDUCATION_BOARDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {isIntermediate && (
            <div>
              <label htmlFor="tests-group-select" className="block text-xs font-semibold text-slate-600">
                Intermediate Group
              </label>
              <select
                id="tests-group-select"
                value={group}
                onChange={(e) => setGroup(e.target.value as IntermediateGroup)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                {INTERMEDIATE_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.id === 'MPC' ? 'MPC (Math, Phy, Chem)' : 'BiPC (Bio, Phy, Chem)'}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="tests-subject-select" className="block text-xs font-semibold text-slate-600">
              Subject Filter
            </label>
            <select
              id="tests-subject-select"
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Subjects ({subjects.length})</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main View Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div role="tablist" aria-label="Practice test sections" className="flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tests'}
            onClick={() => setActiveTab('tests')}
            className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tests'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>Practice Tests</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'revision'}
            onClick={() => setActiveTab('revision')}
            className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'revision'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Revision Tests</span>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              ({completedChapterTests.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'progress'}
            onClick={() => setActiveTab('progress')}
            className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'progress'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Progress &amp; Scores</span>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              ({stats.completedTests})
            </span>
          </button>
        </div>

        {activeTab === 'tests' && (
          <label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 sm:mb-0">
            <input
              type="checkbox"
              checked={optionalTimerOn}
              onChange={(e) => setOptionalTimerOn(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Enable 5-min timer for chapter tests</span>
          </label>
        )}
      </div>

      {/* TAB 1: PRACTICE TESTS (Timed Subject Tests + Chapter Tests) */}
      {activeTab === 'tests' && (
        <div className="mt-6 space-y-10">
          {/* Timed Subject-Wise Tests */}
          <section aria-label="Timed subject practice tests">
            <div>
              <h2 className="text-xl font-bold text-[#183B73]">Timed Subject Practice Tests</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Mixed MCQ, True/False, and Fill-in-the-Blank questions across chapters with an automatic countdown timer.
              </p>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTimedTests.map((t) => {
                const hist = bestScoreByTestId[t.id];
                return (
                  <article
                    key={t.id}
                    className="flex flex-col justify-between rounded-xl border border-[#C5C2F7] bg-gradient-to-br from-[#E9E9FF]/75 to-white p-5 shadow-card transition-colors hover:border-[#7955C7]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#5E3FA6]">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {Math.round((t.durationSeconds || 600) / 60)} min timed
                        </span>
                        <span className="font-medium text-slate-600 tabular-nums">
                          {t.questions.length} Qs
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold text-[#183B73]">{t.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#1E293B]/80">{t.subtitle}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#C5C2F7]/60 pt-3.5">
                      <span className="text-xs font-medium text-slate-600 tabular-nums">
                        {hist ? `Best: ${hist.best}%` : 'Not attempted'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartTest(t, true)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#3159C9] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#183B73] whitespace-nowrap"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{hist ? 'Retry Test' : 'Start Timed Test'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Chapter-Wise Practice Tests */}
          <section aria-label="Chapter-wise practice tests">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-[#183B73]">Chapter-Wise Practice Tests</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Every chapter quiz includes Multiple Choice, True/False, and Fill-in-the-Blank questions.
                </p>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredChapterTests.length} {filteredChapterTests.length === 1 ? 'test' : 'tests'}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredChapterTests.map((t) => {
                const hist = bestScoreByTestId[t.id];
                const isCompleted =
                  completedChapterIds.includes(t.id) || (hist?.best ?? 0) >= 60;

                return (
                  <article
                    key={t.id}
                    className="flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-5 shadow-card transition-colors hover:border-[#7955C7]/55"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#5E3FA6]">{t.subjectName}</span>
                        <span className="tabular-nums">{t.questions.length} Qs · Mixed</span>
                      </div>

                      <h3 className="mt-2.5 text-base font-bold leading-snug text-[#183B73]">
                        {t.chapterTitle}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        3 MCQ · 2 True/False · 1 Fill-in-Blank
                        {optionalTimerOn && ' · 5 min'}
                      </p>

                      {hist && (
                        <p
                          className={`mt-3 text-xs font-semibold tabular-nums ${
                            hist.best >= 60 ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          Best Score: {hist.best}% ({hist.attempts}{' '}
                          {hist.attempts === 1 ? 'attempt' : 'attempts'})
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E3E7F7] pt-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleChapterCompleted(t.id)}
                        aria-pressed={isCompleted}
                        className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                          isCompleted
                            ? 'bg-[#E9E9FF] text-[#4A3087] hover:bg-[#DDDDFD]'
                            : 'text-slate-600 hover:bg-[#F3F5FF] hover:text-[#183B73]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isCompleted ? 'Completed' : 'Mark Done'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartTest(t)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#183B73] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#3159C9] whitespace-nowrap"
                      >
                        {hist ? (
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        )}
                        <span>{hist ? 'Retry' : 'Start Test'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: REVISION TESTS FOR COMPLETED CHAPTERS */}
      {activeTab === 'revision' && (
        <div className="mt-6 space-y-8">
          <section className="rounded-2xl border border-[#C5C2F7] bg-gradient-to-r from-[#E9E9FF] via-[#F3F5FF] to-white p-6 shadow-card sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E3FA6]">
                  <Sparkles className="h-4 w-4 text-[#7955C7]" aria-hidden="true" />
                  <span>Smart Chapter Revision</span>
                </p>
                <h2 className="mt-1.5 text-2xl font-bold text-[#183B73]">
                  {completedChapterTests.length > 0
                    ? `Revise ${completedChapterTests.length} Completed ${
                        completedChapterTests.length === 1 ? 'Chapter' : 'Chapters'
                      }`
                    : 'Build Your Revision Test'}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {completedChapterTests.length > 0
                    ? 'Take a mixed timed sprint pulling questions across the chapters you have already completed or passed.'
                    : 'Pass any chapter test (60%+) or mark chapters completed below to unlock a custom mixed revision test.'}
                </p>
              </div>

              {mixedRevisionTest && (
                <button
                  type="button"
                  onClick={() => handleStartTest(mixedRevisionTest, true)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Start Revision Mix ({mixedRevisionTest.questions.length} Qs)</span>
                </button>
              )}
            </div>
          </section>

          <section aria-label="Choose completed chapters for revision">
            <h3 className="text-lg font-bold text-[#183B73]">
              Completed Chapters ({completedChapterTests.length} of {chapterTests.length})
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Toggle any chapter to include or exclude it from your mixed revision test.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {chapterTests.map((t) => {
                const isIncluded = completedChapterTests.some((c) => c.id === t.id);
                const hist = bestScoreByTestId[t.id];
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 transition-colors ${
                      isIncluded
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleChapterCompleted(t.id)}
                      aria-pressed={isIncluded}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isIncluded ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-900">
                          {t.chapterTitle}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {t.subjectName}
                          {hist ? ` · Best ${hist.best}%` : ''}
                        </span>
                      </span>
                    </button>

                    {isIncluded && (
                      <button
                        type="button"
                        onClick={() => handleStartTest(t, true)}
                        className="min-h-[34px] rounded-lg border border-blue-200 bg-white px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap shrink-0"
                      >
                        Revise
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: PROGRESS DASHBOARD (Completed Tests & Scores) */}
      {activeTab === 'progress' && (
        <div className="mt-6 space-y-8">
          {loadingCloud ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading your saved test history...
            </div>
          ) : attempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <Trophy className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold text-[#183B73]">No completed tests yet</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Complete a chapter test, timed subject challenge, or revision mix to track your
                scores and subject mastery here.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('tests')}
                className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>Take Your First Test</span>
              </button>
            </div>
          ) : (
            <>
              {/* Subject Mastery Bars */}
              <section aria-label="Score breakdown by subject" className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-[#183B73]">Subject Mastery</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Average and best percentages across your completed attempts.
                </p>

                <div className="mt-5 space-y-4">
                  {stats.bySubject.map((sub) => (
                    <div key={sub.subjectName}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800">
                          {sub.subjectName}{' '}
                          <span className="font-normal text-slate-500 tabular-nums">
                            ({sub.attempts} {sub.attempts === 1 ? 'test' : 'tests'})
                          </span>
                        </span>
                        <span className="font-semibold text-slate-700 tabular-nums">
                          Avg: {sub.averageScore}% · Best: {sub.bestScore}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E9E9FF]">
                        <div
                          className={`h-full rounded-full transition-all duration-200 ${
                            sub.averageScore >= 85
                              ? 'bg-[#7955C7]'
                              : sub.averageScore >= 60
                                ? 'bg-[#3159C9]'
                                : 'bg-amber-500'
                          }`}
                          style={{ width: `${sub.averageScore}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Attempt History Table */}
              <section aria-label="Completed test attempts" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 px-6 py-4">
                  <h2 className="text-lg font-bold text-[#183B73]">Recent Test History</h2>
                  <p className="text-xs text-slate-500">
                    {user
                      ? 'Synced securely to your student account.'
                      : 'Saved locally in your browser. Sign in to sync across devices.'}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-6 py-3">Test</th>
                        <th className="px-4 py-3">Type</th>
                        <th className="px-4 py-3">Score</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attempts.map((att) => (
                        <tr key={att.id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5">
                            <p className="font-semibold text-slate-900">{att.testTitle}</p>
                            <p className="text-xs text-slate-500">
                              {att.classLevel} · {att.subjectName}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-slate-600 whitespace-nowrap">
                            {kindLabel(att.kind)}
                          </td>
                          <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                            <span
                              className={`font-bold ${
                                att.percentage >= 85
                                  ? 'text-emerald-700'
                                  : att.percentage >= 60
                                    ? 'text-blue-700'
                                    : 'text-amber-700'
                              }`}
                            >
                              {att.percentage}%
                            </span>
                            <span className="ml-1.5 text-xs text-slate-500">
                              ({att.score}/{att.totalQuestions})
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums whitespace-nowrap">
                            {formatTimerSeconds(att.timeTakenSeconds)}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                            {formatShortDate(att.completedAt)}
                          </td>
                          <td className="px-6 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleRetryFromHistory(att)}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-blue-700 hover:border-blue-300 hover:bg-blue-50"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
