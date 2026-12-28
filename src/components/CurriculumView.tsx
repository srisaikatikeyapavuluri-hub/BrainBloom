import { useState } from 'react';
import { ArrowRight, BookOpen, FlaskConical, GraduationCap, School } from 'lucide-react';
import type {
  EducationBoard,
  InstitutionType,
  IntermediateGroup,
  IntermediateYear,
  SchoolClass,
} from '../types/student';
import {
  BOARD_DESCRIPTIONS,
  calculateCurriculumTotals,
  EDUCATION_BOARDS,
  getSubjectsForSelection,
  INTERMEDIATE_GROUPS,
  INTERMEDIATE_YEARS,
  SCHOOL_CLASSES,
} from '../utils/academicCatalog';
import type { RegistrationPreset } from './RegisterView';

interface CurriculumViewProps {
  track: InstitutionType;
  onTrackChange: (track: InstitutionType) => void;
  isAuthenticated: boolean;
  onStartWithPreset: (preset: RegistrationPreset) => void;
  onBackToDashboard: () => void;
}

export function CurriculumView({
  track: institutionType,
  onTrackChange: setInstitutionType,
  isAuthenticated,
  onStartWithPreset,
  onBackToDashboard,
}: CurriculumViewProps) {
  const [schoolClass, setSchoolClass] = useState<SchoolClass>('Class 10');
  const [board, setBoard] = useState<EducationBoard>('CBSE');
  const [intermediateYear, setIntermediateYear] = useState<IntermediateYear>('First Year');
  const [intermediateGroup, setIntermediateGroup] = useState<IntermediateGroup>('MPC');

  const subjects = getSubjectsForSelection({
    institutionType,
    board,
    schoolClass,
    intermediateYear,
    intermediateGroup,
  });
  const totals = calculateCurriculumTotals(subjects);

  const handleEnrollClick = () => {
    if (isAuthenticated) {
      onBackToDashboard();
      return;
    }
    onStartWithPreset({
      institutionType,
      board,
      schoolClass: institutionType === 'school' ? schoolClass : undefined,
      intermediateYear: institutionType === 'intermediate' ? intermediateYear : undefined,
      intermediateGroup: institutionType === 'intermediate' ? intermediateGroup : undefined,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#183B73] sm:text-4xl">
            Curriculum &amp; Subject Guide
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600">
            Explore subjects, chapter counts, and lab modules for Classes 6–10 across CBSE, ICSE, and State Board, or Intermediate First and Second Year (MPC &amp; BiPC).
          </p>
        </div>

        <button
          type="button"
          onClick={handleEnrollClick}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <span>{isAuthenticated ? 'Open My Dashboard' : 'Register with this Track'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Controls toolbar */}
      <div className="mt-8 grid grid-cols-1 gap-6 rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          <span className="block text-xs font-semibold text-[#5E3FA6]">Academic Track</span>
          <div className="grid grid-cols-2 rounded-lg bg-[#E9E9FF]/75 p-1" role="tablist" aria-label="Academic track">
            <button
              type="button"
              role="tab"
              aria-selected={institutionType === 'school'}
              onClick={() => setInstitutionType('school')}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                institutionType === 'school'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <School className="h-3.5 w-3.5" aria-hidden="true" />
              <span>School (6–10)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={institutionType === 'intermediate'}
              onClick={() => setInstitutionType('intermediate')}
              className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                institutionType === 'intermediate'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Intermediate</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <span className="block text-xs font-semibold text-slate-600">Education Board</span>
          <div className="grid grid-cols-3 rounded-lg bg-[#E9E9FF]/75 p-1" role="tablist" aria-label="Education board">
            {EDUCATION_BOARDS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={board === item}
                onClick={() => setBoard(item)}
                className={`min-h-[40px] rounded-md px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  board === item
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <span className="block text-xs font-semibold text-slate-600">
            {institutionType === 'school' ? 'Class Level' : 'Year & Stream'}
          </span>
          {institutionType === 'school' ? (
            <div className="grid grid-cols-5 rounded-lg bg-[#E9E9FF]/75 p-1" role="tablist" aria-label="School class">
              {SCHOOL_CLASSES.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={schoolClass === item}
                  onClick={() => setSchoolClass(item)}
                  className={`min-h-[40px] rounded-md px-1.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    schoolClass === item
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.replace('Class ', '')}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <div className="grid flex-1 grid-cols-2 rounded-lg bg-[#E9E9FF]/75 p-1" role="tablist" aria-label="Intermediate year">
                {INTERMEDIATE_YEARS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={intermediateYear === item}
                    onClick={() => setIntermediateYear(item)}
                    className={`min-h-[40px] rounded-md px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      intermediateYear === item
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item === 'First Year' ? '1st Year' : '2nd Year'}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 rounded-lg bg-[#E9E9FF]/75 p-1" role="tablist" aria-label="Intermediate group">
                {INTERMEDIATE_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={intermediateGroup === group.id}
                    onClick={() => setIntermediateGroup(group.id)}
                    className={`min-h-[40px] rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      intermediateGroup === group.id
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {group.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Board context & KPI summary strip */}
      <div className="mt-8 grid grid-cols-2 divide-y divide-[#E3E7F7] rounded-2xl border border-[#DCE1F7] bg-white shadow-card sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Total Subjects</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">{totals.subjectCount}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Planned Chapters</p>
          <p className="mt-1 text-2xl font-bold text-[#3159C9] tabular-nums">{totals.totalChapters}</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Weekly Study Hours</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">{totals.weeklyHours} hrs</p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Practical / Lab Subjects</p>
          <p className="mt-1 text-2xl font-bold text-[#5E3FA6] tabular-nums">{totals.labCount}</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-[#1E293B]/80">
        <span className="font-semibold text-[#183B73]">{board}:</span> {BOARD_DESCRIPTIONS[board]}
      </p>

      {/* Subject cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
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
                      <span>Includes Lab</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>Theory</span>
                    </>
                  )}
                </span>
              </div>

              <h2 className="mt-2.5 text-lg font-bold text-[#183B73]">{subject.name}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subject.description}</p>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-semibold text-slate-700">Key Topics</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {subject.topics.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
              <span>{subject.totalChapters} chapters</span>
              <span>{subject.weeklyHours} hrs / week</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
