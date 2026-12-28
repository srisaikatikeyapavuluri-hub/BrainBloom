import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BellRing,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  fetchTopicProgressMap,
  saveTopicProgressEntry,
} from '../services/studentService';
import type {
  ClassLevel,
  CurriculumTopic,
  EducationBoard,
  IntermediateGroup,
  StudentProfile,
  TopicProgressEntry,
} from '../types/student';
import { EDUCATION_BOARDS, INTERMEDIATE_GROUPS } from '../utils/academicCatalog';
import {
  PROGRESS_CLASS_LEVELS,
  REVISION_REMINDER_DAYS,
  computeProgressSnapshot,
  formatRelativeDays,
  getChaptersAndTopicsForScope,
} from '../utils/learningProgress';

interface LearningProgressViewProps {
  user: User | null;
  profile: StudentProfile | null;
  onGoToDashboard: () => void;
  onGoToRegister: () => void;
  onRevisitResources: (subjectId?: string) => void;
  onRevisitTests: () => void;
  onRevisitSolved: () => void;
}

const LOCAL_STORAGE_KEY = 'brightclass_topic_progress_v1';

function readLocalProgress(): Record<string, TopicProgressEntry> {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, TopicProgressEntry>) : {};
  } catch {
    return {};
  }
}

function writeLocalProgress(map: Record<string, TopicProgressEntry>): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues
  }
}

function deriveInitialClass(profile: StudentProfile | null): ClassLevel {
  if (!profile) return 'Class 10';
  if (profile.institutionType === 'intermediate') {
    return profile.intermediateYear === 'Second Year' ? 'Class 12' : 'Class 11';
  }
  return profile.schoolClass || 'Class 10';
}

export function LearningProgressView({
  user,
  profile,
  onGoToDashboard,
  onGoToRegister,
  onRevisitResources,
  onRevisitTests,
  onRevisitSolved,
}: LearningProgressViewProps) {
  const [classLevel, setClassLevel] = useState<ClassLevel>(() => deriveInitialClass(profile));
  const [board, setBoard] = useState<EducationBoard>(() => profile?.board || 'CBSE');
  const [group, setGroup] = useState<IntermediateGroup>(() => profile?.intermediateGroup || 'MPC');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending'>('all');

  const [progressMap, setProgressMap] = useState<Record<string, TopicProgressEntry>>(() =>
    readLocalProgress()
  );
  const [syncNotice, setSyncNotice] = useState<string>('');
  const [loadingCloud, setLoadingCloud] = useState(false);

  const isIntermediate = classLevel === 'Class 11' || classLevel === 'Class 12';

  const { subjects, chapters, topics } = useMemo(
    () =>
      getChaptersAndTopicsForScope({
        classLevel,
        board,
        intermediateGroup: isIntermediate ? group : undefined,
      }),
    [classLevel, board, isIntermediate, group]
  );

  // Sync with Firestore when signed in
  useEffect(() => {
    let active = true;
    if (!user) {
      setProgressMap(readLocalProgress());
      setLoadingCloud(false);
      return;
    }

    const loadCloud = async () => {
      setLoadingCloud(true);
      try {
        const cloudMap = await fetchTopicProgressMap(user.uid);
        if (!active) return;
        setProgressMap(cloudMap);
        writeLocalProgress(cloudMap);
      } catch {
        if (active) setProgressMap(readLocalProgress());
      } finally {
        if (active) setLoadingCloud(false);
      }
    };

    void loadCloud();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (selectedSubjectId !== 'all' && !subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId('all');
    }
  }, [subjects, selectedSubjectId]);

  const snapshot = useMemo(
    () =>
      computeProgressSnapshot({
        subjects,
        chapters,
        topics,
        progressMap,
        revisionDaysThreshold: REVISION_REMINDER_DAYS,
      }),
    [subjects, chapters, topics, progressMap]
  );

  const filteredChapters = useMemo(() => {
    return snapshot.chapterSummaries.filter((ch) => {
      if (selectedSubjectId !== 'all' && ch.subjectId !== selectedSubjectId) return false;
      if (statusFilter === 'completed') return ch.completedCount > 0;
      if (statusFilter === 'pending') return ch.completedCount < ch.totalCount;
      return true;
    });
  }, [snapshot.chapterSummaries, selectedSubjectId, statusFilter]);

  const persistEntry = async (entry: TopicProgressEntry, notice: string) => {
    setProgressMap((prev) => {
      const next = { ...prev, [entry.topicId]: entry };
      writeLocalProgress(next);
      return next;
    });
    setSyncNotice(notice);

    if (user) {
      try {
        await saveTopicProgressEntry({ uid: user.uid, entry });
      } catch {
        setSyncNotice('Saved on this device. Will retry cloud sync when online.');
      }
    }
  };

  const handleToggleTopic = async (topic: CurriculumTopic) => {
    const existing = progressMap[topic.id];
    const nextCompleted = !existing?.completed;
    const nowIso = new Date().toISOString();

    const entry: TopicProgressEntry = {
      topicId: topic.id,
      subjectId: topic.subjectId,
      chapterId: topic.chapterId,
      classLevel: topic.classLevel,
      completed: nextCompleted,
      completedAt: nextCompleted ? nowIso : null,
      lastStudiedAt: nowIso,
    };

    await persistEntry(
      entry,
      nextCompleted
        ? user
          ? `Marked "${topic.title}" complete · Synced to your account`
          : `Marked "${topic.title}" complete · Auto-saved on this device`
        : `Moved "${topic.title}" back to pending`
    );
  };

  const handleMarkChapterComplete = async (chapterId: string, markDone: boolean) => {
    const chapter = chapters.find((c) => c.id === chapterId);
    if (!chapter) return;
    const nowIso = new Date().toISOString();

    const nextEntries: TopicProgressEntry[] = chapter.topics.map((tp) => ({
      topicId: tp.id,
      subjectId: tp.subjectId,
      chapterId: tp.chapterId,
      classLevel: tp.classLevel,
      completed: markDone,
      completedAt: markDone ? nowIso : null,
      lastStudiedAt: nowIso,
    }));

    setProgressMap((prev) => {
      const next = { ...prev };
      for (const e of nextEntries) next[e.topicId] = e;
      writeLocalProgress(next);
      return next;
    });

    setSyncNotice(
      markDone
        ? user
          ? `Completed "${chapter.title}" · Synced to your account`
          : `Completed "${chapter.title}" · Auto-saved on this device`
        : `Reset "${chapter.title}" to pending`
    );

    if (user) {
      try {
        await Promise.all(nextEntries.map((entry) => saveTopicProgressEntry({ uid: user.uid, entry })));
      } catch {
        setSyncNotice('Saved on this device. Will retry cloud sync when online.');
      }
    }
  };

  const handleMarkRevised = async (topic: CurriculumTopic) => {
    const existing = progressMap[topic.id];
    const nowIso = new Date().toISOString();
    const entry: TopicProgressEntry = {
      topicId: topic.id,
      subjectId: topic.subjectId,
      chapterId: topic.chapterId,
      classLevel: topic.classLevel,
      completed: true,
      completedAt: existing?.completedAt || nowIso,
      lastStudiedAt: nowIso,
    };

    await persistEntry(
      entry,
      user
        ? `Marked "${topic.title}" revised today · Synced`
        : `Marked "${topic.title}" revised today`
    );
  };

  const donutData = [
    { name: 'Completed', value: snapshot.completedTopics, color: '#7955C7' },
    {
      name: 'Pending',
      value: Math.max(0, snapshot.pendingTopics),
      color: '#E3E7F7',
    },
  ];
  const hasAnyTopics = snapshot.totalTopics > 0;
  const chartBarData = snapshot.subjectSummaries.map((s) => ({
    name: s.shortName,
    fullName: s.subjectName,
    percent: s.percentage,
    completed: s.completedTopics,
    total: s.totalTopics,
  }));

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
            Completed Topics &amp; Learning Progress
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Mark topics as completed, compare chapter-wise percentages, revisit past chapters, and stay on top of revision reminders automatically.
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
              Sync Progress to Account
            </button>
          )}
        </div>
      </div>

      {/* Auto-save feedback banner */}
      {syncNotice && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{syncNotice}</span>
        </div>
      )}

      {/* 4-Column Summary Strip */}
      <section
        aria-label="Overall learning progress summary"
        className="mt-6 grid grid-cols-2 divide-y divide-[#E3E7F7] overflow-hidden rounded-2xl border border-[#DCE1F7] bg-white shadow-card sm:grid-cols-4 sm:divide-y-0 sm:divide-x"
      >
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Completed Chapters</p>
          <p className="mt-1 text-2xl font-bold text-[#183B73] tabular-nums">
            {snapshot.completedChapters}{' '}
            <span className="text-base font-medium text-slate-400">/ {snapshot.totalChapters}</span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500">All topics finished</p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Topics Completed</p>
          <p className="mt-1 text-2xl font-bold text-[#5E3FA6] tabular-nums">
            {snapshot.completedTopics}{' '}
            <span className="text-base font-medium text-slate-400">/ {snapshot.totalTopics}</span>
          </p>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {snapshot.pendingTopics} pending
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Overall Progress</p>
          <p className="mt-1 text-2xl font-bold text-[#3159C9] tabular-nums">
            {snapshot.overallPercent}%
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {user ? 'Synced to account' : 'Saved on this device'}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Revision Reminders</p>
          <p
            className={`mt-1 text-2xl font-bold tabular-nums ${
              snapshot.revisionReminders.length > 0 ? 'text-[#7955C7]' : 'text-[#183B73]'
            }`}
          >
            {snapshot.revisionReminders.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">Not studied in 7+ days</p>
        </div>
      </section>

      {/* Class, Board & Group Selector */}
      <section
        aria-label="Select class and board"
        className="mt-5 rounded-2xl border border-[#DCE1F7] bg-white p-4 shadow-card sm:p-5"
      >
        <p className="text-xs font-semibold text-slate-600">Select Class (6–12)</p>
        <div
          role="tablist"
          aria-label="Classes 6 to 12"
          className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7"
        >
          {PROGRESS_CLASS_LEVELS.map((lvl) => {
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

        <div
          className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${
            isIntermediate ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
          }`}
        >
          <div>
            <label htmlFor="progress-board" className="block text-xs font-semibold text-slate-600">
              Education Board
            </label>
            <select
              id="progress-board"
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
              <label htmlFor="progress-group" className="block text-xs font-semibold text-slate-600">
                Intermediate Group
              </label>
              <select
                id="progress-group"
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
            <label htmlFor="progress-subject" className="block text-xs font-semibold text-slate-600">
              Filter by Subject
            </label>
            <select
              id="progress-subject"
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

      {/* Analytics Charts Grid */}
      <section aria-label="Progress charts" className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Subject-wise Bar Chart */}
        <div className="rounded-2xl border border-[#DCE1F7] bg-white p-5 shadow-card sm:p-6 lg:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#183B73]">Subject-wise Progress</h2>
              <p className="text-xs text-slate-500">Completion percentage across every subject</p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">0–100%</span>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartBarData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E3E7F7" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#1E293B', fontSize: 12 }}
                  axisLine={{ stroke: '#DCE1F7' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#E9E9FF' }}
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#C5C2F7',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { completed?: number; total?: number; fullName?: string } }) => [
                    `${String(value)}% (${props.payload?.completed ?? 0}/${props.payload?.total ?? 0} topics)`,
                    props.payload?.fullName || 'Progress',
                  ]}
                />
                <Bar dataKey="percent" fill="#3159C9" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Completed vs Pending Donut Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DCE1F7] bg-white p-5 shadow-card sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#183B73]">Completed vs Pending</h2>
            <p className="text-xs text-slate-500">Total topic completion balance</p>
          </div>

          <div className="relative mx-auto mt-3 h-48 w-full max-w-[220px]">
            {hasAnyTopics && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={80}
                    startAngle={90}
                    endAngle={-270}
                    strokeWidth={0}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      borderColor: '#CBD5E1',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">
                {snapshot.overallPercent}%
              </span>
              <span className="text-[11px] font-medium text-slate-500">Complete</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#7955C7] shrink-0" aria-hidden="true" />
              <span className="text-slate-600">
                Completed:{' '}
                <strong className="text-[#183B73] tabular-nums">{snapshot.completedTopics}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E3E7F7] shrink-0" aria-hidden="true" />
              <span className="text-slate-600">
                Pending:{' '}
                <strong className="text-[#183B73] tabular-nums">{snapshot.pendingTopics}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Revision Reminders & Recently Completed Row */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Revision Reminders */}
        <div className="rounded-2xl border border-[#C5C2F7] bg-[#E9E9FF]/50 p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#7955C7]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#183B73]">Revision Reminders</h2>
            </div>
            <span className="text-xs font-semibold text-[#5E3FA6] tabular-nums">
              {snapshot.revisionReminders.length} due
            </span>
          </div>
          <p className="mt-1 text-xs text-[#1E293B]/75">
            Completed topics not studied in {REVISION_REMINDER_DAYS}+ days appear here so nothing is forgotten.
          </p>

          {snapshot.revisionReminders.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#C5C2F7]/70 bg-white/90 p-4 text-xs text-slate-600">
              You are all caught up! No completed topics are overdue for revision right now.
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {snapshot.revisionReminders.slice(0, 5).map((item) => (
                <li
                  key={item.topic.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#C5C2F7] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#183B73] truncate">
                      {item.topic.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.topic.subjectName} · {item.topic.chapterTitle} ·{' '}
                      <span className="font-semibold text-[#5E3FA6] tabular-nums">
                        {item.daysSinceStudied} days ago
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRevisitResources(item.topic.subjectId)}
                      className="min-h-[32px] rounded-lg border border-[#DCE1F7] bg-[#F3F5FF] px-2.5 text-xs font-semibold text-[#183B73] hover:border-[#7955C7]"
                    >
                      Revisit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkRevised(item.topic)}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#7955C7] px-2.5 text-xs font-semibold text-white hover:bg-[#5E3FA6]"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Mark Revised</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recently Completed Topics */}
        <div className="rounded-2xl border border-[#DCE1F7] bg-white p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#3159C9]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#183B73]">Recently Completed Topics</h2>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              Latest {snapshot.recentlyCompleted.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Jump straight back into any chapter you finished recently.
          </p>

          {snapshot.recentlyCompleted.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              Mark any topic below as completed to see your recent study timeline here.
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {snapshot.recentlyCompleted.slice(0, 5).map((item) => (
                <li
                  key={item.topic.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {item.topic.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {item.topic.subjectName} · {item.topic.chapterTitle} ·{' '}
                        {formatRelativeDays(item.entry.completedAt)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRevisitResources(item.topic.subjectId)}
                    className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Revisit</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Subject-wise Visual Progress Bars */}
      <section aria-label="Subject progress bars" className="mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-[#183B73]">Subjects Progress</h2>
          <p className="text-xs text-slate-500">Click any subject card to focus on its chapters below.</p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.subjectSummaries.map((sub) => {
            const isSelected = selectedSubjectId === sub.subjectId;
            return (
              <button
                key={sub.subjectId}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedSubjectId((prev) => (prev === sub.subjectId ? 'all' : sub.subjectId))
                }
                className={`flex flex-col rounded-xl border p-5 text-left shadow-card transition-colors ${
                  isSelected
                    ? 'border-[#7955C7] bg-[#E9E9FF]/50 ring-1 ring-[#7955C7]'
                    : 'border-[#DCE1F7] bg-white hover:border-[#7955C7]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#5E3FA6]">{sub.code}</span>
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      sub.percentage === 100 ? 'text-[#5E3FA6]' : 'text-[#3159C9]'
                    }`}
                  >
                    {sub.percentage}%
                  </span>
                </div>
                <p className="mt-1 text-base font-bold text-[#183B73]">{sub.subjectName}</p>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E9E9FF]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      sub.percentage === 100 ? 'bg-[#7955C7]' : 'bg-[#3159C9]'
                    }`}
                    style={{ width: `${sub.percentage}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
                  {sub.completedChapters}/{sub.totalChapters} chapters · {sub.completedTopics}/
                  {sub.totalTopics} topics completed
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Chapter-wise & Topic-wise Checklist */}
      <section aria-label="Chapters and topics tracker" className="mt-8">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#183B73]">Chapters &amp; Topics Tracker</h2>
            <p className="text-xs text-slate-500">
              {loadingCloud
                ? 'Loading synced progress...'
                : 'Check off topics as you finish them—progress saves automatically.'}
            </p>
          </div>

          <div role="tablist" aria-label="Filter topics by status" className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${snapshot.totalTopics})` },
                { id: 'completed', label: `Completed (${snapshot.completedTopics})` },
                { id: 'pending', label: `Pending (${snapshot.pendingTopics})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'border-blue-700 bg-blue-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredChapters.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <BookOpen className="mx-auto h-7 w-7 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-bold text-slate-900">
              {statusFilter === 'completed'
                ? 'No completed topics yet'
                : 'Every topic in this filter is completed!'}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {statusFilter === 'completed'
                ? 'Switch to All Topics and check off what you have finished studying.'
                : 'Switch tabs or explore another subject to keep your streak going.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSelectedSubjectId('all');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-blue-200 bg-blue-50 px-4 text-xs font-semibold text-blue-800 hover:bg-blue-100"
            >
              Show All Chapters
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredChapters.map((chapter) => {
              const visibleTopics = chapter.topics.filter((tp) => {
                const done = Boolean(progressMap[tp.id]?.completed);
                if (statusFilter === 'completed') return done;
                if (statusFilter === 'pending') return !done;
                return true;
              });

              return (
                <article
                  key={chapter.chapterId}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-card transition-colors ${
                    chapter.isCompleted ? 'border-[#C5C2F7]' : 'border-[#DCE1F7]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#5E3FA6]">
                          {chapter.subjectName} · Chapter {chapter.chapterNumber}
                        </p>
                        <h3 className="mt-0.5 text-lg font-bold text-[#183B73]">
                          {chapter.chapterTitle}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold tabular-nums ${
                          chapter.isCompleted
                            ? 'border-[#C5C2F7] bg-[#E9E9FF] text-[#4A3087]'
                            : 'border-[#DCE1F7] bg-[#F3F5FF] text-[#183B73]'
                        }`}
                      >
                        {chapter.percentage}%
                      </span>
                    </div>

                    {/* Chapter progress bar */}
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E9E9FF]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            chapter.isCompleted ? 'bg-[#7955C7]' : 'bg-[#3159C9]'
                          }`}
                          style={{ width: `${chapter.percentage}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                        {chapter.completedCount}/{chapter.totalCount}
                      </span>
                    </div>

                    {/* Topic checklist */}
                    <ul className="mt-4 space-y-2">
                      {visibleTopics.map((topic) => {
                        const entry = progressMap[topic.id];
                        const isDone = Boolean(entry?.completed);
                        return (
                          <li key={topic.id}>
                            <button
                              type="button"
                              aria-pressed={isDone}
                              onClick={() => handleToggleTopic(topic)}
                              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                                isDone
                                  ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950 hover:bg-emerald-50'
                                  : 'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-blue-300 hover:bg-blue-50/30'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                {isDone ? (
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0 text-emerald-600"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Circle
                                    className="h-4 w-4 shrink-0 text-slate-400"
                                    aria-hidden="true"
                                  />
                                )}
                                <span
                                  className={`text-sm font-medium truncate ${
                                    isDone ? 'text-emerald-950' : 'text-slate-800'
                                  }`}
                                >
                                  {topic.title}
                                </span>
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 shrink-0 tabular-nums">
                                {isDone
                                  ? formatRelativeDays(entry?.completedAt ?? null)
                                  : `${topic.estimatedMinutes} min`}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Chapter Footer Actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => handleMarkChapterComplete(chapter.chapterId, !chapter.isCompleted)}
                      className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        chapter.isCompleted
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100'
                      }`}
                    >
                      {chapter.isCompleted ? 'Reset Chapter' : 'Mark Chapter Done'}
                    </button>

                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => onRevisitResources(chapter.subjectId)}
                        className="min-h-[34px] rounded-lg px-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        Resources
                      </button>
                      <button
                        type="button"
                        onClick={onRevisitSolved}
                        className="min-h-[34px] rounded-lg px-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        Solved
                      </button>
                      <button
                        type="button"
                        onClick={onRevisitTests}
                        className="min-h-[34px] rounded-lg px-2.5 text-blue-700 hover:bg-blue-50"
                      >
                        Test
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
