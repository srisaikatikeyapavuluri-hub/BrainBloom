import test from 'node:test';
import assert from 'node:assert/strict';
import type { TopicProgressEntry } from '../types/student';
import {
  PROGRESS_CLASS_LEVELS,
  computeProgressSnapshot,
  formatRelativeDays,
  getChaptersAndTopicsForScope,
} from './learningProgress';

test('learning progress covers every class from Class 6 through Class 12 with structured chapters and topics', () => {
  for (const classLevel of PROGRESS_CLASS_LEVELS) {
    const scope = getChaptersAndTopicsForScope({
      classLevel,
      board: 'CBSE',
      intermediateGroup: 'MPC',
    });
    assert.ok(scope.subjects.length >= 5);
    assert.ok(scope.chapters.length >= 16);
    assert.equal(scope.topics.length, scope.chapters.length * 3);
  }
});

test('BiPC scope returns Botany and Zoology chapters accurately', () => {
  const scope = getChaptersAndTopicsForScope({
    classLevel: 'Class 12',
    board: 'State Board',
    intermediateGroup: 'BiPC',
  });
  const names = new Set(scope.subjects.map((s) => s.name));
  assert.ok(names.has('Botany'));
  assert.ok(names.has('Zoology'));
  assert.equal(names.has('Mathematics IIA'), false);
});

test('computeProgressSnapshot calculates chapter %, subject %, completed chapters, recently completed, and revision reminders', () => {
  const scope = getChaptersAndTopicsForScope({
    classLevel: 'Class 10',
    board: 'CBSE',
  });
  const nowMs = Date.parse('2026-12-27T12:00:00.000Z');
  const tenDaysAgo = new Date(nowMs - 10 * 86_400_000).toISOString();
  const today = new Date(nowMs - 3600_000).toISOString();

  const ch1 = scope.chapters[0];
  const progressMap: Record<string, TopicProgressEntry> = {
    [ch1.topics[0].id]: {
      topicId: ch1.topics[0].id,
      subjectId: ch1.subjectId,
      chapterId: ch1.id,
      classLevel: 'Class 10',
      completed: true,
      completedAt: tenDaysAgo,
      lastStudiedAt: tenDaysAgo,
    },
    [ch1.topics[1].id]: {
      topicId: ch1.topics[1].id,
      subjectId: ch1.subjectId,
      chapterId: ch1.id,
      classLevel: 'Class 10',
      completed: true,
      completedAt: today,
      lastStudiedAt: today,
    },
    [ch1.topics[2].id]: {
      topicId: ch1.topics[2].id,
      subjectId: ch1.subjectId,
      chapterId: ch1.id,
      classLevel: 'Class 10',
      completed: true,
      completedAt: today,
      lastStudiedAt: today,
    },
  };

  const snap = computeProgressSnapshot({
    subjects: scope.subjects,
    chapters: scope.chapters,
    topics: scope.topics,
    progressMap,
    revisionDaysThreshold: 7,
    nowMs,
  });

  assert.equal(snap.completedTopics, 3);
  assert.equal(snap.pendingTopics, scope.topics.length - 3);
  assert.equal(snap.completedChapters, 1);
  assert.equal(snap.chapterSummaries[0].percentage, 100);
  assert.equal(snap.chapterSummaries[0].isCompleted, true);
  assert.equal(snap.recentlyCompleted.length, 3);
  assert.equal(snap.revisionReminders.length, 1);
  assert.equal(snap.revisionReminders[0].topic.id, ch1.topics[0].id);
  assert.equal(snap.revisionReminders[0].daysSinceStudied, 10);

  const mathSummary = snap.subjectSummaries.find((s) => s.subjectId === ch1.subjectId);
  assert.ok(mathSummary);
  assert.equal(mathSummary.completedChapters, 1);
  assert.equal(mathSummary.completedTopics, 3);
});

test('formatRelativeDays produces student-friendly labels', () => {
  const nowMs = Date.parse('2026-12-27T12:00:00.000Z');
  assert.equal(formatRelativeDays(new Date(nowMs - 2 * 3600_000).toISOString(), nowMs), 'Today');
  assert.equal(formatRelativeDays(new Date(nowMs - 1 * 86_400_000).toISOString(), nowMs), 'Yesterday');
  assert.equal(formatRelativeDays(new Date(nowMs - 9 * 86_400_000).toISOString(), nowMs), '9 days ago');
});
