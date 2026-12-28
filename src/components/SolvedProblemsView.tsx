import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calculator,
  FlaskConical,
  Search,
  X,
} from 'lucide-react';
import {
  addProblemBookmark,
  fetchProblemBookmarkIds,
  removeProblemBookmark,
} from '../services/studentService';
import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  ProblemDifficulty,
  SolvedProblem,
  StudentProfile,
} from '../types/student';
import { EDUCATION_BOARDS, INTERMEDIATE_GROUPS } from '../utils/academicCatalog';
import {
  PROBLEM_CLASS_LEVELS,
  PROBLEM_DIFFICULTIES,
  computeSolvedStats,
  filterSolvedProblems,
  getSolvedProblemsForScope,
  getSubjectsForProblemScope,
  groupProblemsByTopic,
} from '../utils/solvedProblemsCatalog';
import { SolvedProblemDetail } from './SolvedProblemDetail';

interface SolvedProblemsViewProps {
  user: User | null;
  profile: StudentProfile | null;
  onGoToDashboard: () => void;
  onGoToRegister: () => void;
}

const LOCAL_BOOKMARKS_KEY = 'brightclass_problem_bookmarks_v1';

function readLocalBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalBookmarks(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

function deriveInitialClass(profile: StudentProfile | null): ClassLevel {
  if (!profile) return 'Class 10';
  if (profile.institutionType === 'intermediate') {
    return profile.intermediateYear === 'Second Year' ? 'Class 12' : 'Class 11';
  }
  return profile.schoolClass || 'Class 10';
}

const DIFFICULTY_STYLES: Record<ProblemDifficulty, string> = {
  Easy: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  Medium: 'border-[#C5C2F7] bg-[#E9E9FF] text-[#4A3087]',
  Difficult: 'border-amber-200 bg-amber-50 text-amber-800',
};

export function SolvedProblemsView({
  user,
  profile,
  onGoToDashboard,
  onGoToRegister,
}: SolvedProblemsViewProps) {
  const [classLevel, setClassLevel] = useState<ClassLevel>(() => deriveInitialClass(profile));
  const [board, setBoard] = useState<EducationBoard>(() => profile?.board || 'CBSE');
  const [group, setGroup] = useState<IntermediateGroup>(() => profile?.intermediateGroup || 'MPC');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<ProblemDifficulty | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'bookmarked'>('all');

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => readLocalBookmarks());
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  const isIntermediate = classLevel === 'Class 11' || classLevel === 'Class 12';

  const subjects = useMemo(
    () =>
      getSubjectsForProblemScope({
        classLevel,
        board,
        intermediateGroup: isIntermediate ? group : undefined,
      }),
    [classLevel, board, isIntermediate, group]
  );

  const allProblems = useMemo(
    () =>
      getSolvedProblemsForScope({
        classLevel,
        board,
        intermediateGroup: isIntermediate ? group : undefined,
      }),
    [classLevel, board, isIntermediate, group]
  );

  // Sync bookmarks from Firestore when signed in
  useEffect(() => {
    let active = true;
    if (!user) {
      setBookmarkedIds(readLocalBookmarks());
      return;
    }

    const loadBookmarks = async () => {
      try {
        const cloudIds = await fetchProblemBookmarkIds(user.uid);
        if (!active) return;
        setBookmarkedIds(cloudIds);
        writeLocalBookmarks(cloudIds);
      } catch {
        if (active) setBookmarkedIds(readLocalBookmarks());
      }
    };

    void loadBookmarks();
    return () => {
      active = false;
    };
  }, [user]);

  // Reset subject/chapter when scope changes
  useEffect(() => {
    if (selectedSubjectId !== 'all' && !subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId('all');
      setSelectedChapter('all');
    }
  }, [subjects, selectedSubjectId]);

  const availableChapters = useMemo(() => {
    const source =
      selectedSubjectId === 'all'
        ? allProblems
        : allProblems.filter((p) => p.subjectId === selectedSubjectId);
    return Array.from(new Set(source.map((p) => p.chapterTitle)));
  }, [allProblems, selectedSubjectId]);

  useEffect(() => {
    if (selectedChapter !== 'all' && !availableChapters.includes(selectedChapter)) {
      setSelectedChapter('all');
    }
  }, [availableChapters, selectedChapter]);

  const bookmarkedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const stats = useMemo(
    () => computeSolvedStats(allProblems, bookmarkedSet),
    [allProblems, bookmarkedSet]
  );

  const filteredProblems = useMemo(
    () =>
      filterSolvedProblems({
        problems: allProblems,
        query: searchQuery,
        subjectId: selectedSubjectId,
        chapterTitle: selectedChapter,
        difficulty,
        bookmarkedOnly: activeTab === 'bookmarked',
        bookmarkedIds: bookmarkedSet,
      }),
    [allProblems, searchQuery, selectedSubjectId, selectedChapter, difficulty, activeTab, bookmarkedSet]
  );

  const topicGroups = useMemo(
    () => groupProblemsByTopic(filteredProblems),
    [filteredProblems]
  );

  const handleToggleBookmark = async (problem: SolvedProblem) => {
    const exists = bookmarkedSet.has(problem.id);
    const nextIds = exists
      ? bookmarkedIds.filter((id) => id !== problem.id)
      : [...bookmarkedIds, problem.id];

    setBookmarkedIds(nextIds);
    writeLocalBookmarks(nextIds);

    if (user) {
      try {
        if (exists) {
          await removeProblemBookmark(user.uid, problem.id);
        } else {
          await addProblemBookmark(user.uid, problem);
        }
      } catch {
        // Keep optimistic local state if offline/permission transient error
      }
    }
  };

  const selectedIndex = selectedProblemId
    ? filteredProblems.findIndex((p) => p.id === selectedProblemId)
    : -1;
  const activeProblem =
    selectedProblemId
      ? allProblems.find((p) => p.id === selectedProblemId) || null
      : null;

  if (activeProblem) {
    const prevProblem = selectedIndex > 0 ? filteredProblems[selectedIndex - 1] : undefined;
    const nextProblem =
      selectedIndex >= 0 && selectedIndex < filteredProblems.length - 1
        ? filteredProblems[selectedIndex + 1]
        : undefined;

    return (
      <SolvedProblemDetail
        key={activeProblem.id}
        problem={activeProblem}
        isBookmarked={bookmarkedSet.has(activeProblem.id)}
        onToggleBookmark={handleToggleBookmark}
        onBack={() => setSelectedProblemId(null)}
        onPrevious={
          prevProblem
            ? () => {
                setSelectedProblemId(prevProblem.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            : undefined
        }
        onNext={
          nextProblem
            ? () => {
                setSelectedProblemId(nextProblem.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            : undefined
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">
            {classLevel}
            {isIntermediate ? ` · ${group}` : ''} · {board}
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#183B73]">
            Topic-wise Solved Problems
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Learn how each math and science answer is solved step by step, with clear formula meanings, simple tips, and extra practice questions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {user && profile ? (
            <button
              type="button"
              onClick={onGoToDashboard}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Back to Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoToRegister}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
            >
              Save Bookmarks to Account
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Summary Strip */}
      <section
        aria-label="Solved problems summary"
        className="mt-6 grid grid-cols-2 divide-y divide-[#E3E7F7] overflow-hidden rounded-2xl border border-[#DCE1F7] bg-white shadow-card sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
      >
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Solved Problems</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">{stats.total}</p>
          <p className="mt-0.5 text-xs text-slate-500">With full derivations</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">By Difficulty</p>
          <p className="mt-1 text-lg font-bold text-[#183B73] tabular-nums sm:text-xl">
            <span className="text-emerald-700">{stats.easy}</span>
            <span className="mx-1 text-slate-300">/</span>
            <span className="text-[#5E3FA6]">{stats.medium}</span>
            <span className="mx-1 text-slate-300">/</span>
            <span className="text-amber-700">{stats.difficult}</span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Easy / Medium / Difficult</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Bookmarked</p>
          <p className="mt-1 text-2xl font-bold text-[#7955C7] tabular-nums">
            {stats.bookmarkedInScope}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Saved in {classLevel}</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Topics Covered</p>
          <p className="mt-1 text-2xl font-bold text-[#3159C9] tabular-nums">{stats.topicCount}</p>
          <p className="mt-0.5 text-xs text-slate-500">Organized by chapter</p>
        </div>
      </section>

      {/* Filter Bar */}
      <section
        aria-label="Filter solved problems"
        className="mt-5 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card sm:p-5"
      >
        <div>
          <p className="text-xs font-semibold text-slate-600">Select Class (6–12)</p>
          <div
            role="tablist"
            aria-label="Classes 6 to 12"
            className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7"
          >
            {PROBLEM_CLASS_LEVELS.map((lvl) => {
              const active = classLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setClassLevel(lvl)}
                  className={`min-h-[40px] rounded-lg border px-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-4">
          <label htmlFor="solved-search" className="block text-xs font-semibold text-slate-600">
            Search Questions, Formulas or Topics
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="solved-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quadratic, Ohm's law, HCF, mirror..."
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Dropdowns */}
        <div
          className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
            isIntermediate ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          <div>
            <label htmlFor="solved-board" className="block text-xs font-semibold text-slate-600">
              Education Board
            </label>
            <select
              id="solved-board"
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
              <label htmlFor="solved-group" className="block text-xs font-semibold text-slate-600">
                Intermediate Group
              </label>
              <select
                id="solved-group"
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
            <label htmlFor="solved-subject" className="block text-xs font-semibold text-slate-600">
              Subject
            </label>
            <select
              id="solved-subject"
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

          <div>
            <label htmlFor="solved-chapter" className="block text-xs font-semibold text-slate-600">
              Chapter
            </label>
            <select
              id="solved-chapter"
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All Chapters ({availableChapters.length})</option>
              {availableChapters.map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Difficulty Category Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 mr-1">Difficulty:</span>
          {(['All', ...PROBLEM_DIFFICULTIES] as const).map((level) => {
            const active = difficulty === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={() => setDifficulty(level)}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div role="tablist" aria-label="Solved problem collections" className="flex items-center gap-6">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            onClick={() => setActiveTab('all')}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === 'all'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>All Problems ({allProblems.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bookmarked'}
            onClick={() => setActiveTab('bookmarked')}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === 'bookmarked'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>Bookmarked ({stats.bookmarkedInScope})</span>
          </button>
        </div>

        <p className="pb-3 text-xs text-slate-500 tabular-nums">
          Showing {filteredProblems.length} {filteredProblems.length === 1 ? 'problem' : 'problems'}
        </p>
      </div>

      {/* Topic-Wise Problem Groups */}
      {topicGroups.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            {activeTab === 'bookmarked'
              ? 'No bookmarked problems in this view yet'
              : 'No matching solved problems found'}
          </p>
          <p className="mt-1.5 text-sm text-slate-600">
            {activeTab === 'bookmarked'
              ? 'Click the bookmark icon on any solved problem to save it here for quick revision.'
              : 'Try clearing your search or switching difficulty and chapter filters.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDifficulty('All');
              setSelectedSubjectId('all');
              setSelectedChapter('all');
              setActiveTab('all');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-blue-200 bg-blue-50 px-4 text-xs font-semibold text-blue-800 hover:bg-blue-100"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {topicGroups.map((groupItem) => (
            <section key={groupItem.key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5">
                <div>
                  <p className="text-xs font-semibold text-blue-700">
                    {groupItem.subjectName} · {groupItem.chapterTitle}
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-[#183B73]">{groupItem.topic}</h2>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {groupItem.items.length} {groupItem.items.length === 1 ? 'problem' : 'problems'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {groupItem.items.map((problem) => {
                  const saved = bookmarkedSet.has(problem.id);
                  const KindIcon =
                    problem.kind === 'math'
                      ? Calculator
                      : problem.kind === 'science_numerical'
                        ? FlaskConical
                        : BookOpen;
                  const kindText =
                    problem.kind === 'math'
                      ? 'Math'
                      : problem.kind === 'science_numerical'
                        ? 'Science Numerical'
                        : 'Concept Guide';

                  return (
                    <article
                      key={problem.id}
                      className="flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-5 shadow-card transition-colors hover:border-[#7955C7]/55"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 font-semibold ${DIFFICULTY_STYLES[problem.difficulty]}`}
                            >
                              {problem.difficulty}
                            </span>
                            <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                              <KindIcon className="h-3.5 w-3.5 text-[#7955C7]" aria-hidden="true" />
                              {kindText}
                            </span>
                          </div>

                          <button
                            type="button"
                            aria-pressed={saved}
                            aria-label={saved ? `Remove bookmark for ${problem.title}` : `Bookmark ${problem.title}`}
                            onClick={() => handleToggleBookmark(problem)}
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              saved
                                ? 'border-[#7955C7] bg-[#E9E9FF] text-[#5E3FA6]'
                                : 'border-[#DCE1F7] bg-white text-slate-500 hover:border-[#7955C7]/50 hover:text-[#5E3FA6]'
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              aria-hidden="true"
                              fill={saved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>

                        <h3 className="mt-3 text-base font-bold leading-snug text-[#183B73]">
                          {problem.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#1E293B]/80 line-clamp-2">
                          {problem.question}
                        </p>

                        {problem.formulas[0] && (
                          <p className="mt-3 truncate rounded-lg border border-[#C5C2F7] bg-[#E9E9FF]/60 px-3 py-1.5 font-mono text-xs font-semibold text-[#183B73]">
                            {problem.formulas[0].expression}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                        <span className="text-xs text-slate-500 tabular-nums">
                          {problem.steps.length} steps · {problem.additionalPractice.length} extra Qs
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProblemId(problem.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                        >
                          <span>View Solution</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
