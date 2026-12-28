export type InstitutionType = 'school' | 'intermediate';

export type SchoolClass =
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10';

export type EducationBoard = 'CBSE' | 'ICSE' | 'State Board';

export type IntermediateYear = 'First Year' | 'Second Year';

export type IntermediateGroup = 'MPC' | 'BiPC';

export type SubjectStatus = 'not_started' | 'in_progress' | 'completed';

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  category: 'Core' | 'Science' | 'Mathematics' | 'Language' | 'Humanities' | 'Technology';
  description: string;
  hasLab: boolean;
  totalChapters: number;
  weeklyHours: number;
  topics: string[];
}

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  institutionName: string;
  institutionType: InstitutionType;
  board: EducationBoard;
  schoolClass?: SchoolClass;
  intermediateYear?: IntermediateYear;
  intermediateGroup?: IntermediateGroup;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubjectProgress {
  ownerId: string;
  subjectId: string;
  subjectName: string;
  completedChapters: number;
  totalChapters: number;
  status: SubjectStatus;
  studyGoal?: string;
  updatedAt?: unknown;
}

export interface RegistrationFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  institutionName: string;
  institutionType: InstitutionType | '';
  board: EducationBoard | '';
  schoolClass: SchoolClass | '';
  intermediateYear: IntermediateYear | '';
  intermediateGroup: IntermediateGroup | '';
}

export interface ProfileCompletionValues {
  fullName: string;
  institutionName: string;
  institutionType: InstitutionType | '';
  board: EducationBoard | '';
  schoolClass: SchoolClass | '';
  intermediateYear: IntermediateYear | '';
  intermediateGroup: IntermediateGroup | '';
}

export interface SignInFormValues {
  email: string;
  password: string;
}

export type AppRoute =
  | 'signin'
  | 'register'
  | 'curriculum'
  | 'resources'
  | 'tests'
  | 'solved'
  | 'progress'
  | 'pyq'
  | 'complete-profile'
  | 'dashboard';

export type ClassLevel =
  | 'Class 6'
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10'
  | 'Class 11'
  | 'Class 12';

export type StudyResourceCategory = 'pdf' | 'notes' | 'article';

export type QuestionType = 'mcq' | 'true_false' | 'fill_blank';

export type TestKind = 'chapter' | 'subject_timed' | 'revision';

export interface PracticeQuestion {
  id: string;
  type: QuestionType;
  subjectId: string;
  subjectName: string;
  chapterTitle: string;
  prompt: string;
  options?: string[]; // MCQ only (4 choices)
  correctOptionIndex?: number; // MCQ only
  correctBoolean?: boolean; // True/False only
  acceptedAnswers?: string[]; // Fill-in-the-blank accepted normalized answers
  displayAnswer: string; // Human-readable correct answer for review
  explanation: string; // Simple student-friendly explanation
  difficulty: 'Easy' | 'Medium' | 'Exam Focus';
}

export interface PracticeTestDefinition {
  id: string;
  title: string;
  subtitle: string;
  kind: TestKind;
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
  subjectId: string;
  subjectName: string;
  chapterTitle: string;
  durationSeconds: number | null; // null = untimed unless student enables timer
  isTimerRequired: boolean;
  questions: PracticeQuestion[];
}

export type TestAnswerValue = number | boolean | string | undefined;

export interface GradedQuestionResult {
  question: PracticeQuestion;
  studentAnswer: TestAnswerValue;
  studentAnswerLabel: string;
  isCorrect: boolean;
  isUnanswered: boolean;
}

export interface TestAttemptSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  percentage: number;
  passed: boolean;
  results: GradedQuestionResult[];
}

export interface TestAttemptRecord {
  id: string;
  ownerId?: string;
  testId: string;
  testTitle: string;
  kind: TestKind;
  classLevel: ClassLevel;
  board: EducationBoard;
  subjectId: string;
  subjectName: string;
  chapterTitle: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeTakenSeconds: number;
  timedMode: boolean;
  completedAt: string; // ISO string for UI / localStorage
}

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Difficult';

export type SolvedProblemKind = 'math' | 'science_numerical' | 'concept';

export interface ProblemFormula {
  expression: string;
  meaning: string;
}

export interface ProblemStep {
  stepNumber: number;
  title: string;
  work: string;
  explanation: string;
}

export interface PracticeFollowUp {
  id: string;
  prompt: string;
  hint: string;
  answer: string;
}

export interface SolvedProblem {
  id: string;
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
  subjectId: string;
  subjectName: string;
  chapterTitle: string;
  topic: string;
  difficulty: ProblemDifficulty;
  kind: SolvedProblemKind;
  title: string;
  question: string;
  givenData?: string[];
  formulas: ProblemFormula[];
  steps: ProblemStep[];
  finalAnswer: string;
  keyConceptTip: string;
  additionalPractice: PracticeFollowUp[];
}

export interface ProblemBookmark {
  ownerId: string;
  problemId: string;
  title: string;
  subjectName: string;
  classLevel: ClassLevel;
  difficulty: ProblemDifficulty;
  createdAt?: unknown;
}

export interface CurriculumTopic {
  id: string;
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  title: string;
  estimatedMinutes: number;
}

export interface TopicProgressEntry {
  ownerId?: string;
  topicId: string;
  subjectId: string;
  chapterId: string;
  classLevel: ClassLevel;
  completed: boolean;
  completedAt: string | null; // ISO timestamp when completed
  lastStudiedAt: string; // ISO timestamp for revision reminders
}

export type PyqBoardId = 'cbse' | 'telangana' | 'ap' | 'icse';

export interface OfficialBoardPortal {
  id: PyqBoardId;
  label: string;
  fullName: string;
  shortTag: string;
  sourceLabel: string;
  description: string;
  domain: string;
  websiteUrl: string;
  questionPapersUrl: string;
  questionPapersNote: string;
  studyResourcesUrl: string;
  studyResourcesNote: string;
  accentBorder: string;
  badgeBg: string;
  badgeText: string;
}

export interface EducationalResourceLink {
  id: string;
  name: string;
  domain: string;
  url: string;
  description: string;
}
