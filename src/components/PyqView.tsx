import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Building2,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import type { PyqBoardId, StudentProfile } from '../types/student';
import {
  ADDITIONAL_OFFICIAL_RESOURCES,
  OFFICIAL_BOARD_PORTALS,
  getOfficialBoardPortal,
  resolveInitialPyqBoard,
} from '../utils/pyqCatalog';

interface PyqViewProps {
  profile: StudentProfile | null;
  onGoToDashboard: () => void;
  onGoToRegister: () => void;
}

function getBoardIcon(boardId: PyqBoardId) {
  switch (boardId) {
    case 'cbse':
      return Landmark;
    case 'telangana':
      return Building2;
    case 'ap':
      return GraduationCap;
    case 'icse':
      return Award;
  }
}

export function PyqView({ profile, onGoToDashboard, onGoToRegister }: PyqViewProps) {
  const [selectedBoardId, setSelectedBoardId] = useState<PyqBoardId>(() =>
    resolveInitialPyqBoard(profile?.board)
  );

  const activePortal = getOfficialBoardPortal(selectedBoardId);
  const ActiveIcon = getBoardIcon(activePortal.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={profile ? onGoToDashboard : onGoToRegister}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{profile ? 'Back to Dashboard' : 'Create Student Account'}</span>
          </button>
          <h1
            className="mt-2 text-2xl font-bold tracking-tight text-[#183B73] sm:text-3xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Previous Year Question Papers
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Select your education board to open question papers, study resources, and official
            websites directly in a new browser tab.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#7955C7]" aria-hidden="true" />
          <span>Direct external links — no API keys or fake downloads.</span>
        </div>
      </div>

      {/* Board Selection Interface (4 options) */}
      <section
        aria-label="Select education board"
        className="mt-6 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card sm:p-5"
      >
        <p className="text-xs font-semibold text-[#5E3FA6]">Select Education Board</p>
        <div
          role="tablist"
          aria-label="Education boards"
          className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:flex-wrap"
        >
          {OFFICIAL_BOARD_PORTALS.map((portal) => {
            const isSelected = portal.id === selectedBoardId;
            const Icon = getBoardIcon(portal.id);
            return (
              <button
                key={portal.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedBoardId(portal.id)}
                className={`flex min-h-[54px] items-center gap-3 rounded-xl px-4 py-2.5 text-left transition-colors lg:flex-1 lg:min-w-fit ${
                  isSelected
                    ? 'bg-[#3159C9] text-white shadow-sm'
                    : 'border border-[#DCE1F7] bg-[#F3F5FF]/70 text-[#1E293B] hover:border-[#7955C7]/50 hover:bg-[#E9E9FF]/70 hover:text-[#183B73]'
                }`}
              >
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isSelected ? 'bg-white/20 text-white' : `${portal.badgeBg} ${portal.badgeText}`
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold whitespace-nowrap">{portal.label}</span>
                  <span
                    className={`block text-[11px] whitespace-nowrap ${
                      isSelected ? 'text-blue-100' : 'text-slate-500'
                    }`}
                  >
                    {portal.shortTag}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Board Highlight Card */}
      <section
        aria-label={`${activePortal.fullName} resources`}
        className={`mt-6 rounded-2xl border border-[#DCE1F7] border-l-4 ${activePortal.accentBorder} bg-white p-6 shadow-card sm:p-8`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl sm:inline-flex ${activePortal.badgeBg} ${activePortal.badgeText}`}
            >
              <ActiveIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded px-2.5 py-0.5 text-xs font-semibold ${activePortal.badgeBg} ${activePortal.badgeText}`}
                >
                  {activePortal.sourceLabel}
                </span>
                <span className="text-xs font-medium text-slate-500">{activePortal.domain}</span>
              </div>
              <h2
                className="mt-2 text-xl font-bold tracking-tight text-[#183B73] sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {activePortal.fullName}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#1E293B]/80">
                {activePortal.description}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#DCE1F7] bg-[#F3F5FF]/70 p-4 text-xs text-[#1E293B]/80 sm:grid-cols-2">
          <p>
            <span className="font-semibold text-[#183B73]">Question Papers:</span>{' '}
            {activePortal.questionPapersNote}
          </p>
          <p>
            <span className="font-semibold text-[#5E3FA6]">Study Resources:</span>{' '}
            {activePortal.studyResourcesNote}
          </p>
        </div>

        {/* 3 Functional Resource Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E3E7F7] pt-5">
          <a
            href={activePortal.questionPapersUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#3159C9] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#183B73] whitespace-nowrap"
          >
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Explore Question Papers</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-90" aria-hidden="true" />
          </a>

          <a
            href={activePortal.studyResourcesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-[#E9E9FF] px-5 py-2.5 text-sm font-semibold text-[#4A3087] transition-colors hover:bg-[#DDDDFD] whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View Study Resources</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={activePortal.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#DCE1F7] bg-white px-5 py-2.5 text-sm font-semibold text-[#183B73] transition-colors hover:border-[#7955C7]/50 hover:bg-[#F3F5FF] whitespace-nowrap"
          >
            <Globe className="h-4 w-4 shrink-0 text-[#7955C7]" aria-hidden="true" />
            <span>Open Website</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* All 4 Education Board Cards */}
      <section className="mt-8" aria-labelledby="all-boards-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="all-boards-heading" className="text-lg font-bold text-[#183B73]">
            All Education Board Resources
          </h2>
          <p className="text-xs text-slate-500">
            All links open in a new browser tab.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {OFFICIAL_BOARD_PORTALS.map((portal) => {
            const Icon = getBoardIcon(portal.id);
            const isSelected = portal.id === selectedBoardId;
            return (
              <article
                key={`card-${portal.id}`}
                className={`flex flex-col justify-between rounded-2xl border border-[#DCE1F7] border-l-4 ${portal.accentBorder} bg-white p-5 shadow-card sm:p-6 transition-colors ${
                  isSelected ? 'ring-1 ring-[#7955C7]/40 border-[#7955C7]/50' : 'hover:border-[#7955C7]/45'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${portal.badgeBg} ${portal.badgeText}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${portal.badgeBg} ${portal.badgeText}`}
                        >
                          {portal.sourceLabel}
                        </span>
                        <p className="mt-0.5 text-[11px] text-slate-500">{portal.domain}</p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-500">
                      {portal.shortTag}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-[#183B73]">{portal.fullName}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {portal.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E3E7F7] pt-4">
                  <a
                    href={portal.questionPapersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#3159C9] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#183B73] whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Explore Question Papers</span>
                    <ExternalLink className="h-3 w-3 shrink-0 opacity-90" aria-hidden="true" />
                  </a>

                  <a
                    href={portal.studyResourcesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#C5C2F7] bg-[#E9E9FF] px-3 py-1.5 text-xs font-semibold text-[#4A3087] transition-colors hover:bg-[#DDDDFD] whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>View Study Resources</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    href={portal.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-[#DCE1F7] bg-white px-3 py-1.5 text-xs font-semibold text-[#183B73] transition-colors hover:border-[#7955C7]/50 hover:bg-[#F3F5FF] whitespace-nowrap"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#7955C7]" aria-hidden="true" />
                    <span>Open Website</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Additional Official Educational Resources: NCERT */}
      <section className="mt-8" aria-labelledby="additional-resources-heading">
        <h2 id="additional-resources-heading" className="text-lg font-bold text-[#183B73]">
          Additional Official Educational Resources
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Use NCERT for official textbooks, exemplar problems, and syllabus-aligned study materials.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4">
          {ADDITIONAL_OFFICIAL_RESOURCES.map((resource) => (
            <article
              key={resource.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE1F7] bg-white p-6 shadow-card transition-colors hover:border-[#7955C7]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E3FA6]">
                    <BookOpen className="h-4 w-4 text-[#7955C7]" aria-hidden="true" />
                    <span>Official Resource</span>
                  </span>
                  <span className="text-xs text-slate-500">{resource.domain}</span>
                </div>
                <h3 className="mt-2.5 text-lg font-bold text-[#183B73]">{resource.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1E293B]/80">
                  {resource.description}
                </p>
              </div>

              <div className="mt-5 border-t border-[#E3E7F7] pt-4">
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#C5C2F7] bg-[#E9E9FF] px-4 py-2 text-sm font-semibold text-[#4A3087] transition-colors hover:bg-[#DDDDFD]"
                >
                  <span>Open Website</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
