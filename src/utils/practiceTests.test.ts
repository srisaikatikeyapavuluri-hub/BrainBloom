import assert from 'node:assert/strict';
import test from 'node:test';
import type { ClassLevel } from '../types/student.ts';
import { getPracticeTestsForScope } from './practiceTestsCatalog.ts';
import {
  buildRevisionTest,
  computeTestStats,
  formatTimerSeconds,
  getPerformanceBand,
  gradeTestAttempt,
  isBlankAnswerCorrect,
  normalizeBlankAnswer,
} from './testGrading.ts';

test('practice tests cover every class from Class 6 through Class 12 with mixed question types', () => {
  const classes: ClassLevel[] = [
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10',
    'Class 11',
    'Class 12',
  ];

  for (const classLevel of classes) {
    const data = getPracticeTestsForScope({
      classLevel,
      board: 'CBSE',
      intermediateGroup: classLevel === 'Class 11' || classLevel === 'Class 12' ? 'MPC' : undefined,
    });
    assert.ok(data.subjects.length >= 5, `${classLevel} should have at least 5 subjects`);
    assert.ok(data.chapterTests.length >= 15, `${classLevel} should have chapter tests`);
    assert.ok(data.timedSubjectTests.length >= 5, `${classLevel} should have timed subject tests`);

    for (const testDef of data.chapterTests) {
      const types = new Set(testDef.questions.map((q) => q.type));
      assert.ok(types.has('mcq'), `${testDef.title} should include MCQ`);
      assert.ok(types.has('true_false'), `${testDef.title} should include True/False`);
      assert.ok(types.has('fill_blank'), `${testDef.title} should include Fill in the Blank`);
      for (const q of testDef.questions) {
        assert.ok(q.explanation.length > 10, `${q.id} must have a clear explanation`);
      }
    }
  }
});

test('BiPC Intermediate scope returns Botany and Zoology tests cleanly', () => {
  const data = getPracticeTestsForScope({
    classLevel: 'Class 12',
    board: 'State Board',
    intermediateGroup: 'BiPC',
  });
  const names = data.subjects.map((s) => s.name);
  assert.ok(names.includes('Botany'));
  assert.ok(names.includes('Zoology'));
  assert.ok(!names.includes('Mathematics IIA'));
});

test('fill-in-the-blank normalization and matching handle case, spacing, and punctuation', () => {
  assert.equal(normalizeBlankAnswer('  Discriminant.  '), 'discriminant');
  assert.equal(isBlankAnswerCorrect('  DISCRIMINANT! ', ['discriminant']), true);
  assert.equal(isBlankAnswerCorrect('ONE', ['1', 'one']), true);
  assert.equal(isBlankAnswerCorrect('wrong answer', ['discriminant']), false);
  assert.equal(isBlankAnswerCorrect('   ', ['discriminant']), false);
});

test('gradeTestAttempt scores MCQ, True/False, Fill-in-Blank, and unanswered items accurately', () => {
  const data = getPracticeTestsForScope({ classLevel: 'Class 10', board: 'CBSE' });
  const quadTest = data.chapterTests.find((t) => t.chapterTitle === 'Quadratic Equations');
  assert.ok(quadTest);

  const answers: Record<string, number | boolean | string> = {};
  const qs = quadTest.questions;
  // Q1 MCQ right, Q2 MCQ wrong, Q3 MCQ unanswered, Q4 T/F right, Q5 T/F right, Q6 fill_blank right
  answers[qs[0].id] = qs[0].correctOptionIndex!;
  answers[qs[1].id] = 0; // wrong (correct is 1)
  // qs[2] intentionally unanswered
  answers[qs[3].id] = qs[3].correctBoolean!;
  answers[qs[4].id] = qs[4].correctBoolean!;
  answers[qs[5].id] = '  Discriminant. ';

  const summary = gradeTestAttempt(qs, answers);
  assert.equal(summary.totalQuestions, 6);
  assert.equal(summary.correctCount, 4);
  assert.equal(summary.incorrectCount, 1);
  assert.equal(summary.unansweredCount, 1);
  assert.equal(summary.percentage, 67);
  assert.equal(summary.passed, true);
  assert.equal(summary.results[2].studentAnswerLabel, 'No answer');
  assert.equal(summary.results[5].isCorrect, true);
});

test('formatTimerSeconds, getPerformanceBand, buildRevisionTest, and computeTestStats work cleanly', () => {
  assert.equal(formatTimerSeconds(305), '05:05');
  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(-12), '00:00');

  assert.equal(getPerformanceBand(90).tone, 'emerald');
  assert.equal(getPerformanceBand(70).tone, 'blue');
  assert.equal(getPerformanceBand(40).tone, 'amber');

  const data = getPracticeTestsForScope({ classLevel: 'Class 10', board: 'CBSE' });
  const rev = buildRevisionTest({
    id: 'rev-1',
    title: 'Completed Chapters Revision',
    classLevel: 'Class 10',
    board: 'CBSE',
    chapterTests: data.chapterTests.slice(0, 3),
    maxQuestions: 8,
  });
  assert.ok(rev);
  assert.equal(rev.kind, 'revision');
  assert.equal(rev.questions.length, 8);
  assert.equal(rev.isTimerRequired, true);

  const stats = computeTestStats([
    {
      id: 'a1',
      testId: 't1',
      testTitle: 'Test 1',
      kind: 'chapter',
      classLevel: 'Class 10',
      board: 'CBSE',
      subjectId: 'math-10',
      subjectName: 'Mathematics',
      chapterTitle: 'Quadratic Equations',
      score: 5,
      totalQuestions: 6,
      percentage: 83,
      timeTakenSeconds: 180,
      timedMode: false,
      completedAt: '2026-12-27T00:00:00.000Z',
    },
    {
      id: 'a2',
      testId: 't2',
      testTitle: 'Test 2',
      kind: 'subject_timed',
      classLevel: 'Class 10',
      board: 'CBSE',
      subjectId: 'science-10',
      subjectName: 'Science',
      chapterTitle: 'All Science Chapters',
      score: 7,
      totalQuestions: 10,
      percentage: 70,
      timeTakenSeconds: 420,
      timedMode: true,
      completedAt: '2026-12-27T01:00:00.000Z',
    },
  ]);

  assert.equal(stats.completedTests, 2);
  assert.equal(stats.averageScore, 77);
  assert.equal(stats.bestScore, 83);
  assert.equal(stats.totalQuestionsAnswered, 16);
  assert.equal(stats.passedCount, 2);
  assert.equal(stats.bySubject.length, 2);
});
