import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type { SolvedProblem } from '../types/student';

interface SolvedProblemDetailProps {
  problem: SolvedProblem;
  isBookmarked: boolean;
  onToggleBookmark: (problem: SolvedProblem) => void;
  onBack: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

const DIFFICULTY_STYLES: Record<SolvedProblem['difficulty'], string> = {
  Easy: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Medium: 'border-[#C5C2F7] bg-[#E9E9FF] text-[#4A3087]',
  Difficult: 'border-amber-200 bg-amber-50 text-amber-800',
};

const KIND_LABELS: Record<SolvedProblem['kind'], string> = {
  math: 'Math Problem',
  science_numerical: 'Science Numerical',
  concept: 'Concept Walkthrough',
};

export function SolvedProblemDetail({
  problem,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onPrevious,
  onNext,
}: SolvedProblemDetailProps) {
  const [revealedSteps, setRevealedSteps] = useState<number>(problem.steps.length);
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});

  const allStepsVisible = revealedSteps >= problem.steps.length;

  const toggleHint = (id: string) => {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAnswer = (id: string) => {
    setOpenAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Problems</span>
        </button>

        <button
          type="button"
          aria-pressed={isBookmarked}
          onClick={() => onToggleBookmark(problem)}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors ${
            isBookmarked
              ? 'border-[#7955C7] bg-[#7955C7] text-white hover:bg-[#5E3FA6]'
              : 'border-[#DCE1F7] bg-white text-[#183B73] hover:border-[#7955C7] hover:bg-[#E9E9FF]'
          }`}
        >
          <Bookmark className="h-4 w-4" aria-hidden="true" fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Problem'}</span>
        </button>
      </div>

      {/* Problem Statement Card */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-blue-700">
            {problem.classLevel} · {problem.subjectName} · {problem.chapterTitle}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="text-slate-600">{problem.topic}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${DIFFICULTY_STYLES[problem.difficulty]}`}
          >
            {problem.difficulty}
          </span>
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {KIND_LABELS[problem.kind]}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#183B73] sm:text-3xl">
          {problem.title}
        </h1>

        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Question</p>
          <p className="mt-1.5 text-base font-medium leading-relaxed text-slate-900 sm:text-lg">
            {problem.question}
          </p>
        </div>

        {problem.givenData && problem.givenData.length > 0 && (
          <div className="mt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Given Data
            </h2>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {problem.givenData.map((line) => (
                <li
                  key={line}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                >
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Formulas & Important Concepts */}
      <section className="mt-5 rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#7955C7]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#183B73]">Formulas &amp; Key Concepts Used</h2>
        </div>

        <div className="mt-4 space-y-3">
          {problem.formulas.map((formula) => (
            <div
              key={formula.expression}
              className="rounded-xl border border-[#C5C2F7] bg-[#E9E9FF]/60 p-4"
            >
              <p className="font-mono text-sm font-bold text-[#183B73] sm:text-base">
                {formula.expression}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#1E293B]/80 sm:text-sm">
                {formula.meaning}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-Step Solution */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#183B73]">Step-by-Step Solution</h2>
            <p className="text-xs text-slate-500">
              Read each step slowly to understand why it works, or reveal one step at a time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {allStepsVisible ? (
              <button
                type="button"
                onClick={() => setRevealedSteps(1)}
                className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-blue-300"
              >
                Practice Step-by-Step
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setRevealedSteps((prev) => Math.min(problem.steps.length, prev + 1))}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Next Step</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRevealedSteps(problem.steps.length)}
                  className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-blue-300"
                >
                  Reveal All
                </button>
              </>
            )}
          </div>
        </div>

        <ol className="mt-5 space-y-4">
          {problem.steps.slice(0, revealedSteps).map((step) => (
            <li
              key={step.stepNumber}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-xs font-bold text-white tabular-nums">
                  {step.stepNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[#183B73] sm:text-base">{step.title}</h3>
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-medium text-slate-900 break-words">
                    {step.work}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    <span className="font-semibold text-slate-800">Why this step: </span>
                    {step.explanation}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        {!allStepsVisible && (
          <p className="mt-4 rounded-xl border border-dashed border-blue-200 bg-blue-50/40 px-4 py-3 text-center text-xs font-medium text-blue-800">
            Showing {revealedSteps} of {problem.steps.length} steps. Try working out the next step on paper before revealing it.
          </p>
        )}

        {/* Final Answer & Quick Tip */}
        {allStepsVisible && (
          <div className="mt-6 space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                  Final Answer
                </p>
                <p className="mt-0.5 text-lg font-bold text-emerald-950">{problem.finalAnswer}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#C5C2F7] bg-[#E9E9FF]/60 p-4 text-xs leading-relaxed text-[#1E293B] sm:text-sm">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#5E3FA6]" aria-hidden="true" />
              <p>
                <span className="font-semibold text-[#183B73]">Helpful Tip: </span>
                {problem.keyConceptTip}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Additional Practice Questions */}
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#183B73]">Additional Practice Questions</h2>
        <p className="mt-1 text-xs text-slate-500">
          Try solving these similar questions yourself. Open the hint or answer only when you are ready.
        </p>

        <div className="mt-4 space-y-4">
          {problem.additionalPractice.map((pq, idx) => {
            const hintOpen = Boolean(openHints[pq.id]);
            const answerOpen = Boolean(openAnswers[pq.id]);
            return (
              <article
                key={pq.id}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5"
              >
                <p className="text-xs font-semibold text-blue-700 tabular-nums">
                  Practice {idx + 1}
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900 sm:text-base">
                  {pq.prompt}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={hintOpen}
                    onClick={() => toggleHint(pq.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-blue-300"
                  >
                    {hintOpen ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>
                  <button
                    type="button"
                    aria-expanded={answerOpen}
                    onClick={() => toggleAnswer(pq.id)}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                  >
                    {answerOpen ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{answerOpen ? 'Hide Answer' : 'Show Answer'}</span>
                  </button>
                </div>

                {hintOpen && (
                  <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                    <span className="font-semibold">Hint: </span>
                    {pq.hint}
                  </p>
                )}

                {answerOpen && (
                  <p className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950">
                    <span className="font-semibold">Answer: </span>
                    {pq.answer}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Previous / Next Navigation */}
      {(onPrevious || onNext) && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {onPrevious ? (
            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous Problem</span>
            </button>
          ) : (
            <span />
          )}
          {onNext && (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <span>Next Problem</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
