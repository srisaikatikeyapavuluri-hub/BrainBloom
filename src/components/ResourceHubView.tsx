import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  FileText,
  Globe,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  SchoolClass,
  StudentProfile,
  StudyResourceCategory,
} from '../types/student';
import {
  EDUCATION_BOARDS,
  INTERMEDIATE_GROUPS,
  getSubjectsForSelection,
} from '../utils/academicCatalog';
import {
  buildGoogleStudyLinks,
  buildScopePhrase,
  buildYouTubeVideoLinks,
  getOfficialPortalsForBoard,
  getPrimaryGoogleUrl,
  getPrimaryYouTubeUrl,
  type DynamicGoogleLink,
  type DynamicYouTubeLink,
} from '../utils/resourceLinks';

type HubTab = 'smart' | 'videos' | 'materials';
type MaterialFilter = 'all' | StudyResourceCategory;

const ALL_CLASSES: readonly ClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

interface ResourceHubViewProps {
  profile: StudentProfile | null;
  initialTab?: HubTab;
  initialSubjectId?: string | null;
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

function categoryDisplayLabel(cat: StudyResourceCategory): string {
  if (cat === 'pdf') return 'PDF Document';
  if (cat === 'notes') return 'Notes & Guide';
  return 'Reference Article';
}

export function ResourceHubView({
  profile,
  initialTab = 'smart',
  initialSubjectId = null,
  onGoToDashboard,
  onGoToRegister,
}: ResourceHubViewProps) {
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [classLevel, setClassLevel] = useState<ClassLevel>(() => deriveInitialClass(profile));
  const [board, setBoard] = useState<EducationBoard>(() => profile?.board || 'CBSE');
  const [group, setGroup] = useState<IntermediateGroup>(() => profile?.intermediateGroup || 'MPC');

  const isIntermediate = classLevel === 'Class 11' || classLevel === 'Class 12';

  const subjects = useMemo(() => {
    if (isIntermediate) {
      return getSubjectsForSelection({
        institutionType: 'intermediate',
        board,
        intermediateYear: classLevel === 'Class 12' ? 'Second Year' : 'First Year',
        intermediateGroup: group,
      });
    }
    return getSubjectsForSelection({
      institutionType: 'school',
      board,
      schoolClass: classLevel as SchoolClass,
    });
  }, [isIntermediate, board, classLevel, group]);

  const [subjectId, setSubjectId] = useState<string>(() => {
    if (initialSubjectId && subjects.some((s) => s.id === initialSubjectId)) {
      return initialSubjectId;
    }
    return subjects[0]?.id || '';
  });

  const selectedSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) || subjects[0] || null,
    [subjects, subjectId]
  );

  const chapterOptions = useMemo(() => selectedSubject?.topics ?? [], [selectedSubject]);
  const [chapter, setChapter] = useState<string>(() => chapterOptions[0] || 'All Chapters');
  const [searchInput, setSearchInput] = useState('');
  const [materialFilter, setMaterialFilter] = useState<MaterialFilter>('all');

  useEffect(() => {
    if (subjects.length === 0) return;
    if (!subjects.some((s) => s.id === subjectId)) {
      setSubjectId(subjects[0].id);
      setChapter(subjects[0].topics[0] || 'All Chapters');
    }
  }, [subjects, subjectId]);

  useEffect(() => {
    if (chapter === 'All Chapters') return;
    if (chapterOptions.length > 0 && !chapterOptions.includes(chapter)) {
      setChapter(chapterOptions[0]);
    }
  }, [chapterOptions, chapter]);

  const scope = useMemo(
    () => ({
      classLevel,
      board,
      intermediateGroup: isIntermediate ? group : undefined,
      subjectName: selectedSubject?.name,
      chapter: chapter !== 'All Chapters' ? chapter : undefined,
      customQuery: searchInput.trim() || undefined,
    }),
    [classLevel, board, isIntermediate, group, selectedSubject?.name, chapter, searchInput]
  );

  const youtubeLinks = useMemo(() => buildYouTubeVideoLinks(scope), [scope]);
  const googleLinks = useMemo(() => buildGoogleStudyLinks(scope), [scope]);
  const officialPortals = useMemo(() => getOfficialPortalsForBoard(board), [board]);
  const primaryYouTubeUrl = useMemo(() => getPrimaryYouTubeUrl(scope), [scope]);
  const primaryGoogleUrl = useMemo(() => getPrimaryGoogleUrl(scope), [scope]);
  const generatedQueryPreview = useMemo(() => buildScopePhrase(scope), [scope]);

  const visibleGoogleLinks = useMemo(() => {
    if (materialFilter === 'all') return googleLinks;
    return googleLinks.filter((item) => item.category === materialFilter);
  }, [googleLinks, materialFilter]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const targetUrl = activeTab === 'materials' ? primaryGoogleUrl : primaryYouTubeUrl;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleResetToProfile = () => {
    if (!profile) return;
    setClassLevel(deriveInitialClass(profile));
    setBoard(profile.board);
    if (profile.intermediateGroup) setGroup(profile.intermediateGroup);
    setSearchInput('');
  };

  const scopeLabel = [
    classLevel === 'Class 11'
      ? 'Class 11 (Inter 1st Year)'
      : classLevel === 'Class 12'
        ? 'Class 12 (Inter 2nd Year)'
        : classLevel,
    board,
    isIntermediate ? group : null,
    selectedSubject?.name,
    chapter !== 'All Chapters' ? chapter : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const renderYouTubeCard = (item: DynamicYouTubeLink) => (
    <article
      key={item.id}
      className="flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-5 shadow-card transition-colors hover:border-[#7955C7]/55"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9E9FF] text-[#5E3FA6]">
            <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-[#5E3FA6]">{item.tag}</span>
        </div>

        <h3 className="mt-3.5 text-sm font-bold leading-snug text-[#183B73]">
          {item.title}
        </h3>
        <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{item.description}</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <span className="truncate text-[11px] font-medium text-slate-500">youtube.com</span>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <span>Open YouTube</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );

  const renderGoogleCard = (item: DynamicGoogleLink) => {
    const Icon =
      item.category === 'pdf'
        ? FileText
        : item.category === 'notes'
          ? BookOpen
          : Globe;

    return (
      <article
        key={item.id}
        className="flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-5 shadow-card transition-colors hover:border-[#7955C7]/55"
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9E9FF] text-[#5E3FA6]">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-[#4A3087]">{item.sourceHint}</span>
          </div>

          <h3 className="mt-3.5 text-sm font-bold leading-snug text-[#183B73]">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {categoryDisplayLabel(item.category)}
            <span className="mx-1.5" aria-hidden="true">·</span>
            Google Search
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-[#1E293B]/80">{item.description}</p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E3E7F7] pt-3">
          <span className="truncate text-[11px] font-medium text-slate-500">google.com</span>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#183B73] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#3159C9] whitespace-nowrap shrink-0"
          >
            <span>Search Google</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-9">
      {/* Page Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700">{scopeLabel}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#183B73]">
            Video Resources &amp; Study Materials
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Pick your class, subject, and chapter to open instant YouTube video searches, Google
            notes and PDF searches, and official NCERT, CBSE, DIKSHA, and ePathshala portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {profile && onGoToDashboard ? (
            <>
              <button
                type="button"
                onClick={handleResetToProfile}
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                My Class ({deriveInitialClass(profile)})
              </button>
              <button
                type="button"
                onClick={onGoToDashboard}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                Dashboard
              </button>
            </>
          ) : (
            onGoToRegister && (
              <button
                type="button"
                onClick={onGoToRegister}
                className="inline-flex min-h-[40px] items-center rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
              >
                Personalize My Track
              </button>
            )
          )}
        </div>
      </div>

      {/* Smart Search Bar with Direct YouTube & Google Buttons */}
      <section aria-label="Smart topic search" className="mt-6">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2.5 rounded-2xl border border-[#DCE1F7] bg-white p-3 shadow-card md:flex-row md:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Add an optional topic (e.g., Factorization, Ohm's Law, Light Reaction)..."
              aria-label="Enter topic to search on YouTube and Google"
              className="h-11 w-full rounded-xl bg-slate-50 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear topic"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={primaryYouTubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap md:flex-initial"
            >
              <Tv className="h-4 w-4" aria-hidden="true" />
              <span>YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={primaryGoogleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 whitespace-nowrap md:flex-initial"
            >
              <Globe className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Google</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            {chapterOptions.length > 0 && <span className="font-medium">Chapter topics:</span>}
            {chapterOptions.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  setChapter(topic);
                  setSearchInput('');
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  chapter === topic && !searchInput
                    ? 'border-blue-700 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
          <p className="truncate">
            Active query: <span className="font-medium text-slate-700">{generatedQueryPreview}</span>
          </p>
        </div>
      </section>

      {/* Class, Board, Group, Subject & Chapter Selector */}
      <section
        aria-label="Select class, board, subject, and chapter"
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
                onClick={() => {
                  setClassLevel(lvl);
                  setSearchInput('');
                }}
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
            isIntermediate ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          <div>
            <label htmlFor="hub-board-select" className="block text-xs font-semibold text-slate-600">
              Education Board
            </label>
            <select
              id="hub-board-select"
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
              <label htmlFor="hub-group-select" className="block text-xs font-semibold text-slate-600">
                Intermediate Group
              </label>
              <select
                id="hub-group-select"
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
            <label htmlFor="hub-subject-select" className="block text-xs font-semibold text-slate-600">
              Subject
            </label>
            <select
              id="hub-subject-select"
              value={selectedSubject?.id || ''}
              onChange={(e) => {
                const nextSub = subjects.find((s) => s.id === e.target.value);
                setSubjectId(e.target.value);
                setChapter(nextSub?.topics[0] || 'All Chapters');
                setSearchInput('');
              }}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hub-chapter-select" className="block text-xs font-semibold text-slate-600">
              Chapter / Topic
            </label>
            <select
              id="hub-chapter-select"
              value={chapter}
              onChange={(e) => {
                setChapter(e.target.value);
                setSearchInput('');
              }}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="All Chapters">All Chapters</option>
              {chapterOptions.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Tabs: Smart Search | YouTube Videos | Study Materials */}
      <div className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-slate-200">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'smart'}
          onClick={() => setActiveTab('smart')}
          className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'smart'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Smart Search</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'videos'}
          onClick={() => setActiveTab('videos')}
          className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'videos'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tv className="h-4 w-4" aria-hidden="true" />
          <span>YouTube Videos</span>
          <span className="text-xs font-medium text-slate-500 tabular-nums">({youtubeLinks.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'materials'}
          onClick={() => setActiveTab('materials')}
          className={`inline-flex items-center gap-2 border-b-2 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'materials'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Study Materials</span>
          <span className="text-xs font-medium text-slate-500 tabular-nums">({googleLinks.length})</span>
        </button>
      </div>

      {/* TAB 1: SMART SEARCH (YouTube + Google + Official Portals) */}
      {activeTab === 'smart' && (
        <div className="mt-6 space-y-10">
          <section aria-label="Dynamic YouTube video searches">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#183B73]">YouTube Video Searches</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Opens targeted video lessons directly on YouTube in a new browser tab.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('videos')}
                className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
              >
                View All ({youtubeLinks.length})
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {youtubeLinks.slice(0, 3).map(renderYouTubeCard)}
            </div>
          </section>

          <section aria-label="Dynamic Google study material searches">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#183B73]">Google Study Material Searches</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Instant links for textbook PDFs, chapter notes, Q&amp;A solutions, and reference articles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('materials')}
                className="text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
              >
                Filter Materials ({googleLinks.length})
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {googleLinks.slice(0, 3).map(renderGoogleCard)}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: YOUTUBE VIDEOS */}
      {activeTab === 'videos' && (
        <section aria-label="All YouTube search shortcuts" className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-700">
              All links below are built for{' '}
              <span className="font-semibold text-slate-900">{generatedQueryPreview}</span> and
              open directly on YouTube in a new tab.
            </p>
            <a
              href={primaryYouTubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Open Full YouTube Search</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {youtubeLinks.map(renderYouTubeCard)}
          </div>
        </section>
      )}

      {/* TAB 3: STUDY MATERIALS (Google PDFs, Notes & Articles) */}
      {activeTab === 'materials' && (
        <section aria-label="Google study material search shortcuts" className="mt-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Filter study links by type" className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Sources' },
                  { id: 'pdf', label: 'PDF Documents' },
                  { id: 'notes', label: 'Notes & Guides' },
                  { id: 'article', label: 'Reference Articles' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={materialFilter === tab.id}
                  onClick={() => setMaterialFilter(tab.id)}
                  className={`min-h-[38px] rounded-lg border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    materialFilter === tab.id
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <a
              href={primaryGoogleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:bg-blue-50 whitespace-nowrap shrink-0"
            >
              <span>Open Full Google Search</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleGoogleLinks.map(renderGoogleCard)}
          </div>
        </section>
      )}

      {/* Official Educational Portals (Always Visible) */}
      <section aria-label="Official educational websites" className="mt-10 border-t border-slate-200 pt-8">
        <div>
          <h2 className="text-xl font-bold text-[#183B73]">Official Educational Portals</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Direct links to government and board websites — each opens in a new tab.
          </p>
        </div>

        <div
          className={`mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            officialPortals.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          }`}
        >
          {officialPortals.map((portal) => (
            <a
              key={portal.id}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[#DCE1F7] bg-white p-4 shadow-card transition-colors hover:border-[#7955C7]/55 hover:bg-[#F3F5FF]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#183B73] group-hover:text-[#3159C9]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#7955C7]" aria-hidden="true" />
                    {portal.name}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-[#7955C7]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {portal.description}
                </p>
              </div>
              <p className="mt-3 text-[11px] font-medium text-blue-700">{portal.domain}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
