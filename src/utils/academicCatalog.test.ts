import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCurriculumTotals,
  formatAcademicLabel,
  getSubjectsForSelection,
  SCHOOL_CLASSES,
  EDUCATION_BOARDS,
  INTERMEDIATE_YEARS,
} from './academicCatalog';

test('catalog exposes required School classes 6–10, boards, and Intermediate years', () => {
  assert.deepEqual([...SCHOOL_CLASSES], ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10']);
  assert.deepEqual([...EDUCATION_BOARDS], ['CBSE', 'ICSE', 'State Board']);
  assert.deepEqual([...INTERMEDIATE_YEARS], ['First Year', 'Second Year']);
});

test('School CBSE Class 9 returns integrated Science and core subjects', () => {
  const subjects = getSubjectsForSelection({
    institutionType: 'school',
    schoolClass: 'Class 9',
    board: 'CBSE',
  });
  const names = subjects.map((s) => s.name);
  assert.ok(names.includes('Mathematics'));
  assert.ok(names.includes('Science'));
  assert.ok(names.includes('English'));
  assert.ok(names.includes('Social Studies'));
  assert.ok(names.includes('Second Language'));
  assert.ok(names.includes('Information Technology'));
});

test('School ICSE Class 10 splits Physics, Chemistry, and Biology', () => {
  const subjects = getSubjectsForSelection({
    institutionType: 'school',
    schoolClass: 'Class 10',
    board: 'ICSE',
  });
  const names = subjects.map((s) => s.name);
  assert.ok(names.includes('Physics'));
  assert.ok(names.includes('Chemistry'));
  assert.ok(names.includes('Biology'));
  assert.ok(names.includes('Computer Applications'));
  assert.equal(names.includes('Science'), false);
});

test('Intermediate MPC First Year returns Mathematics IA/IB, Physics, Chemistry', () => {
  const subjects = getSubjectsForSelection({
    institutionType: 'intermediate',
    intermediateYear: 'First Year',
    intermediateGroup: 'MPC',
    board: 'State Board',
  });
  const names = subjects.map((s) => s.name);
  assert.deepEqual(names, [
    'Mathematics IA',
    'Mathematics IB',
    'Physics',
    'Chemistry',
    'English',
    'Second Language',
  ]);
});

test('Intermediate BiPC Second Year returns Botany, Zoology, Physics, Chemistry', () => {
  const subjects = getSubjectsForSelection({
    institutionType: 'intermediate',
    intermediateYear: 'Second Year',
    intermediateGroup: 'BiPC',
    board: 'CBSE',
  });
  const names = subjects.map((s) => s.name);
  assert.deepEqual(names, [
    'Botany',
    'Zoology',
    'Physics',
    'Chemistry',
    'English',
    'Second Language',
  ]);
});

test('incomplete selection returns empty subject list', () => {
  assert.equal(getSubjectsForSelection({ institutionType: '' }).length, 0);
  assert.equal(getSubjectsForSelection({ institutionType: 'school' }).length, 0);
  assert.equal(getSubjectsForSelection({ institutionType: 'intermediate', intermediateYear: 'First Year' }).length, 0);
});

test('curriculum totals and academic label formatting work accurately', () => {
  const subjects = getSubjectsForSelection({
    institutionType: 'intermediate',
    intermediateYear: 'Second Year',
    intermediateGroup: 'MPC',
    board: 'State Board',
  });
  const totals = calculateCurriculumTotals(subjects);
  assert.equal(totals.subjectCount, 6);
  assert.equal(totals.labCount, 2);
  assert.ok(totals.totalChapters > 50);
  assert.ok(totals.weeklyHours > 25);

  assert.equal(
    formatAcademicLabel({
      institutionType: 'intermediate',
      intermediateYear: 'Second Year',
      intermediateGroup: 'MPC',
      board: 'State Board',
    }),
    'Intermediate Second Year · MPC · State Board'
  );
  assert.equal(
    formatAcademicLabel({
      institutionType: 'school',
      schoolClass: 'Class 8',
      board: 'CBSE',
    }),
    'Class 8 · CBSE'
  );
});
