import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ProfileCompletionValues,
  SolvedProblem,
  StudentProfile,
  SubjectProgress,
  TestAttemptRecord,
  TopicProgressEntry,
} from '../types/student';
import {
  buildStudentProfilePayload,
  computeSubjectStatus,
  sanitizeStudyGoal,
} from '../utils/validation';

export async function fetchStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `students/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'students', uid));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createStudentProfile(params: {
  uid: string;
  email: string;
  values: ProfileCompletionValues;
}): Promise<StudentProfile> {
  const path = `students/${params.uid}`;
  const docRef = doc(db, 'students', params.uid);
  const payload = buildStudentProfilePayload(params);
  let operation = OperationType.GET;
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      operation = OperationType.UPDATE;
      const existingData = existingSnap.data() as Partial<StudentProfile>;
      const updateData: Record<string, unknown> = {
        fullName: payload.fullName,
        institutionName: payload.institutionName,
        institutionType: payload.institutionType,
        board: payload.board,
        updatedAt: serverTimestamp(),
      };

      if (payload.institutionType === 'school') {
        updateData.schoolClass = payload.schoolClass;
        updateData.intermediateYear = deleteField();
        updateData.intermediateGroup = deleteField();
      } else {
        updateData.intermediateYear = payload.intermediateYear;
        updateData.intermediateGroup = payload.intermediateGroup;
        updateData.schoolClass = deleteField();
      }

      await updateDoc(docRef, updateData);
      return {
        ...payload,
        email: existingData.email || payload.email,
        createdAt: existingData.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    operation = OperationType.CREATE;
    await setDoc(docRef, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, operation, path);
  }
}

export async function updateStudentProfile(params: {
  uid: string;
  email: string;
  values: ProfileCompletionValues;
  previousInstitutionType: 'school' | 'intermediate';
}): Promise<StudentProfile> {
  const path = `students/${params.uid}`;
  const payload = buildStudentProfilePayload({
    uid: params.uid,
    email: params.email,
    values: params.values,
  });

  const updateData: Record<string, unknown> = {
    fullName: payload.fullName,
    institutionName: payload.institutionName,
    institutionType: payload.institutionType,
    board: payload.board,
    updatedAt: serverTimestamp(),
  };

  if (payload.institutionType === 'school') {
    updateData.schoolClass = payload.schoolClass;
    updateData.intermediateYear = deleteField();
    updateData.intermediateGroup = deleteField();
  } else {
    updateData.intermediateYear = payload.intermediateYear;
    updateData.intermediateGroup = payload.intermediateGroup;
    updateData.schoolClass = deleteField();
  }

  try {
    await updateDoc(doc(db, 'students', params.uid), updateData);
    return {
      ...payload,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSubjectProgressMap(
  uid: string
): Promise<Record<string, SubjectProgress>> {
  const path = `students/${uid}/subjectProgress`;
  try {
    const q = query(
      collection(db, 'students', uid, 'subjectProgress'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const result: Record<string, SubjectProgress> = {};
    snapshot.forEach((item) => {
      const data = item.data() as SubjectProgress;
      result[data.subjectId] = data;
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSubjectProgress(params: {
  uid: string;
  subjectId: string;
  subjectName: string;
  completedChapters: number;
  totalChapters: number;
  studyGoal?: string;
}): Promise<SubjectProgress> {
  const clampedCompleted = Math.max(0, Math.min(params.totalChapters, Math.round(params.completedChapters)));
  const cleanGoal = sanitizeStudyGoal(params.studyGoal ?? '');
  const status = computeSubjectStatus(clampedCompleted, params.totalChapters);
  const path = `students/${params.uid}/subjectProgress/${params.subjectId}`;

  const docData = {
    ownerId: params.uid,
    subjectId: params.subjectId,
    subjectName: params.subjectName.trim().slice(0, 80),
    completedChapters: clampedCompleted,
    totalChapters: params.totalChapters,
    status,
    studyGoal: cleanGoal,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'students', params.uid, 'subjectProgress', params.subjectId), docData);
    return {
      ...docData,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchTestAttempts(uid: string): Promise<TestAttemptRecord[]> {
  const path = `students/${uid}/testAttempts`;
  try {
    const q = query(
      collection(db, 'students', uid, 'testAttempts'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snapshot = await getDocs(q);
    const items: TestAttemptRecord[] = [];
    snapshot.forEach((snap) => {
      const data = snap.data() as Record<string, unknown>;
      const rawDate = data.completedAt as { toDate?: () => Date } | string | undefined;
      const iso =
        rawDate && typeof rawDate === 'object' && typeof rawDate.toDate === 'function'
          ? rawDate.toDate().toISOString()
          : typeof rawDate === 'string'
            ? rawDate
            : new Date().toISOString();

      items.push({
        id: String(data.attemptId || snap.id),
        ownerId: String(data.ownerId || uid),
        testId: String(data.testId || ''),
        testTitle: String(data.testTitle || 'Practice Test'),
        kind: (data.kind as TestAttemptRecord['kind']) || 'chapter',
        classLevel: data.classLevel as TestAttemptRecord['classLevel'],
        board: data.board as TestAttemptRecord['board'],
        subjectId: String(data.subjectId || ''),
        subjectName: String(data.subjectName || ''),
        chapterTitle: String(data.chapterTitle || ''),
        score: Number(data.score || 0),
        totalQuestions: Number(data.totalQuestions || 1),
        percentage: Number(data.percentage || 0),
        timeTakenSeconds: Number(data.timeTakenSeconds || 0),
        timedMode: Boolean(data.timedMode),
        completedAt: iso,
      });
    });

    items.sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTestAttempt(params: {
  uid: string;
  attempt: Omit<TestAttemptRecord, 'ownerId' | 'completedAt'>;
}): Promise<TestAttemptRecord> {
  const safeId = params.attempt.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `students/${params.uid}/testAttempts/${safeId}`;
  const docData = {
    ownerId: params.uid,
    attemptId: safeId,
    testId: params.attempt.testId.slice(0, 128),
    testTitle: params.attempt.testTitle.trim().slice(0, 160),
    kind: params.attempt.kind,
    classLevel: params.attempt.classLevel,
    board: params.attempt.board,
    subjectId: params.attempt.subjectId.slice(0, 64),
    subjectName: params.attempt.subjectName.trim().slice(0, 80),
    chapterTitle: params.attempt.chapterTitle.trim().slice(0, 120),
    score: Math.max(0, Math.min(params.attempt.totalQuestions, Math.round(params.attempt.score))),
    totalQuestions: Math.max(1, Math.min(100, Math.round(params.attempt.totalQuestions))),
    percentage: Math.max(0, Math.min(100, Math.round(params.attempt.percentage))),
    timeTakenSeconds: Math.max(0, Math.min(7200, Math.round(params.attempt.timeTakenSeconds))),
    timedMode: Boolean(params.attempt.timedMode),
    completedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'students', params.uid, 'testAttempts', safeId), docData);
    return {
      ...params.attempt,
      id: safeId,
      ownerId: params.uid,
      completedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchProblemBookmarkIds(uid: string): Promise<string[]> {
  const path = `students/${uid}/problemBookmarks`;
  try {
    const q = query(
      collection(db, 'students', uid, 'problemBookmarks'),
      where('ownerId', '==', uid),
      limit(150)
    );
    const snapshot = await getDocs(q);
    const ids: string[] = [];
    snapshot.forEach((item) => {
      ids.push(item.id);
    });
    return ids;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addProblemBookmark(
  uid: string,
  problem: SolvedProblem
): Promise<void> {
  const safeId = problem.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `students/${uid}/problemBookmarks/${safeId}`;
  try {
    await setDoc(doc(db, 'students', uid, 'problemBookmarks', safeId), {
      ownerId: uid,
      problemId: safeId,
      title: problem.title.trim().slice(0, 160),
      subjectName: problem.subjectName.trim().slice(0, 80),
      classLevel: problem.classLevel,
      difficulty: problem.difficulty,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeProblemBookmark(
  uid: string,
  problemId: string
): Promise<void> {
  const safeId = problemId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `students/${uid}/problemBookmarks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'students', uid, 'problemBookmarks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchTopicProgressMap(
  uid: string
): Promise<Record<string, TopicProgressEntry>> {
  const path = `students/${uid}/topicProgress`;
  try {
    const q = query(
      collection(db, 'students', uid, 'topicProgress'),
      where('ownerId', '==', uid),
      limit(300)
    );
    const snapshot = await getDocs(q);
    const map: Record<string, TopicProgressEntry> = {};
    snapshot.forEach((snap) => {
      const data = snap.data() as Record<string, unknown>;
      const topicId = String(data.topicId || snap.id);
      const completedAt =
        typeof data.completedAt === 'string' && data.completedAt.length > 0
          ? data.completedAt
          : null;
      map[topicId] = {
        ownerId: String(data.ownerId || uid),
        topicId,
        subjectId: String(data.subjectId || ''),
        chapterId: String(data.chapterId || ''),
        classLevel: data.classLevel as TopicProgressEntry['classLevel'],
        completed: Boolean(data.completed),
        completedAt,
        lastStudiedAt:
          typeof data.lastStudiedAt === 'string' && data.lastStudiedAt.length > 0
            ? data.lastStudiedAt
            : new Date().toISOString(),
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTopicProgressEntry(params: {
  uid: string;
  entry: TopicProgressEntry;
}): Promise<void> {
  const safeId = params.entry.topicId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `students/${params.uid}/topicProgress/${safeId}`;
  try {
    await setDoc(doc(db, 'students', params.uid, 'topicProgress', safeId), {
      ownerId: params.uid,
      topicId: safeId,
      subjectId: params.entry.subjectId.slice(0, 64),
      chapterId: params.entry.chapterId.slice(0, 96),
      classLevel: params.entry.classLevel,
      completed: Boolean(params.entry.completed),
      completedAt: (params.entry.completedAt || '').slice(0, 40),
      lastStudiedAt: params.entry.lastStudiedAt.slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}



