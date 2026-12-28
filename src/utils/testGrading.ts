import type {
  GradedQuestionResult,
  PracticeQuestion,
  PracticeTestDefinition,
  TestAnswerValue,
  TestAttemptRecord,
  TestAttemptSummary,
} from '../types/student';

export function normalizeBlankAnswer(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:"'()]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function isBlankAnswerCorrect(
  studentInput: string,
  acceptedAnswers: string[] = []
): boolean {
  const normalized = normalizeBlankAnswer(studentInput);
  if (!normalized) return false;
  return acceptedAnswers.some((ans) => normalizeBlankAnswer(ans) === normalized);
}

export function formatStudentAnswerLabel(
  question: PracticeQuestion,
  answer: TestAnswerValue
): string {
  if (answer === undefined || answer === null || (typeof answer === 'string' && !answer.trim())) {
    return 'No answer';
  }
  if (question.type === 'mcq') {
    const idx = Number(answer);
    if (Number.isInteger(idx) && question.options && idx >= 0 && idx < question.options.length) {
      return question.options[idx];
    }
    return 'No answer';
  }
  if (question.type === 'true_false') {
    if (answer === true) return 'True';
    if (answer === false) return 'False';
    return 'No answer';
  }
  return String(answer).trim();
}

export function gradeTestAttempt(
  questions: PracticeQuestion[],
  answers: Record<string, TestAnswerValue>
): TestAttemptSummary {
  const results: GradedQuestionResult[] = [];
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  for (const question of questions) {
    const studentAnswer = answers[question.id];
    const isUnanswered =
      studentAnswer === undefined ||
      studentAnswer === null ||
      (typeof studentAnswer === 'string' && studentAnswer.trim() === '');

    let isCorrect = false;
    if (!isUnanswered) {
      if (question.type === 'mcq') {
        isCorrect = Number(studentAnswer) === question.correctOptionIndex;
      } else if (question.type === 'true_false') {
        isCorrect = studentAnswer === question.correctBoolean;
      } else if (question.type === 'fill_blank') {
        isCorrect = isBlankAnswerCorrect(String(studentAnswer), question.acceptedAnswers || []);
      }
    }

    if (isUnanswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    results.push({
      question,
      studentAnswer,
      studentAnswerLabel: formatStudentAnswerLabel(question, studentAnswer),
      isCorrect,
      isUnanswered,
    });
  }

  const totalQuestions = questions.length;
  const percentage =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    percentage,
    passed: percentage >= 60,
    results,
  };
}

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatQuestionTypeLabel(type: PracticeQuestion['type']): string {
  if (type === 'mcq') return 'Multiple Choice';
  if (type === 'true_false') return 'True / False';
  return 'Fill in the Blank';
}

export function getPerformanceBand(percentage: number): {
  label: string;
  message: string;
  tone: 'emerald' | 'blue' | 'amber';
} {
  if (percentage >= 85) {
    return {
      label: 'Excellent Mastery',
      message: 'Great work! You have a strong grasp of this chapter. Try a timed test next.',
      tone: 'emerald',
    };
  }
  if (percentage >= 60) {
    return {
      label: 'Good Progress',
      message: 'Nice job! Review the explanations below to turn the missed questions into full marks.',
      tone: 'blue',
    };
  }
  return {
    label: 'Keep Practicing',
    message: 'Check each simple explanation below, revise the key points, and retry the test.',
    tone: 'amber',
  };
}

export interface TestProgressStats {
  completedTests: number;
  averageScore: number;
  bestScore: number;
  totalQuestionsAnswered: number;
  passedCount: number;
  bySubject: Array<{
    subjectName: string;
    attempts: number;
    averageScore: number;
    bestScore: number;
  }>;
}

export function computeTestStats(attempts: TestAttemptRecord[]): TestProgressStats {
  if (attempts.length === 0) {
    return {
      completedTests: 0,
      averageScore: 0,
      bestScore: 0,
      totalQuestionsAnswered: 0,
      passedCount: 0,
      bySubject: [],
    };
  }

  let sumPct = 0;
  let bestScore = 0;
  let totalQuestionsAnswered = 0;
  let passedCount = 0;
  const subjectMap = new Map<string, { attempts: number; sum: number; best: number }>();

  for (const att of attempts) {
    sumPct += att.percentage;
    if (att.percentage > bestScore) bestScore = att.percentage;
    totalQuestionsAnswered += att.totalQuestions;
    if (att.percentage >= 60) passedCount += 1;

    const current = subjectMap.get(att.subjectName) || { attempts: 0, sum: 0, best: 0 };
    current.attempts += 1;
    current.sum += att.percentage;
    if (att.percentage > current.best) current.best = att.percentage;
    subjectMap.set(att.subjectName, current);
  }

  const bySubject = Array.from(subjectMap.entries())
    .map(([subjectName, stats]) => ({
      subjectName,
      attempts: stats.attempts,
      averageScore: Math.round(stats.sum / stats.attempts),
      bestScore: stats.best,
    }))
    .sort((a, b) => b.averageScore - a.averageScore);

  return {
    completedTests: attempts.length,
    averageScore: Math.round(sumPct / attempts.length),
    bestScore,
    totalQuestionsAnswered,
    passedCount,
    bySubject,
  };
}

export function buildRevisionTest(params: {
  id: string;
  title: string;
  classLevel: PracticeTestDefinition['classLevel'];
  board: PracticeTestDefinition['board'];
  intermediateGroup?: PracticeTestDefinition['intermediateGroup'];
  chapterTests: PracticeTestDefinition[];
  maxQuestions?: number;
}): PracticeTestDefinition | null {
  const maxQ = params.maxQuestions ?? 8;
  if (params.chapterTests.length === 0) return null;

  const picked: PracticeQuestion[] = [];
  const seenPrompts = new Set<string>();

  // Round-robin pick from each completed chapter so revision stays balanced.
  let round = 0;
  let addedInRound = true;
  while (picked.length < maxQ && addedInRound) {
    addedInRound = false;
    for (const test of params.chapterTests) {
      if (picked.length >= maxQ) break;
      const q = test.questions[round];
      if (q && !seenPrompts.has(q.prompt)) {
        seenPrompts.add(q.prompt);
        picked.push({
          ...q,
          id: `rev-${test.id}-${q.id}`,
        });
        addedInRound = true;
      }
    }
    round += 1;
  }

  if (picked.length === 0) return null;

  const chapterCount = params.chapterTests.length;
  return {
    id: params.id,
    title: params.title,
    subtitle: `Mixed revision test covering ${chapterCount} completed ${chapterCount === 1 ? 'chapter' : 'chapters'}`,
    kind: 'revision',
    classLevel: params.classLevel,
    board: params.board,
    intermediateGroup: params.intermediateGroup,
    subjectId: 'revision-mix',
    subjectName: chapterCount === 1 ? params.chapterTests[0].subjectName : 'Revision Mix',
    chapterTitle:
      chapterCount === 1
        ? params.chapterTests[0].chapterTitle
        : `${chapterCount} Completed Chapters`,
    durationSeconds: Math.max(180, picked.length * 45),
    isTimerRequired: true,
    questions: picked,
  };
}
