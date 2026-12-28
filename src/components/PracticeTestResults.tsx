import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lightbulb,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { PracticeTestDefinition, TestAttemptSummary } from '../types/student';
import {
  formatQuestionTypeLabel,
  formatTimerSeconds,
  getPerformanceBand,
} from '../utils/testGrading';

interface PracticeTestResultsProps {
  test: PracticeTestDefinition;
  summary: TestAttemptSummary;
  timeTakenSeconds: number;
  savedToCloud: boolean;
  onRetry: () => void;
  onBackToTests: () => void;
  onViewProgress: () => void;
}

export function PracticeTestResults({
  test,
  summary,
  timeTakenSeconds,
  savedToCloud,
  onRetry,
  onBackToTests,
  onViewProgress,
}: PracticeTestResultsProps) {
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');
  const band = getPerformanceBand(summary.percentage);

  const visibleResults = useMemo(() => {
    if (reviewFilter === 'all') return summary.results;
    return summary.results.filter((r) => !r.isCorrect);
  }, [summary.results, reviewFilter]);

  const bannerStyles =
    band.tone === 'emerald'
      ? 'border-emerald-200 bg-emerald-50/70'
      : band.tone === 'blue'
        ? 'border-blue-200 bg-blue-50/70'
        : 'border-amber-200 bg-amber-50/70';

  const scoreColor =
    band.tone === 'emerald'
      ? 'text-emerald-700'
      : band.tone === 'blue'
        ? 'text-blue-700'
        : 'text-amber-700';

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Score Summary Card */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${bannerStyles}`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Trophy className={`h-4 w-4 ${scoreColor}`} aria-hidden="true" />
              <span>{band.label}</span>
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#183B73] sm:text-3xl">
              {test.title}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-700">{band.message}</p>
            <p className="mt-2 text-xs text-slate-500">
              {savedToCloud
                ? 'Score saved to your student progress dashboard.'
                : 'Score saved on this device. Sign in to sync progress across devices.'}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/80 bg-white px-6 py-4 text-center shadow-sm">
            <p className="text-xs font-medium text-slate-500">Final Score</p>
            <p className={`mt-0.5 text-4xl font-bold tabular-nums ${scoreColor}`}>
              {summary.percentage}%
            </p>
            <p className="mt-0.5 text-xs font-semibold text-slate-700 tabular-nums">
              {summary.correctCount} / {summary.totalQuestions} correct
            </p>
          </div>
        </div>

        {/* 4-Column Result Metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-white/80 bg-white/95 p-3.5">
            <p className="text-xs text-slate-500">Correct</p>
            <p className="mt-0.5 text-xl font-bold text-emerald-700 tabular-nums">
              {summary.correctCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/95 p-3.5">
            <p className="text-xs text-slate-500">Incorrect</p>
            <p className="mt-0.5 text-xl font-bold text-red-600 tabular-nums">
              {summary.incorrectCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/95 p-3.5">
            <p className="text-xs text-slate-500">Unanswered</p>
            <p className="mt-0.5 text-xl font-bold text-slate-700 tabular-nums">
              {summary.unansweredCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/80 bg-white/95 p-3.5">
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Time Taken
            </p>
            <p className="mt-0.5 text-xl font-bold text-slate-900 tabular-nums">
              {formatTimerSeconds(timeTakenSeconds)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Test</span>
          </button>
          <button
            type="button"
            onClick={onViewProgress}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            View Progress Dashboard
          </button>
          <button
            type="button"
            onClick={onBackToTests}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-white/60"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Tests</span>
          </button>
        </div>
      </section>

      {/* Answer Key & Simple Explanations */}
      <section aria-label="Answer review and explanations" className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#183B73]">Answers &amp; Explanations</h2>
            <p className="text-xs text-slate-500">
              Review every question with the correct answer and a simple explanation.
            </p>
          </div>

          <div role="tablist" aria-label="Filter answer review" className="flex items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={reviewFilter === 'all'}
              onClick={() => setReviewFilter('all')}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                reviewFilter === 'all'
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              All ({summary.totalQuestions})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reviewFilter === 'missed'}
              onClick={() => setReviewFilter('missed')}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                reviewFilter === 'missed'
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              Needs Review ({summary.incorrectCount + summary.unansweredCount})
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {visibleResults.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 text-center text-sm font-medium text-emerald-800">
              Perfect score! You answered every question correctly.
            </div>
          ) : (
            visibleResults.map((item) => {
              const originalIndex = summary.results.findIndex(
                (r) => r.question.id === item.question.id
              );
              const StatusIcon = item.isCorrect
                ? CheckCircle2
                : item.isUnanswered
                  ? MinusCircle
                  : XCircle;
              const statusColor = item.isCorrect
                ? 'text-emerald-700'
                : item.isUnanswered
                  ? 'text-slate-500'
                  : 'text-red-600';

              return (
                <article
                  key={item.question.id}
                  className="rounded-xl border border-[#DCE1F7] bg-white p-5 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-600 tabular-nums">
                      Q{originalIndex + 1} · {formatQuestionTypeLabel(item.question.type)}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-semibold ${statusColor}`}>
                      <StatusIcon className="h-4 w-4" aria-hidden="true" />
                      {item.isCorrect ? 'Correct' : item.isUnanswered ? 'Unanswered' : 'Incorrect'}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold leading-snug text-[#183B73]">
                    {item.question.prompt}
                  </h3>

                  <div className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div
                      className={`rounded-lg border px-3 py-2.5 ${
                        item.isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="font-semibold">Your answer: </span>
                      <span>{item.studentAnswerLabel}</span>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-emerald-950">
                      <span className="font-semibold">Correct answer: </span>
                      <span>{item.question.displayAnswer}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#C5C2F7] bg-[#E9E9FF]/55 px-3.5 py-2.5 text-xs leading-relaxed text-[#1E293B]">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#5E3FA6]" aria-hidden="true" />
                    <p>
                      <span className="font-semibold text-[#183B73]">Simple Explanation: </span>
                      {item.question.explanation}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
