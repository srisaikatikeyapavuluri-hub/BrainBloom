import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudentProfilePayload,
  computeSubjectStatus,
  getPasswordStrength,
  mapAuthErrorMessage,
  mapFirestoreErrorMessage,
  validateRegistrationForm,
  validateSignInForm,
} from './validation';

test('validateSignInForm rejects empty and malformed inputs', () => {
  const emptyErrors = validateSignInForm({ email: '', password: '' });
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.password);

  const badEmail = validateSignInForm({ email: 'not-an-email', password: 'secret' });
  assert.ok(badEmail.email);
  assert.equal(badEmail.password, undefined);

  const valid = validateSignInForm({ email: 'ananya@school.edu', password: 'Password1' });
  assert.deepEqual(valid, {});
});

test('validateRegistrationForm enforces school-specific fields when School is chosen', () => {
  const errors = validateRegistrationForm({
    fullName: 'Rohan Kumar',
    email: 'rohan@school.edu',
    password: 'Password123',
    confirmPassword: 'Password123',
    institutionName: 'Sunrise Public School',
    institutionType: 'school',
    board: '',
    schoolClass: '',
    intermediateYear: '',
    intermediateGroup: '',
  });
  assert.ok(errors.board);
  assert.ok(errors.schoolClass);
  assert.equal(errors.intermediateYear, undefined);
  assert.equal(errors.intermediateGroup, undefined);

  const ok = validateRegistrationForm({
    fullName: 'Rohan Kumar',
    email: 'rohan@school.edu',
    password: 'Password123',
    confirmPassword: 'Password123',
    institutionName: 'Sunrise Public School',
    institutionType: 'school',
    board: 'ICSE',
    schoolClass: 'Class 9',
    intermediateYear: '',
    intermediateGroup: '',
  });
  assert.deepEqual(ok, {});
});

test('validateRegistrationForm enforces year, group, and board for Intermediate College', () => {
  const errors = validateRegistrationForm({
    fullName: 'Meera Reddy',
    email: 'meera@college.edu',
    password: 'Password123',
    confirmPassword: 'Password456',
    institutionName: 'Narayana Junior College',
    institutionType: 'intermediate',
    board: 'State Board',
    schoolClass: '',
    intermediateYear: '',
    intermediateGroup: '',
  });
  assert.ok(errors.confirmPassword);
  assert.ok(errors.intermediateYear);
  assert.ok(errors.intermediateGroup);
  assert.equal(errors.schoolClass, undefined);

  const ok = validateRegistrationForm({
    fullName: 'Meera Reddy',
    email: 'meera@college.edu',
    password: 'Password123',
    confirmPassword: 'Password123',
    institutionName: 'Narayana Junior College',
    institutionType: 'intermediate',
    board: 'State Board',
    schoolClass: '',
    intermediateYear: 'Second Year',
    intermediateGroup: 'BiPC',
  });
  assert.deepEqual(ok, {});
});

test('buildStudentProfilePayload excludes password and unused path fields', () => {
  const schoolPayload = buildStudentProfilePayload({
    uid: 'user_abc123',
    email: 'Student@School.EDU',
    values: {
      fullName: '  Aarav Sharma  ',
      institutionName: '  Delhi Public School  ',
      institutionType: 'school',
      board: 'CBSE',
      schoolClass: 'Class 10',
      intermediateYear: 'First Year',
      intermediateGroup: 'MPC',
    },
  });
  assert.equal(schoolPayload.email, 'student@school.edu');
  assert.equal(schoolPayload.fullName, 'Aarav Sharma');
  assert.equal(schoolPayload.institutionName, 'Delhi Public School');
  assert.equal(schoolPayload.schoolClass, 'Class 10');
  assert.equal('intermediateYear' in schoolPayload, false);
  assert.equal('intermediateGroup' in schoolPayload, false);
  assert.equal('password' in schoolPayload, false);
});

test('computeSubjectStatus, password strength, and error mapper behave deterministically', () => {
  assert.equal(computeSubjectStatus(0, 10), 'not_started');
  assert.equal(computeSubjectStatus(4, 10), 'in_progress');
  assert.equal(computeSubjectStatus(10, 10), 'completed');

  assert.equal(getPasswordStrength('').score, 0);
  assert.equal(getPasswordStrength('StrongPass1!').score, 4);

  const disabled = mapAuthErrorMessage({ code: 'auth/operation-not-allowed' });
  assert.equal(disabled.isProviderDisabled, true);
  assert.ok(disabled.message.includes('Firebase Console'));

  const permissionErr = mapFirestoreErrorMessage(
    new Error(JSON.stringify({ error: 'Missing or insufficient permissions.', operationType: 'create', path: 'students/u1' }))
  );
  assert.equal(permissionErr.isPermissionError, true);
  assert.ok(permissionErr.message.includes('permission'));

  const quotaErr = mapFirestoreErrorMessage(
    new Error(JSON.stringify({ error: "Quota exceeded for quota metric 'Free daily write units per project (free tier database)'" })),
    'https://console.firebase.google.com/project/demo/firestore/databases/db1/data?openUpgradeDialog=true'
  );
  assert.equal(quotaErr.isQuotaError, true);
  assert.ok(quotaErr.actionUrl?.includes('openUpgradeDialog=true'));

  const offlineErr = mapFirestoreErrorMessage(new Error('Failed to get document because the client is offline.'));
  assert.ok(offlineErr.message.includes('internet connection'));
});
