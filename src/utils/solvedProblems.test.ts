import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROBLEM_CLASS_LEVELS,
  computeSolvedStats,
  filterSolvedProblems,
  getSolvedProblemsForScope,
  groupProblemsByTopic,
} from './solvedProblemsCatalog';

test('solved problems cover every class from Class 6 through Class 12 with Easy, Medium, and Difficult items', () => {
  for (const classLevel of PROBLEM_CLASS_LEVELS) {
    const problems = getSolvedProblemsForScope({
      classLevel,
      board: 'CBSE',
      intermediateGroup: 'MPC',
    });
    assert.ok(problems.length >= 10, `Expected sufficient problems for ${classLevel}`);
    const difficulties = new Set(problems.map((p) => p.difficulty));
    assert.ok(difficulties.has('Easy'), `${classLevel} missing Easy`);
    assert.ok(difficulties.has('Medium'), `${classLevel} missing Medium`);
    assert.ok(difficulties.has('Difficult'), `${classLevel} missing Difficult`);
    for (const p of problems) {
      assert.ok(p.steps.length >= 2, `Problem ${p.id} should have step-by-step solution`);
      assert.ok(p.formulas.length >= 1, `Problem ${p.id} should explain formulas or framework`);
      assert.ok(p.additionalPractice.length >= 1, `Problem ${p.id} should include follow-up practice`);
    }
  }
});

test('Class 10 includes real mathematical and science numerical problems', () => {
  const problems = getSolvedProblemsForScope({ classLevel: 'Class 10', board: 'CBSE' });
  const mathSolved = problems.filter((p) => p.kind === 'math');
  const sciNumericals = problems.filter((p) => p.kind === 'science_numerical');
  assert.ok(mathSolved.length >= 6, 'Expected multiple math solved problems');
  assert.ok(sciNumericals.length >= 4, 'Expected multiple science numerical problems');
  assert.ok(problems.some((p) => p.question.includes('2x² + kx + 3 = 0')));
  assert.ok(problems.some((p) => p.question.includes('12 Ω')));
});

test('BiPC Intermediate scope includes Botany and Zoology solved problems without MPC math', () => {
  const bipc = getSolvedProblemsForScope({
    classLevel: 'Class 12',
    board: 'State Board',
    intermediateGroup: 'BiPC',
  });
  const subjects = new Set(bipc.map((p) => p.subjectName));
  assert.ok(subjects.has('Botany'));
  assert.ok(subjects.has('Zoology'));
  assert.equal(subjects.has('Mathematics IIA'), false);
});

test('search, subject, chapter, difficulty, and bookmark filtering work accurately', () => {
  const problems = getSolvedProblemsForScope({ classLevel: 'Class 10', board: 'CBSE' });
  const ohm = filterSolvedProblems({ problems, query: 'ohm' });
  assert.ok(ohm.length >= 1);
  assert.ok(ohm.some((p) => p.topic.includes('Ohm')));

  const mediumOnly = filterSolvedProblems({ problems, difficulty: 'Medium' });
  assert.ok(mediumOnly.length > 0 && mediumOnly.every((p) => p.difficulty === 'Medium'));

  const firstId = problems[0].id;
  const bookmarked = filterSolvedProblems({
    problems,
    bookmarkedOnly: true,
    bookmarkedIds: new Set([firstId]),
  });
  assert.equal(bookmarked.length, 1);
  assert.equal(bookmarked[0].id, firstId);
});

test('topic grouping and stats calculation produce exact counts', () => {
  const problems = getSolvedProblemsForScope({ classLevel: 'Class 10', board: 'CBSE' });
  const grouped = groupProblemsByTopic(problems);
  const sumItems = grouped.reduce((acc, g) => acc + g.items.length, 0);
  assert.equal(sumItems, problems.length);

  const stats = computeSolvedStats(problems, new Set([problems[0].id, problems[1].id]));
  assert.equal(stats.total, problems.length);
  assert.equal(stats.easy + stats.medium + stats.difficult, problems.length);
  assert.equal(stats.bookmarkedInScope, 2);
});
