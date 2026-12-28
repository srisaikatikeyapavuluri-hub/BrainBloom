import type {
  EducationBoard,
  InstitutionType,
  IntermediateGroup,
  IntermediateYear,
  SchoolClass,
  StudentProfile,
  SubjectItem,
} from '../types/student';

export const SCHOOL_CLASSES: readonly SchoolClass[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
] as const;

export const EDUCATION_BOARDS: readonly EducationBoard[] = [
  'CBSE',
  'ICSE',
  'State Board',
] as const;

export const BOARD_DESCRIPTIONS: Record<EducationBoard, string> = {
  CBSE: 'NCERT-aligned national curriculum with conceptual clarity and exam readiness.',
  ICSE: 'Comprehensive national syllabus with strong focus on language, science, and practicals.',
  'State Board': 'State-prescribed SCERT / Intermediate syllabus tailored to regional board exams.',
};

export const INTERMEDIATE_YEARS: readonly IntermediateYear[] = [
  'First Year',
  'Second Year',
] as const;

export const INTERMEDIATE_GROUPS: readonly {
  id: IntermediateGroup;
  title: string;
  fullName: string;
  summary: string;
  pathways: string;
}[] = [
  {
    id: 'MPC',
    title: 'MPC',
    fullName: 'Mathematics, Physics & Chemistry',
    summary: 'Ideal for students preparing for engineering, architecture, physical sciences, and data fields.',
    pathways: 'Engineering · Computer Science · Pure Sciences · Architecture',
  },
  {
    id: 'BiPC',
    title: 'BiPC',
    fullName: 'Biology, Physics & Chemistry',
    summary: 'Designed for students aiming for medicine, pharmacy, biotechnology, and life sciences.',
    pathways: 'Medicine · Pharmacy · Biotechnology · Life Sciences',
  },
] as const;

export interface SubjectSelection {
  institutionType: InstitutionType | '';
  board?: EducationBoard | '';
  schoolClass?: SchoolClass | '';
  intermediateYear?: IntermediateYear | '';
  intermediateGroup?: IntermediateGroup | '';
}

function getSchoolSubjects(schoolClass: SchoolClass, board: EducationBoard): SubjectItem[] {
  const isUpper = schoolClass === 'Class 9' || schoolClass === 'Class 10';
  const gradeNum = schoolClass.replace('Class ', '');

  const mathTopics: Record<SchoolClass, string[]> = {
    'Class 6': ['Number Systems', 'Basic Geometry', 'Fractions & Decimals', 'Mensuration'],
    'Class 7': ['Integers & Rationals', 'Simple Equations', 'Triangles & Symmetry', 'Data Handling'],
    'Class 8': ['Linear Equations', 'Quadrilaterals', 'Exponents & Powers', 'Factorization'],
    'Class 9': ['Polynomials', 'Coordinate Geometry', 'Euclidean Triangles', 'Surface Areas & Volumes'],
    'Class 10': ['Quadratic Equations', 'Trigonometry', 'Arithmetic Progressions', 'Statistics & Probability'],
  };

  const englishTopics = isUpper
    ? ['Reading Comprehension', 'Grammar & Composition', 'Prose & Poetry', 'Formal Writing']
    : ['Grammar Foundations', 'Stories & Poetry', 'Paragraph Writing', 'Vocabulary Building'];

  const socialTopics = isUpper
    ? ['Modern History', 'Geography & Resources', 'Democratic Politics', 'Economics Basics']
    : ['Ancient & Medieval History', 'Our Earth & Maps', 'Civics & Governance', 'Society & Culture'];

  const subjects: SubjectItem[] = [
    {
      id: `math-${gradeNum}`,
      name: 'Mathematics',
      code: `MATH-${gradeNum}`,
      category: 'Mathematics',
      description: `Structured problem solving and board-aligned theory for ${schoolClass} (${board}).`,
      hasLab: false,
      totalChapters: isUpper ? 14 : 12,
      weeklyHours: 6,
      topics: mathTopics[schoolClass],
    },
  ];

  if (board === 'ICSE' && isUpper) {
    subjects.push(
      {
        id: `physics-${gradeNum}`,
        name: 'Physics',
        code: `PHY-${gradeNum}`,
        category: 'Science',
        description: `Mechanics, optics, electricity, and lab observations for ICSE ${schoolClass}.`,
        hasLab: true,
        totalChapters: 10,
        weeklyHours: 4,
        topics: ['Force & Motion', 'Light & Sound', 'Current Electricity', 'Heat & Energy'],
      },
      {
        id: `chemistry-${gradeNum}`,
        name: 'Chemistry',
        code: `CHEM-${gradeNum}`,
        category: 'Science',
        description: `Periodic trends, bonding, acids & bases, and stoichiometry for ICSE ${schoolClass}.`,
        hasLab: true,
        totalChapters: 9,
        weeklyHours: 4,
        topics: ['Periodic Table', 'Chemical Bonding', 'Acids, Bases & Salts', 'Mole Concept'],
      },
      {
        id: `biology-${gradeNum}`,
        name: 'Biology',
        code: `BIO-${gradeNum}`,
        category: 'Science',
        description: `Cell structure, human physiology, and plant systems for ICSE ${schoolClass}.`,
        hasLab: true,
        totalChapters: 10,
        weeklyHours: 4,
        topics: ['Cell Division', 'Plant Physiology', 'Human Anatomy', 'Genetics Basics'],
      }
    );
  } else {
    const scienceTopics = isUpper
      ? ['Motion & Force', 'Chemical Reactions', 'Life Processes', 'Light & Electricity']
      : ['Living Organisms', 'Heat & Light', 'Matter & Materials', 'Environment & Water'];
    subjects.push({
      id: `science-${gradeNum}`,
      name: 'Science',
      code: `SCI-${gradeNum}`,
      category: 'Science',
      description: `Integrated Physics, Chemistry, and Biology with hands-on activities for ${board}.`,
      hasLab: true,
      totalChapters: isUpper ? 13 : 12,
      weeklyHours: 6,
      topics: scienceTopics,
    });
  }

  subjects.push(
    {
      id: `english-${gradeNum}`,
      name: 'English',
      code: `ENG-${gradeNum}`,
      category: 'Language',
      description: 'Literature analysis, reading fluency, grammar, and structured writing skills.',
      hasLab: false,
      totalChapters: 10,
      weeklyHours: 5,
      topics: englishTopics,
    },
    {
      id: `social-${gradeNum}`,
      name: 'Social Studies',
      code: `SOC-${gradeNum}`,
      category: 'Humanities',
      description: 'History, geography, civics, and foundational economics mapped to your board.',
      hasLab: false,
      totalChapters: isUpper ? 12 : 10,
      weeklyHours: 4,
      topics: socialTopics,
    },
    {
      id: `second-lang-${gradeNum}`,
      name: 'Second Language',
      code: `LANG2-${gradeNum}`,
      category: 'Language',
      description: 'Regional or national second language (Telugu, Hindi, Sanskrit, or French).',
      hasLab: false,
      totalChapters: 8,
      weeklyHours: 4,
      topics: ['Grammar & Usage', 'Prose Comprehension', 'Poetry Appreciation', 'Letter Writing'],
    },
    {
      id: `computer-${gradeNum}`,
      name: board === 'ICSE' ? 'Computer Applications' : 'Information Technology',
      code: `IT-${gradeNum}`,
      category: 'Technology',
      description: board === 'ICSE'
        ? 'Logical thinking, Java fundamentals, and structured programming practice.'
        : 'Digital literacy, spreadsheets, coding basics, and safe computing practices.',
      hasLab: true,
      totalChapters: 8,
      weeklyHours: 3,
      topics: board === 'ICSE'
        ? ['Algorithms & Flowcharts', 'Variables & Loops', 'Methods & Arrays', 'Mini Projects']
        : ['Digital Productivity', 'Logic & Coding', 'Web Basics', 'Cyber Safety'],
    }
  );

  return subjects;
}

function getIntermediateSubjects(
  year: IntermediateYear,
  group: IntermediateGroup,
  board: EducationBoard
): SubjectItem[] {
  const yr = year === 'First Year' ? '1' : '2';
  const boardNote = board === 'State Board' ? 'Intermediate Board' : board;

  const physics: SubjectItem = {
    id: `inter-phy-${yr}`,
    name: 'Physics',
    code: `PHY-${yr}01`,
    category: 'Science',
    description: year === 'First Year'
      ? `Classical mechanics, thermodynamics, waves, and oscillations (${boardNote}).`
      : `Electrostatics, magnetism, optics, and modern physics (${boardNote}).`,
    hasLab: true,
    totalChapters: year === 'First Year' ? 14 : 15,
    weeklyHours: 6,
    topics: year === 'First Year'
      ? ['Kinematics & Laws of Motion', 'Work, Energy & Power', 'Thermodynamics', 'Oscillations & Waves']
      : ['Electric Charges & Fields', 'Current & Magnetism', 'Ray & Wave Optics', 'Atoms & Nuclei'],
  };

  const chemistry: SubjectItem = {
    id: `inter-chem-${yr}`,
    name: 'Chemistry',
    code: `CHEM-${yr}01`,
    category: 'Science',
    description: year === 'First Year'
      ? `Atomic structure, chemical bonding, equilibrium, and organic basics (${boardNote}).`
      : `Solutions, electrochemistry, kinetics, and functional organic chemistry (${boardNote}).`,
    hasLab: true,
    totalChapters: year === 'First Year' ? 13 : 14,
    weeklyHours: 6,
    topics: year === 'First Year'
      ? ['Atomic Structure', 'Chemical Bonding', 'Equilibrium', 'Hydrocarbons']
      : ['Electrochemistry', 'Chemical Kinetics', 'd & f Block Elements', 'Organic Synthesis'],
  };

  const english: SubjectItem = {
    id: `inter-eng-${yr}`,
    name: 'English',
    code: `ENG-${yr}01`,
    category: 'Language',
    description: 'Academic prose, poetry, comprehension, communication, and grammar mastery.',
    hasLab: false,
    totalChapters: 10,
    weeklyHours: 4,
    topics: ['Prose & Essays', 'Poetry Analysis', 'Reading Comprehension', 'Report & Essay Writing'],
  };

  const secondLang: SubjectItem = {
    id: `inter-lang2-${yr}`,
    name: 'Second Language',
    code: `LANG2-${yr}01`,
    category: 'Language',
    description: 'Choice of Sanskrit, Telugu, Hindi, Urdu, or French as per college enrollment.',
    hasLab: false,
    totalChapters: 8,
    weeklyHours: 4,
    topics: ['Classical & Modern Prose', 'Poetry & Context', 'Grammar & Syntax', 'Translation'],
  };

  if (group === 'MPC') {
    const mathA: SubjectItem = {
      id: `inter-math-a-${yr}`,
      name: year === 'First Year' ? 'Mathematics IA' : 'Mathematics IIA',
      code: `MATH-${yr}A`,
      category: 'Mathematics',
      description: year === 'First Year'
        ? 'Algebra, matrices, vectors, and trigonometry foundations.'
        : 'Complex numbers, quadratic expressions, probability, and combinatorics.',
      hasLab: false,
      totalChapters: 10,
      weeklyHours: 6,
      topics: year === 'First Year'
        ? ['Functions & Matrices', 'Addition of Vectors', 'Trigonometric Ratios', 'Properties of Triangles']
        : ['Complex Numbers', 'Quadratic Theory', 'Permutations & Combinations', 'Probability'],
    };

    const mathB: SubjectItem = {
      id: `inter-math-b-${yr}`,
      name: year === 'First Year' ? 'Mathematics IB' : 'Mathematics IIB',
      code: `MATH-${yr}B`,
      category: 'Mathematics',
      description: year === 'First Year'
        ? 'Coordinate geometry, limits, continuity, and differentiation.'
        : 'Circles, conic sections, integration, and differential equations.',
      hasLab: false,
      totalChapters: 10,
      weeklyHours: 6,
      topics: year === 'First Year'
        ? ['Straight Lines & Locus', '3D Coordinates', 'Limits & Continuity', 'Differentiation']
        : ['Circles & Parabola', 'Indefinite Integration', 'Definite Integrals', 'Differential Equations'],
    };

    return [mathA, mathB, physics, chemistry, english, secondLang];
  }

  const botany: SubjectItem = {
    id: `inter-botany-${yr}`,
    name: 'Botany',
    code: `BOT-${yr}01`,
    category: 'Science',
    description: year === 'First Year'
      ? `Plant diversity, morphology, anatomy, and cell biology (${boardNote}).`
      : `Plant physiology, genetics, biotechnology, and ecology (${boardNote}).`,
    hasLab: true,
    totalChapters: year === 'First Year' ? 12 : 12,
    weeklyHours: 5,
    topics: year === 'First Year'
      ? ['Plant Kingdom', 'Morphology of Plants', 'Cell Structure', 'Anatomy & Tissues']
      : ['Photosynthesis & Respiration', 'Principles of Genetics', 'Plant Biotechnology', 'Ecosystems'],
  };

  const zoology: SubjectItem = {
    id: `inter-zoology-${yr}`,
    name: 'Zoology',
    code: `ZOO-${yr}01`,
    category: 'Science',
    description: year === 'First Year'
      ? `Animal diversity, structural organization, and human health basics (${boardNote}).`
      : `Human physiology, reproduction, immunology, and applied biology (${boardNote}).`,
    hasLab: true,
    totalChapters: year === 'First Year' ? 11 : 12,
    weeklyHours: 5,
    topics: year === 'First Year'
      ? ['Diversity of Living World', 'Structural Organization', 'Animal Tissues', 'Ecology & Environment']
      : ['Digestion & Circulation', 'Neural Control', 'Human Reproduction', 'Genetics & Evolution'],
  };

  return [botany, zoology, physics, chemistry, english, secondLang];
}

export function getSubjectsForSelection(selection: SubjectSelection): SubjectItem[] {
  const board = selection.board || 'CBSE';

  if (selection.institutionType === 'school') {
    if (!selection.schoolClass) return [];
    return getSchoolSubjects(selection.schoolClass, board);
  }

  if (selection.institutionType === 'intermediate') {
    if (!selection.intermediateYear || !selection.intermediateGroup) return [];
    return getIntermediateSubjects(selection.intermediateYear, selection.intermediateGroup, board);
  }

  return [];
}

export function formatAcademicLabel(profile: Pick<
  StudentProfile,
  'institutionType' | 'board' | 'schoolClass' | 'intermediateYear' | 'intermediateGroup'
>): string {
  if (profile.institutionType === 'school') {
    return [profile.schoolClass || 'School', profile.board].filter(Boolean).join(' · ');
  }
  return [
    profile.intermediateYear ? `Intermediate ${profile.intermediateYear}` : 'Intermediate College',
    profile.intermediateGroup,
    profile.board,
  ].filter(Boolean).join(' · ');
}

export function calculateCurriculumTotals(subjects: SubjectItem[]): {
  subjectCount: number;
  totalChapters: number;
  weeklyHours: number;
  labCount: number;
} {
  return subjects.reduce(
    (acc, subject) => ({
      subjectCount: acc.subjectCount + 1,
      totalChapters: acc.totalChapters + subject.totalChapters,
      weeklyHours: acc.weeklyHours + subject.weeklyHours,
      labCount: acc.labCount + (subject.hasLab ? 1 : 0),
    }),
    { subjectCount: 0, totalChapters: 0, weeklyHours: 0, labCount: 0 }
  );
}
