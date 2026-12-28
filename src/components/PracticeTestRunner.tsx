import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
  X,
} from 'lucide-react';
import type { PracticeTestDefinition, TestAnswerValue } from '../types/student';
import { formatQuestionTypeLabel, formatTimerSeconds } from '../utils/testGrading';

interface PracticeTestRunnerProps {
  test: PracticeTestDefinition;
  timedMode: boolean;
  onSubmit: (answers: Record<string, TestAnswerValue>, timeTakenSeconds: number) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function PracticeTestRunner({
  test,
  timedMode,
  onSubmit,
  onExit,
}: PracticeTestRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, TestAnswerValue>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);

  const submittedRef = useRef(false);
  const answersRef = useRef<Record<string, TestAnswerValue>>(answers);
  const elapsedRef = useRef(0);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const totalDuration = test.durationSeconds ?? test.questions.length * 60;
  const remainingSeconds = Math.max(0, totalDuration - elapsedSeconds);
  const isLowTime = timedMode && remainingSeconds <= 60;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        elapsedRef.current = next;
        if (timedMode && next >= totalDuration && !submittedRef.current) {
          submittedRef.current = true;
          onSubmit(answersRef.current, totalDuration);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [timedMode, totalDuration, onSubmit]);

  const question = test.questions[currentIndex];
  const currentAnswer = answers[question.id];

  const answeredCount = useMemo(() => {
    return test.questions.reduce((acc, q) => {
      const val = answers[q.id];
      const hasVal =
        val !== undefined && val !== null && (typeof val !== 'string' || val.trim() !== '');
      return acc + (hasVal ? 1 : 0);
    }, 0);
  }, [answers, test.questions]);

  const unansweredCount = test.questions.length - answeredCount;
  const progressPercent = Math.round(((currentIndex + 1) / test.questions.length) * 100);

  const setAnswerForCurrent = (value: TestAnswerValue) => {
    setConfirmUnanswered(false);
    setAnswers((prev) => ({
      ...prev,
      [question.id]: value,
    }));
  };

  const handleFinalSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onSubmit(answers, elapsedRef.current);
  };

  const handleTrySubmit = () => {
    if (unansweredCount > 0 && !confirmUnanswered) {
      setConfirmUnanswered(true);
      return;
    }
    handleFinalSubmit();
  };

  const isAnsweredAt = (idx: number) => {
    const q = test.questions[idx];
    const val = answers[q.id];
    return val !== undefined && val !== null && (typeof val !== 'string' || val.trim() !== '');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Runner Top Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#5E3FA6] truncate">
            {test.classLevel} · {test.subjectName}
            {test.kind === 'revision' ? ' · Revision Test' : test.kind === 'subject_timed' ? ' · Timed Test' : ''}
          </p>
          <h1 className="mt-0.5 text-lg font-bold text-[#183B73] truncate">{test.title}</h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            aria-label={timedMode ? 'Time remaining' : 'Elapsed time'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold tabular-nums ${
              isLowTime
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {timedMode ? formatTimerSeconds(remainingSeconds) : formatTimerSeconds(elapsedSeconds)}
            </span>
            {!timedMode && <span className="text-xs font-normal text-slate-500">elapsed</span>}
          </div>

          <button
            type="button"
            onClick={onExit}
            aria-label="Exit practice test"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Progress & Question Number Strip */}
      <div className="mt-4 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="font-semibold text-[#183B73] tabular-nums">
            Question {currentIndex + 1} of {test.questions.length}
          </span>
          <span className="tabular-nums">
            {answeredCount} of {test.questions.length} answered
          </span>
        </div>

        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E9E9FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3159C9] to-[#7955C7] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div
          role="navigation"
          aria-label="Question navigator"
          className="mt-3 flex flex-wrap items-center gap-1.5"
        >
          {test.questions.map((q, idx) => {
            const answered = isAnsweredAt(idx);
            const active = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setConfirmUnanswered(false);
                }}
                aria-label={`Go to question ${idx + 1}${answered ? ' (answered)' : ''}`}
                aria-current={active ? 'step' : undefined}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition-colors tabular-nums ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : answered
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single Question Card */}
      <section
        aria-label={`Question ${currentIndex + 1}`}
        className="mt-5 rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#5E3FA6]">
            {formatQuestionTypeLabel(question.type)}
            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
            <span className="font-medium text-slate-500">{question.difficulty}</span>
          </span>
          <span className="text-slate-500">{question.chapterTitle}</span>
        </div>

        <h2 className="mt-4 text-xl font-bold leading-snug text-[#183B73] sm:text-2xl">
          {question.prompt}
        </h2>

        {/* MCQ Choices */}
        {question.type === 'mcq' && question.options && (
          <div role="radiogroup" aria-label="Answer choices" className="mt-6 space-y-3">
            {question.options.map((opt, idx) => {
              const selected = Number(currentAnswer) === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswerForCurrent(idx)}
                  className={`flex w-full items-center gap-3.5 rounded-xl border p-4 text-left text-sm transition-colors ${
                    selected
                      ? 'border-blue-700 bg-blue-50 text-blue-950 ring-1 ring-blue-700'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                      selected
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    {OPTION_LETTERS[idx] ?? idx + 1}
                  </span>
                  <span className="font-medium leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* True / False Choices */}
        {question.type === 'true_false' && (
          <div role="radiogroup" aria-label="True or False choices" className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { value: true, label: 'True', desc: 'This statement is correct' },
              { value: false, label: 'False', desc: 'This statement is incorrect' },
            ].map((choice) => {
              const selected = currentAnswer === choice.value;
              return (
                <button
                  key={choice.label}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setAnswerForCurrent(choice.value)}
                  className={`flex flex-col items-start rounded-xl border p-5 text-left transition-colors ${
                    selected
                      ? 'border-blue-700 bg-blue-50 text-blue-950 ring-1 ring-blue-700'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 text-base font-bold">
                    {selected && <CheckCircle2 className="h-4 w-4 text-blue-700" aria-hidden="true" />}
                    {choice.label}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">{choice.desc}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Fill in the Blank Input */}
        {question.type === 'fill_blank' && (
          <div className="mt-6">
            <label htmlFor="fill-blank-answer" className="block text-sm font-medium text-slate-700">
              Type your answer
            </label>
            <input
              id="fill-blank-answer"
              type="text"
              autoComplete="off"
              value={typeof currentAnswer === 'string' ? currentAnswer : ''}
              onChange={(e) => setAnswerForCurrent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (currentIndex < test.questions.length - 1) {
                    setCurrentIndex((prev) => prev + 1);
                  } else {
                    handleTrySubmit();
                  }
                }
              }}
              placeholder="Enter one word or short term..."
              className="mt-2 h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Answers are not case-sensitive. Extra spaces or punctuation are ignored.
            </p>
          </div>
        )}

        {/* Inline Unanswered Confirmation */}
        {confirmUnanswered && unansweredCount > 0 && (
          <div
            role="alert"
            className="mt-6 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                You have {unansweredCount} unanswered{' '}
                {unansweredCount === 1 ? 'question' : 'questions'}. Are you sure you want to submit now?
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmUnanswered(false)}
                className="min-h-[34px] rounded-lg border border-amber-300 bg-white px-3 font-semibold text-amber-900 hover:bg-amber-100"
              >
                Keep Answering
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="min-h-[34px] rounded-lg bg-blue-700 px-3 font-semibold text-white hover:bg-blue-800"
              >
                Submit Anyway
              </button>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => {
              setCurrentIndex((prev) => Math.max(0, prev - 1));
              setConfirmUnanswered(false);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2.5">
            {currentIndex < test.questions.length - 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIndex((prev) => Math.min(test.questions.length - 1, prev + 1));
                    setConfirmUnanswered(false);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  <span>Next Question</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleTrySubmit}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleTrySubmit}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#7955C7] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5E3FA6]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit Test</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
