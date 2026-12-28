import type {
  ClassLevel,
  CurriculumTopic,
  EducationBoard,
  IntermediateGroup,
  IntermediateYear,
  SchoolClass,
  SubjectItem,
  TopicProgressEntry,
} from '../types/student';
import { getSubjectsForSelection } from './academicCatalog';

export const PROGRESS_CLASS_LEVELS: readonly ClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
] as const;

export const REVISION_REMINDER_DAYS = 7;

export interface ChapterDefinition {
  id: string;
  chapterNumber: number;
  title: string;
  subjectId: string;
  subjectName: string;
  topics: CurriculumTopic[];
}

export interface SubjectProgressSummary {
  subjectId: string;
  subjectName: string;
  shortName: string;
  code: string;
  completedTopics: number;
  totalTopics: number;
  completedChapters: number;
  totalChapters: number;
  percentage: number;
}

export interface ChapterProgressSummary {
  chapterId: string;
  chapterNumber: number;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  completedCount: number;
  totalCount: number;
  percentage: number;
  isCompleted: boolean;
  topics: CurriculumTopic[];
}

export interface RecentTopicItem {
  topic: CurriculumTopic;
  entry: TopicProgressEntry;
  completedAtMs: number;
}

export interface RevisionReminderItem {
  topic: CurriculumTopic;
  entry: TopicProgressEntry;
  daysSinceStudied: number;
}

export interface ProgressSnapshot {
  totalChapters: number;
  completedChapters: number;
  totalTopics: number;
  completedTopics: number;
  pendingTopics: number;
  overallPercent: number;
  subjectSummaries: SubjectProgressSummary[];
  chapterSummaries: ChapterProgressSummary[];
  recentlyCompleted: RecentTopicItem[];
  revisionReminders: RevisionReminderItem[];
}

const CHAPTER_SUBTOPICS: Record<string, [string, string, string]> = {
  'number systems': ['Place Value & Rounding', 'Prime Factorization', 'LCM & HCF Word Problems'],
  'basic geometry': ['Points, Lines & Angles', 'Triangles & Polygons', 'Circles & Symmetry'],
  'fractions & decimals': ['Comparing & Equivalent Fractions', 'Adding & Subtracting Fractions', 'Decimal Operations'],
  'mensuration': ['Perimeter of Shapes', 'Area of Rectangles & Squares', 'Fencing & Tiling Problems'],
  'integers & rationals': ['Integer Operations', 'Rational Numbers on Number Line', 'Properties & Word Problems'],
  'simple equations': ['Balancing Equations', 'Transposing Terms', 'Age & Number Word Problems'],
  'triangles & symmetry': ['Angle Sum Property', 'Exterior Angle Theorem', 'Lines of Symmetry'],
  'data handling': ['Mean, Median & Mode', 'Bar Graphs', 'Basic Probability'],
  'linear equations': ['Solving Linear Equations', 'Variables on Both Sides', 'Application Word Problems'],
  'quadrilaterals': ['Angle Sum of Polygons', 'Parallelogram Properties', 'Special Quadrilaterals'],
  'exponents & powers': ['Laws of Exponents', 'Negative Exponents', 'Scientific Notation'],
  'factorization': ['Common Factors & Identities', 'Splitting the Middle Term', 'Algebraic Division'],
  'polynomials': ['Zeros of a Polynomial', 'Remainder & Factor Theorems', 'Algebraic Identities'],
  'coordinate geometry': ['Cartesian Plane & Quadrants', 'Plotting Ordered Pairs', 'Distance & Midpoint Basics'],
  'euclidean triangles': ['Congruence Criteria', 'Isosceles Triangle Theorems', 'Inequalities in a Triangle'],
  'surface areas & volumes': ['Surface Area of Solids', 'Volume of Cylinders & Cones', 'Spheres & Real-Life Capacity'],
  'quadratic equations': ['Standard Form & Factorization', 'Quadratic Formula & Discriminant', 'Speed & Number Word Problems'],
  'trigonometry': ['SOH-CAH-TOA Ratios', 'Trigonometric Identities', 'Heights & Distances'],
  'arithmetic progressions': ['Identifying AP & Common Difference', 'nth Term Formula', 'Sum of First n Terms'],
  'statistics & probability': ['Mean of Grouped Data', 'Median & Mode', 'Classical Probability'],
  'motion & force': ['Distance, Speed & Velocity', 'Equations of Motion', 'Newton’s Laws & Momentum'],
  'force & motion': ['Types of Forces', 'Newton’s Second Law (F = ma)', 'Work, Energy & Power'],
  'chemical reactions': ['Balancing Equations', 'Types of Reactions', 'Mole Concept Basics'],
  'life processes': ['Nutrition & Digestion', 'Respiration & Transport', 'Excretion Systems'],
  'light & electricity': ['Mirrors & Lenses', 'Ohm’s Law & Resistors', 'Electric Power & Energy'],
  'current electricity': ['Current, Voltage & Resistance', 'Series & Parallel Circuits', 'Commercial Power (kWh)'],
  'heat & light': ['Temperature & Heat Transfer', 'Speed of Light & Reflection', 'Shadows & Mirrors'],
  'living organisms': ['Cell & Habitat Basics', 'Plant & Animal Systems', 'Adaptation & Classification'],
  'matter & materials': ['States of Matter', 'Physical vs Chemical Changes', 'Separation Techniques'],
  'environment & water': ['Water Cycle & Conservation', 'Air & Soil Resources', 'Waste Management'],
  'kinematics & laws of motion': ['Vector Resolution', 'Projectile Motion', 'Friction & Newton’s Laws'],
  'work, energy & power': ['Work-Energy Theorem', 'Conservation of Energy', 'Collisions & Power'],
  'thermodynamics': ['Laws of Thermodynamics', 'Isothermal & Adiabatic Processes', 'Heat Engines'],
  'oscillations & waves': ['Simple Harmonic Motion', 'Wave Speed & Frequency', 'Standing Waves & Beats'],
  'electric charges & fields': ['Coulomb’s Law', 'Electric Field & Flux', 'Gauss’s Law Applications'],
  'current & magnetism': ['Kirchhoff’s Laws', 'Magnetic Force on Charge', 'Electromagnetic Induction'],
  'ray & wave optics': ['Mirror & Lens Maker Formula', 'Total Internal Reflection', 'Interference & Diffraction'],
  'atoms & nuclei': ['Bohr Model & Spectra', 'Photoelectric Effect', 'Radioactive Half-Life'],
  'atomic structure': ['Quantum Numbers', 'Electron Configuration', 'Planck’s Energy Formula'],
  'chemical bonding': ['Ionic & Covalent Bonds', 'VSEPR Geometry', 'Hybridization'],
  'equilibrium': ['Law of Mass Action (Kc/Kp)', 'Le Chatelier’s Principle', 'pH & Buffers'],
  'hydrocarbons': ['Alkanes, Alkenes & Alkynes', 'Isomerism', 'Markovnikov’s Rule'],
  'electrochemistry': ['Galvanic Cells & EMF', 'Nernst Equation', 'Faraday’s Laws'],
  'chemical kinetics': ['Order & Rate Law', 'First-Order Half-Life', 'Arrhenius Equation'],
  'd & f block elements': ['Electronic Properties', 'Lanthanoid Contraction', 'Coordination Basics'],
  'organic synthesis': ['Nucleophilic Substitution', 'Aldehydes & Ketones', 'Amines & Named Reactions'],
  'functions & matrices': ['Types of Functions', 'Matrix Operations', 'Determinants & Inverse'],
  'addition of vectors': ['Unit & Position Vectors', 'Dot Product', 'Cross Product'],
  'trigonometric ratios': ['Allied Angles', 'Compound Angle Formulas', 'Multiple Angles'],
  'properties of triangles': ['Sine & Cosine Rules', 'Half-Angle Formulas', 'Heights & Applications'],
  'straight lines & locus': ['Slope & Equations of Line', 'Distance from Point to Line', 'Locus Problems'],
  '3d coordinates': ['Section Formula in 3D', 'Direction Cosines', 'Planes & Lines'],
  'limits & continuity': ['Algebraic Limits (0/0)', 'Standard Trig Limits', 'Continuity Check'],
  'differentiation': ['Power & Product Rules', 'Chain Rule', 'Maxima & Minima Basics'],
  'complex numbers': ['Argand Plane & Modulus', 'Conjugates & Division', 'De Moivre’s Theorem'],
  'quadratic theory': ['Nature of Roots', 'Sum & Product Relations', 'Quadratic Inequalities'],
  'permutations & combinations': ['Fundamental Counting Rule', 'nPr Permutations', 'nCr Combinations'],
  'probability': ['Conditional Probability', 'Independent Events', 'Bayes’ Theorem Basics'],
  'circles & parabola': ['Standard Equation of Circle', 'Tangents & Normals', 'Parabola Focus & Directrix'],
  'indefinite integration': ['Standard Integrals', 'Substitution Method', 'Integration by Parts'],
  'definite integrals': ['Fundamental Theorem', 'Properties of Definite Integrals', 'Area Under Curves'],
  'differential equations': ['Order & Degree', 'Variable Separable', 'Linear Differential Equations'],
  'principles of genetics': ['Monohybrid & Dihybrid Ratios', 'Mendel’s Laws', 'Pedigree & Linkage'],
  'digestion & circulation': ['Human Digestive Enzymes', 'Cardiac Cycle & Output', 'Blood Groups & Vessels'],
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 36);
}

function getShortSubjectName(name: string): string {
  if (name === 'Mathematics') return 'Math';
  if (name === 'Mathematics IA') return 'Math IA';
  if (name === 'Mathematics IB') return 'Math IB';
  if (name === 'Mathematics IIA') return 'Math IIA';
  if (name === 'Mathematics IIB') return 'Math IIB';
  if (name === 'Social Studies') return 'Social';
  if (name === 'Second Language') return 'Lang II';
  if (name === 'Information Technology') return 'IT';
  if (name === 'Computer Applications') return 'Comp';
  return name.length > 10 ? name.slice(0, 9) + '…' : name;
}

export function getChaptersAndTopicsForScope(params: {
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
}): {
  subjects: SubjectItem[];
  chapters: ChapterDefinition[];
  topics: CurriculumTopic[];
} {
  const isIntermediate = params.classLevel === 'Class 11' || params.classLevel === 'Class 12';
  const year: IntermediateYear = params.classLevel === 'Class 11' ? 'First Year' : 'Second Year';
  const group: IntermediateGroup = params.intermediateGroup || 'MPC';

  const subjects = getSubjectsForSelection(
    isIntermediate
      ? {
          institutionType: 'intermediate',
          board: params.board,
          intermediateYear: year,
          intermediateGroup: group,
        }
      : {
          institutionType: 'school',
          board: params.board,
          schoolClass: params.classLevel as SchoolClass,
        }
  );

  const chapters: ChapterDefinition[] = [];
  const topics: CurriculumTopic[] = [];

  for (const subject of subjects) {
    subject.topics.forEach((chapterTitle, idx) => {
      const chapterId = `ch_${slugify(params.classLevel)}_${slugify(subject.id)}_${idx + 1}`;
      const subtopicTitles = CHAPTER_SUBTOPICS[chapterTitle.toLowerCase().trim()] ?? [
        `Core Concepts of ${chapterTitle}`,
        `Worked Examples & Key Points`,
        `Practice & Quick Revision`,
      ];

      const chapterTopics: CurriculumTopic[] = subtopicTitles.map((title, tIdx) => ({
        id: `tp_${slugify(params.classLevel)}_${slugify(subject.id)}_${idx + 1}_${tIdx + 1}`,
        classLevel: params.classLevel,
        board: params.board,
        intermediateGroup: isIntermediate ? group : undefined,
        subjectId: subject.id,
        subjectName: subject.name,
        chapterId,
        chapterNumber: idx + 1,
        chapterTitle,
        title,
        estimatedMinutes: tIdx === 0 ? 20 : tIdx === 1 ? 25 : 15,
      }));

      chapters.push({
        id: chapterId,
        chapterNumber: idx + 1,
        title: chapterTitle,
        subjectId: subject.id,
        subjectName: subject.name,
        topics: chapterTopics,
      });

      topics.push(...chapterTopics);
    });
  }

  return { subjects, chapters, topics };
}

export function computeProgressSnapshot(params: {
  subjects: SubjectItem[];
  chapters: ChapterDefinition[];
  topics: CurriculumTopic[];
  progressMap: Record<string, TopicProgressEntry>;
  revisionDaysThreshold?: number;
  nowMs?: number;
}): ProgressSnapshot {
  const thresholdDays = params.revisionDaysThreshold ?? REVISION_REMINDER_DAYS;
  const nowMs = params.nowMs ?? Date.now();
  const msPerDay = 86_400_000;

  let completedTopics = 0;
  const recentlyCompleted: RecentTopicItem[] = [];
  const revisionReminders: RevisionReminderItem[] = [];

  const chapterSummaries: ChapterProgressSummary[] = params.chapters.map((ch) => {
    let chCompleted = 0;
    for (const tp of ch.topics) {
      const entry = params.progressMap[tp.id];
      if (entry?.completed) {
        chCompleted += 1;
        completedTopics += 1;

        const completedAtMs = entry.completedAt ? Date.parse(entry.completedAt) : 0;
        recentlyCompleted.push({
          topic: tp,
          entry,
          completedAtMs: Number.isNaN(completedAtMs) ? 0 : completedAtMs,
        });

        const studiedMs = entry.lastStudiedAt ? Date.parse(entry.lastStudiedAt) : completedAtMs;
        if (!Number.isNaN(studiedMs) && studiedMs > 0) {
          const daysSince = Math.floor((nowMs - studiedMs) / msPerDay);
          if (daysSince >= thresholdDays) {
            revisionReminders.push({
              topic: tp,
              entry,
              daysSinceStudied: daysSince,
            });
          }
        }
      }
    }

    const totalCount = ch.topics.length;
    const percentage = totalCount > 0 ? Math.round((chCompleted / totalCount) * 100) : 0;
    return {
      chapterId: ch.id,
      chapterNumber: ch.chapterNumber,
      chapterTitle: ch.title,
      subjectId: ch.subjectId,
      subjectName: ch.subjectName,
      completedCount: chCompleted,
      totalCount,
      percentage,
      isCompleted: totalCount > 0 && chCompleted === totalCount,
      topics: ch.topics,
    };
  });

  const completedChapters = chapterSummaries.filter((c) => c.isCompleted).length;
  const totalTopics = params.topics.length;
  const pendingTopics = Math.max(0, totalTopics - completedTopics);
  const overallPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const subjectSummaries: SubjectProgressSummary[] = params.subjects.map((subject) => {
    const subChapters = chapterSummaries.filter((c) => c.subjectId === subject.id);
    const subTotalTopics = subChapters.reduce((sum, c) => sum + c.totalCount, 0);
    const subCompletedTopics = subChapters.reduce((sum, c) => sum + c.completedCount, 0);
    const subCompletedChapters = subChapters.filter((c) => c.isCompleted).length;
    return {
      subjectId: subject.id,
      subjectName: subject.name,
      shortName: getShortSubjectName(subject.name),
      code: subject.code,
      completedTopics: subCompletedTopics,
      totalTopics: subTotalTopics,
      completedChapters: subCompletedChapters,
      totalChapters: subChapters.length,
      percentage:
        subTotalTopics > 0 ? Math.round((subCompletedTopics / subTotalTopics) * 100) : 0,
    };
  });

  recentlyCompleted.sort((a, b) => b.completedAtMs - a.completedAtMs);
  revisionReminders.sort((a, b) => b.daysSinceStudied - a.daysSinceStudied);

  return {
    totalChapters: params.chapters.length,
    completedChapters,
    totalTopics,
    completedTopics,
    pendingTopics,
    overallPercent,
    subjectSummaries,
    chapterSummaries,
    recentlyCompleted: recentlyCompleted.slice(0, 8),
    revisionReminders,
  };
}

export function formatRelativeDays(isoDate: string | null, nowMs: number = Date.now()): string {
  if (!isoDate) return 'Recently';
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return 'Recently';
  const days = Math.max(0, Math.floor((nowMs - ts) / 86_400_000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}
