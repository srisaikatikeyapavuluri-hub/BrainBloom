import { AlertCircle, Building2, Check, GraduationCap, School } from 'lucide-react';
import type {
  EducationBoard,
  InstitutionType,
  IntermediateGroup,
  IntermediateYear,
  ProfileCompletionValues,
  SchoolClass,
} from '../types/student';
import {
  BOARD_DESCRIPTIONS,
  EDUCATION_BOARDS,
  getSubjectsForSelection,
  INTERMEDIATE_GROUPS,
  INTERMEDIATE_YEARS,
  SCHOOL_CLASSES,
} from '../utils/academicCatalog';
import { FIELD_LIMITS, type FieldErrors } from '../utils/validation';

interface AcademicProfileFieldsProps {
  values: ProfileCompletionValues;
  errors: FieldErrors<ProfileCompletionValues>;
  idPrefix: string;
  onChange: <K extends keyof ProfileCompletionValues>(
    field: K,
    value: ProfileCompletionValues[K]
  ) => void;
  showNameField?: boolean;
  showSubjectPreview?: boolean;
}

export function AcademicProfileFields({
  values,
  errors,
  idPrefix,
  onChange,
  showNameField = true,
  showSubjectPreview = true,
}: AcademicProfileFieldsProps) {
  const subjects = getSubjectsForSelection({
    institutionType: values.institutionType,
    board: values.board,
    schoolClass: values.schoolClass,
    intermediateYear: values.intermediateYear,
    intermediateGroup: values.intermediateGroup,
  });

  const handleInstitutionTypeChange = (type: InstitutionType) => {
    onChange('institutionType', type);
    if (type === 'school') {
      onChange('intermediateYear', '');
      onChange('intermediateGroup', '');
    } else {
      onChange('schoolClass', '');
    }
  };

  return (
    <div className="space-y-6">
      {showNameField && (
        <div>
          <label
            htmlFor={`${idPrefix}-full-name`}
            className="block text-sm font-medium text-slate-800"
          >
            Student Full Name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-full-name`}
            name="fullName"
            type="text"
            autoComplete="name"
            maxLength={FIELD_LIMITS.fullName.max}
            value={values.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
            placeholder="e.g., Ananya Sharma"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? `${idPrefix}-full-name-error` : undefined}
            className={`mt-1.5 block w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.fullName
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
            }`}
          />
          {errors.fullName && (
            <p
              id={`${idPrefix}-full-name-error`}
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.fullName}
            </p>
          )}
        </div>
      )}

      {/* Institution Type: School vs Intermediate College */}
      <fieldset aria-invalid={Boolean(errors.institutionType)}>
        <legend className="block text-sm font-medium text-slate-800">
          Where are you currently studying? <span className="text-red-600" aria-hidden="true">*</span>
        </legend>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            role="radio"
            aria-checked={values.institutionType === 'school'}
            onClick={() => handleInstitutionTypeChange('school')}
            className={`flex min-h-[72px] items-start gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7955C7] ${
              values.institutionType === 'school'
                ? 'border-[#7955C7] bg-[#E9E9FF]/60 ring-1 ring-[#7955C7]/60'
                : 'border-[#DCE1F7] bg-white hover:border-[#7955C7]/45 hover:bg-[#F3F5FF]'
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                values.institutionType === 'school'
                  ? 'bg-[#3159C9] text-white'
                  : 'bg-[#E9E9FF] text-[#5E3FA6]'
              }`}
            >
              <School className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#183B73]">School</span>
                {values.institutionType === 'school' && (
                  <Check className="h-4 w-4 shrink-0 text-[#5E3FA6]" aria-hidden="true" />
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">Classes 6, 7, 8, 9 &amp; 10</p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={values.institutionType === 'intermediate'}
            onClick={() => handleInstitutionTypeChange('intermediate')}
            className={`flex min-h-[72px] items-start gap-3 rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7955C7] ${
              values.institutionType === 'intermediate'
                ? 'border-[#7955C7] bg-[#E9E9FF]/60 ring-1 ring-[#7955C7]/60'
                : 'border-[#DCE1F7] bg-white hover:border-[#7955C7]/45 hover:bg-[#F3F5FF]'
            }`}
          >
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                values.institutionType === 'intermediate'
                  ? 'bg-[#3159C9] text-white'
                  : 'bg-[#E9E9FF] text-[#5E3FA6]'
              }`}
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#183B73]">Intermediate College</span>
                {values.institutionType === 'intermediate' && (
                  <Check className="h-4 w-4 shrink-0 text-[#5E3FA6]" aria-hidden="true" />
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-600">First &amp; Second Year · MPC / BiPC</p>
            </div>
          </button>
        </div>
        {errors.institutionType && (
          <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.institutionType}
          </p>
        )}
      </fieldset>

      {/* School / College Name */}
      <div>
        <label
          htmlFor={`${idPrefix}-institution-name`}
          className="block text-sm font-medium text-slate-800"
        >
          {values.institutionType === 'intermediate'
            ? 'Intermediate College Name'
            : values.institutionType === 'school'
              ? 'School Name'
              : 'School / College Name'}{' '}
          <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <div className="relative mt-1.5">
          <Building2
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id={`${idPrefix}-institution-name`}
            name="institutionName"
            type="text"
            maxLength={FIELD_LIMITS.institutionName.max}
            value={values.institutionName}
            onChange={(e) => onChange('institutionName', e.target.value)}
            placeholder={
              values.institutionType === 'intermediate'
                ? 'e.g., Sri Chaitanya Junior College'
                : 'e.g., St. Xavier High School'
            }
            aria-invalid={Boolean(errors.institutionName)}
            aria-describedby={errors.institutionName ? `${idPrefix}-institution-name-error` : undefined}
            className={`block w-full min-h-[44px] rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.institutionName
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-300 focus:border-blue-700 focus:ring-blue-100'
            }`}
          />
        </div>
        {errors.institutionName && (
          <p
            id={`${idPrefix}-institution-name-error`}
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.institutionName}
          </p>
        )}
      </div>

      {/* School path: Classes 6–10 */}
      {values.institutionType === 'school' && (
        <fieldset aria-invalid={Boolean(errors.schoolClass)}>
          <legend className="block text-sm font-medium text-slate-800">
            Select your Class <span className="text-red-600" aria-hidden="true">*</span>
          </legend>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {SCHOOL_CLASSES.map((schoolClass: SchoolClass) => {
              const selected = values.schoolClass === schoolClass;
              return (
                <button
                  key={schoolClass}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChange('schoolClass', schoolClass)}
                  className={`min-h-[44px] rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-900'
                  }`}
                >
                  {schoolClass}
                </button>
              );
            })}
          </div>
          {errors.schoolClass && (
            <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errors.schoolClass}
            </p>
          )}
        </fieldset>
      )}

      {/* Intermediate path: Year + Group */}
      {values.institutionType === 'intermediate' && (
        <div className="space-y-5">
          <fieldset aria-invalid={Boolean(errors.intermediateYear)}>
            <legend className="block text-sm font-medium text-slate-800">
              Select your Year <span className="text-red-600" aria-hidden="true">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {INTERMEDIATE_YEARS.map((year: IntermediateYear) => {
                const selected = values.intermediateYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange('intermediateYear', year)}
                    className={`flex min-h-[46px] items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                      selected
                        ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-900'
                    }`}
                  >
                    <span>{year}</span>
                    {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {errors.intermediateYear && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.intermediateYear}
              </p>
            )}
          </fieldset>

          <fieldset aria-invalid={Boolean(errors.intermediateGroup)}>
            <legend className="block text-sm font-medium text-slate-800">
              Select your Group <span className="text-red-600" aria-hidden="true">*</span>
            </legend>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {INTERMEDIATE_GROUPS.map((group) => {
                const selected = values.intermediateGroup === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange('intermediateGroup', group.id as IntermediateGroup)}
                    className={`rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7955C7] ${
                      selected
                        ? 'border-[#7955C7] bg-[#E9E9FF]/60 ring-1 ring-[#7955C7]/60'
                        : 'border-[#DCE1F7] bg-white hover:border-[#7955C7]/45 hover:bg-[#F3F5FF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-[#183B73]">{group.title}</span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-[#5E3FA6]" aria-hidden="true" />}
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#5E3FA6]">{group.fullName}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{group.summary}</p>
                  </button>
                );
              })}
            </div>
            {errors.intermediateGroup && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {errors.intermediateGroup}
              </p>
            )}
          </fieldset>
        </div>
      )}

      {/* Education Board selector (CBSE, ICSE, State Board) */}
      <fieldset aria-invalid={Boolean(errors.board)}>
        <legend className="block text-sm font-medium text-slate-800">
          Education Board <span className="text-red-600" aria-hidden="true">*</span>
        </legend>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {EDUCATION_BOARDS.map((board: EducationBoard) => {
            const selected = values.board === board;
            return (
              <button
                key={board}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange('board', board)}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  selected
                    ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-900'
                }`}
              >
                {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{board}</span>
              </button>
            );
          })}
        </div>
        {values.board && (
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            {BOARD_DESCRIPTIONS[values.board as EducationBoard]}
          </p>
        )}
        {errors.board && (
          <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {errors.board}
          </p>
        )}
      </fieldset>

      {/* Live relevant subjects preview */}
      {showSubjectPreview && subjects.length > 0 && (
        <section
          aria-live="polite"
          aria-label="Subjects for your selected program"
          className="rounded-xl bg-[#E9E9FF]/55 p-4 border border-[#C5C2F7]/70"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#C5C2F7]/60">
            <h3 className="text-sm font-semibold text-[#183B73]">
              Your Enrolled Subjects
            </h3>
            <p className="text-xs text-[#4A3087] tabular-nums">
              {values.institutionType === 'school'
                ? `${values.schoolClass} · ${values.board || 'Select board'}`
                : `${values.intermediateYear} · ${values.intermediateGroup}${values.board ? ` · ${values.board}` : ''}`}
              {' · '}
              {subjects.length} subjects
            </p>
          </div>
          <ul className="mt-3 divide-y divide-[#C5C2F7]/50">
            {subjects.map((subject) => (
              <li
                key={subject.id}
                className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{subject.name}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {subject.topics.slice(0, 3).join(' · ')}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs text-slate-500 tabular-nums whitespace-nowrap">
                  {subject.totalChapters} chapters
                  {subject.hasLab ? ' · Lab' : ''}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
