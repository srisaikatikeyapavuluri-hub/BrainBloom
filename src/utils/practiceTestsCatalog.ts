import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  PracticeQuestion,
  PracticeTestDefinition,
  SchoolClass,
  SubjectItem,
} from '../types/student';
import { getSubjectsForSelection } from './academicCatalog';

type RawQuestion = Omit<PracticeQuestion, 'id' | 'subjectId' | 'subjectName' | 'chapterTitle'>;

const MATH_BANK: Record<string, RawQuestion[]> = {
  'Quadratic Equations': [
    {
      type: 'mcq',
      prompt: 'What is the standard form of a quadratic equation in x?',
      options: ['ax + b = 0', 'ax² + bx + c = 0 (a ≠ 0)', 'ax³ + bx + c = 0', 'a/x + b = 0'],
      correctOptionIndex: 1,
      displayAnswer: 'ax² + bx + c = 0 (a ≠ 0)',
      explanation: 'A quadratic equation always has degree 2, so the coefficient of x² must not be zero.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'If the discriminant D = b² − 4ac is equal to 0, the roots of the equation are:',
      options: ['Real and distinct', 'Real and equal', 'Not real', 'Always zero'],
      correctOptionIndex: 1,
      displayAnswer: 'Real and equal',
      explanation: 'When D = 0, the square root term vanishes, leaving both roots equal to −b / (2a).',
      difficulty: 'Medium',
    },
    {
      type: 'mcq',
      prompt: 'What are the roots of x² − 5x + 6 = 0?',
      options: ['1 and 6', '2 and 3', '−2 and −3', '−1 and 6'],
      correctOptionIndex: 1,
      displayAnswer: '2 and 3',
      explanation: 'Factorizing gives (x − 2)(x − 3) = 0, so x = 2 or x = 3.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'A quadratic equation can have at most two real roots.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Because the highest power of the variable is 2, it can have at most 2 real roots.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'If b² − 4ac < 0, the quadratic equation has two distinct real roots.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'A negative discriminant means the square root is imaginary, so there are no real roots.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'The expression b² − 4ac is called the ________ of a quadratic equation.',
      acceptedAnswers: ['discriminant'],
      displayAnswer: 'discriminant',
      explanation: 'The discriminant helps us determine the nature of the roots without solving the full equation.',
      difficulty: 'Easy',
    },
  ],
  Trigonometry: [
    {
      type: 'mcq',
      prompt: 'What is the value of sin 30°?',
      options: ['0', '1/2', '√3/2', '1'],
      correctOptionIndex: 1,
      displayAnswer: '1/2',
      explanation: 'From standard trigonometric ratios, sin 30° equals 1/2 (or 0.5).',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which fundamental identity is always true for any angle θ?',
      options: ['sin²θ − cos²θ = 1', 'sin²θ + cos²θ = 1', 'tan²θ + sec²θ = 1', 'sin θ × cos θ = 1'],
      correctOptionIndex: 1,
      displayAnswer: 'sin²θ + cos²θ = 1',
      explanation: 'By the Pythagorean theorem on a right triangle, opposite² + adjacent² = hypotenuse².',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'If tan A = 1 for an acute angle A, what is the measure of angle A?',
      options: ['30°', '45°', '60°', '90°'],
      correctOptionIndex: 1,
      displayAnswer: '45°',
      explanation: 'When angle A is 45°, the opposite and adjacent sides are equal, so tan 45° = 1.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'The value of cos 0° is equal to 1.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'As the angle approaches 0°, the adjacent side equals the hypotenuse, making cos 0° = 1.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'The reciprocal of sin θ is sec θ.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'The reciprocal of sin θ is cosec θ; sec θ is the reciprocal of cos θ.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'In a right-angled triangle, tan θ = Opposite side divided by ________ side.',
      acceptedAnswers: ['adjacent', 'base'],
      displayAnswer: 'adjacent',
      explanation: 'Remember SOH-CAH-TOA: Tangent = Opposite / Adjacent.',
      difficulty: 'Easy',
    },
  ],
  'Arithmetic Progressions': [
    {
      type: 'mcq',
      prompt: 'What is the common difference of the AP: 5, 9, 13, 17, ...?',
      options: ['2', '3', '4', '5'],
      correctOptionIndex: 2,
      displayAnswer: '4',
      explanation: 'Subtract any term from the next term: 9 − 5 = 4.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which formula gives the nth term (aₙ) of an Arithmetic Progression?',
      options: ['a + nd', 'a + (n − 1)d', 'a × rⁿ', '(n/2)(a + d)'],
      correctOptionIndex: 1,
      displayAnswer: 'a + (n − 1)d',
      explanation: 'The first term is a, and we add the common difference d a total of (n − 1) times.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'What is the 10th term of the AP: 2, 5, 8, ...?',
      options: ['27', '29', '30', '32'],
      correctOptionIndex: 1,
      displayAnswer: '29',
      explanation: 'Using a + (n − 1)d: 2 + (10 − 1)(3) = 2 + 27 = 29.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'The common difference of an AP can be negative or zero.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'A decreasing AP has negative d, and a constant AP like 7, 7, 7 has d = 0.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'The sequence 2, 4, 8, 16 is an Arithmetic Progression.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Its differences (2, 4, 8) are not constant; it multiplies by 2 each step.',
      difficulty: 'Easy',
    },
    {
      type: 'fill_blank',
      prompt: 'The fixed number added to each term to get the next term in an AP is the ________ difference.',
      acceptedAnswers: ['common'],
      displayAnswer: 'common',
      explanation: 'Every consecutive pair shares the exact same common difference d.',
      difficulty: 'Easy',
    },
  ],
  'Statistics & Probability': [
    {
      type: 'mcq',
      prompt: 'When a fair coin is tossed once, what is the probability of getting a head?',
      options: ['0', '1/4', '1/2', '1'],
      correctOptionIndex: 2,
      displayAnswer: '1/2',
      explanation: 'There is 1 favorable outcome (head) out of 2 equally likely outcomes.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which measure of central tendency is the most frequently occurring value?',
      options: ['Mean', 'Median', 'Mode', 'Range'],
      correctOptionIndex: 2,
      displayAnswer: 'Mode',
      explanation: 'Mode represents the observation that appears the maximum number of times.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'What is the median of the ordered data set: 3, 7, 9, 12, 15?',
      options: ['7', '9', '10', '12'],
      correctOptionIndex: 1,
      displayAnswer: '9',
      explanation: 'For 5 ordered values, the middle (3rd) value is 9.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'The probability of an impossible event is 0.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'All probabilities lie between 0 (impossible) and 1 (certain).',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'Probability of an event can be greater than 1.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Favorable outcomes cannot exceed total outcomes, so P(E) ≤ 1 always.',
      difficulty: 'Easy',
    },
    {
      type: 'fill_blank',
      prompt: 'For any event E, P(E) + P(not E) is always equal to ________.',
      acceptedAnswers: ['1', 'one'],
      displayAnswer: '1',
      explanation: 'Either the event happens or it does not, so the two probabilities sum to 1.',
      difficulty: 'Easy',
    },
  ],
};

const SCIENCE_BANK: Record<string, RawQuestion[]> = {
  'Motion & Force': [
    {
      type: 'mcq',
      prompt: 'What is the SI unit of force?',
      options: ['Joule', 'Watt', 'Newton', 'Pascal'],
      correctOptionIndex: 2,
      displayAnswer: 'Newton',
      explanation: 'Force is measured in Newtons (N), where 1 N = 1 kg·m/s².',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: "Which law states that 'F = ma' (Force equals mass times acceleration)?",
      options: [
        "Newton's First Law",
        "Newton's Second Law",
        "Newton's Third Law",
        'Law of Gravitation',
      ],
      correctOptionIndex: 1,
      displayAnswer: "Newton's Second Law",
      explanation: 'The rate of change of momentum is directly proportional to applied force, giving F = ma.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'A car travels 100 m in 5 s at constant speed. What is its speed?',
      options: ['10 m/s', '20 m/s', '25 m/s', '50 m/s'],
      correctOptionIndex: 1,
      displayAnswer: '20 m/s',
      explanation: 'Speed = Distance / Time = 100 m / 5 s = 20 m/s.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'Velocity includes both magnitude (speed) and direction.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Velocity is a vector quantity, whereas speed is only a scalar magnitude.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'An object moving in a circle at constant speed has zero acceleration.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Its direction changes continuously, so it experiences centripetal acceleration.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'The rate of change of velocity with respect to time is called ________.',
      acceptedAnswers: ['acceleration'],
      displayAnswer: 'acceleration',
      explanation: 'Acceleration measures how quickly velocity changes (a = (v − u) / t).',
      difficulty: 'Easy',
    },
  ],
  'Chemical Reactions': [
    {
      type: 'mcq',
      prompt: 'In a balanced chemical equation, which law is always obeyed?',
      options: [
        'Law of Conservation of Energy',
        'Law of Conservation of Mass',
        'Law of Inertia',
        'Ohms Law',
      ],
      correctOptionIndex: 1,
      displayAnswer: 'Law of Conservation of Mass',
      explanation: 'Atoms are neither created nor destroyed, so total mass of reactants equals products.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'A reaction that releases heat energy to the surroundings is called:',
      options: ['Endothermic', 'Exothermic', 'Electrolysis', 'Precipitation'],
      correctOptionIndex: 1,
      displayAnswer: 'Exothermic',
      explanation: 'Exo means "out" — exothermic reactions release heat (like burning fuel).',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'What is the chemical formula of rust formed on iron?',
      options: ['FeO', 'Fe₂O₃·xH₂O', 'FeS', 'FeCO₃'],
      correctOptionIndex: 1,
      displayAnswer: 'Fe₂O₃·xH₂O',
      explanation: 'Iron reacts with oxygen and moisture to form hydrated iron(III) oxide (rust).',
      difficulty: 'Exam Focus',
    },
    {
      type: 'true_false',
      prompt: 'Oxidation involves the gain of oxygen or loss of electrons.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Remember OIL RIG: Oxidation Is Loss (of electrons); Reduction Is Gain.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'Respiration inside our cells is an endothermic reaction.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Respiration breaks down glucose to release energy, making it exothermic.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'When two or more reactants combine to form a single product, it is a ________ reaction.',
      acceptedAnswers: ['combination', 'synthesis'],
      displayAnswer: 'combination',
      explanation: 'Example: 2H₂ + O₂ → 2H₂O is a classic combination reaction.',
      difficulty: 'Easy',
    },
  ],
  'Life Processes': [
    {
      type: 'mcq',
      prompt: 'Which green pigment in leaves traps sunlight for photosynthesis?',
      options: ['Hemoglobin', 'Chlorophyll', 'Melanin', 'Keratin'],
      correctOptionIndex: 1,
      displayAnswer: 'Chlorophyll',
      explanation: 'Chlorophyll inside chloroplasts absorbs light energy to convert CO₂ and water into glucose.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which part of the human body contains nephrons for filtering blood?',
      options: ['Lungs', 'Heart', 'Kidneys', 'Liver'],
      correctOptionIndex: 2,
      displayAnswer: 'Kidneys',
      explanation: 'Each kidney has millions of tiny filtering units called nephrons that form urine.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'In plants, water and minerals are transported upward mainly by:',
      options: ['Phloem', 'Xylem', 'Stomata', 'Epidermis'],
      correctOptionIndex: 1,
      displayAnswer: 'Xylem',
      explanation: 'Xylem carries water from roots to leaves, while phloem transports prepared food.',
      difficulty: 'Medium',
    },
    {
      type: 'true_false',
      prompt: 'Stomata open and close with the help of guard cells.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Guard cells swell to open stomata for gas exchange and shrink to close them.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'Arteries carry blood back toward the heart from the body organs.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Arteries carry blood away from the heart; veins bring blood back to the heart.',
      difficulty: 'Easy',
    },
    {
      type: 'fill_blank',
      prompt: 'The energy currency generated during cellular respiration is abbreviated as ________.',
      acceptedAnswers: ['atp'],
      displayAnswer: 'ATP',
      explanation: 'ATP (Adenosine Triphosphate) stores and transfers energy inside living cells.',
      difficulty: 'Medium',
    },
  ],
  'Light & Electricity': [
    {
      type: 'mcq',
      prompt: 'According to Ohm’s Law, what is the relation between voltage (V), current (I), and resistance (R)?',
      options: ['V = I + R', 'V = I / R', 'V = I × R', 'R = V × I'],
      correctOptionIndex: 2,
      displayAnswer: 'V = I × R',
      explanation: 'At constant temperature, potential difference is directly proportional to current (V = IR).',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which mirror is commonly used as a rear-view mirror in vehicles?',
      options: ['Plane mirror', 'Concave mirror', 'Convex mirror', 'Cylindrical mirror'],
      correctOptionIndex: 2,
      displayAnswer: 'Convex mirror',
      explanation: 'A convex mirror gives a wider field of view and always forms an erect, diminished image.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'What is the SI unit of electrical resistance?',
      options: ['Volt', 'Ampere', 'Ohm', 'Coulomb'],
      correctOptionIndex: 2,
      displayAnswer: 'Ohm',
      explanation: 'Resistance is measured in Ohms (Ω), named after Georg Simon Ohm.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'In a series circuit, the electric current is the same through every resistor.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Series components form a single path, so the exact same current flows through all of them.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'Light travels faster in glass than it travels in vacuum.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'Light travels fastest in vacuum (~3 × 10⁸ m/s) and slows down in denser media like glass.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'The SI unit of electric current is the ________.',
      acceptedAnswers: ['ampere', 'amp', 'amps', 'a'],
      displayAnswer: 'ampere',
      explanation: 'One ampere equals one coulomb of charge flowing past a point per second.',
      difficulty: 'Easy',
    },
  ],
};

function buildGenericQuestionsForChapter(
  subject: SubjectItem,
  chapterTitle: string,
  classLevel: ClassLevel
): RawQuestion[] {
  const cat = subject.category;

  if (cat === 'Mathematics') {
    return [
      {
        type: 'mcq',
        prompt: `In ${classLevel} ${subject.name}, what is the first essential step when solving a problem on ${chapterTitle}?`,
        options: [
          'Guess the final number immediately',
          'Identify given values and choose the relevant formula or property',
          'Skip units and signs',
          'Copy an answer from another chapter',
        ],
        correctOptionIndex: 1,
        displayAnswer: 'Identify given values and choose the relevant formula or property',
        explanation: 'Listing known values and matching them with the exact theorem reduces calculation errors.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: `Which habit best helps you verify your final answer in ${chapterTitle}?`,
        options: [
          'Substitute the result back into the original equation or condition',
          'Double the answer once',
          'Erase the working steps',
          'Ignore negative signs',
        ],
        correctOptionIndex: 0,
        displayAnswer: 'Substitute the result back into the original equation or condition',
        explanation: 'Back-substitution checks immediately whether your calculated value satisfies the question.',
        difficulty: 'Medium',
      },
      {
        type: 'mcq',
        prompt: `When simplifying algebraic expressions in ${chapterTitle}, which order of operations should be followed?`,
        options: ['Left to right only', 'BODMAS / PEMDAS', 'Addition before brackets', 'Subtraction first'],
        correctOptionIndex: 1,
        displayAnswer: 'BODMAS / PEMDAS',
        explanation: 'Evaluating Brackets, Orders/Exponents, Division/Multiplication, and Addition/Subtraction keeps results consistent.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: `Checking signs (+ or −) and units is important for full marks in ${chapterTitle}.`,
        correctBoolean: true,
        displayAnswer: 'True',
        explanation: 'A single sign flip or missing unit changes the mathematical meaning of the final answer.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: `In ${subject.name}, memorizing final numbers without knowing the formula works for new exam problems.`,
        correctBoolean: false,
        displayAnswer: 'False',
        explanation: 'Understanding the method and formula lets you solve unfamiliar values on any test.',
        difficulty: 'Easy',
      },
      {
        type: 'fill_blank',
        prompt: 'A proven mathematical statement used to solve problems in a chapter is called a ________.',
        acceptedAnswers: ['theorem', 'formula', 'rule', 'identity'],
        displayAnswer: 'theorem',
        explanation: 'Theorems and formulas capture general relationships that hold true across problems.',
        difficulty: 'Medium',
      },
    ];
  }

  if (cat === 'Science') {
    return [
      {
        type: 'mcq',
        prompt: `In ${classLevel} ${subject.name} (${chapterTitle}), why are standard SI units used in calculations?`,
        options: [
          'They make numbers longer',
          'They keep scientific measurements uniform worldwide',
          'They avoid writing formulas',
          'They only work for Biology',
        ],
        correctOptionIndex: 1,
        displayAnswer: 'They keep scientific measurements uniform worldwide',
        explanation: 'SI units prevent confusion when comparing data and applying physics or chemistry laws.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: `Which approach is best when answering a 3-mark reasoning question from ${chapterTitle}?`,
        options: [
          'State the principle clearly and support it with an example or equation',
          'Write only one word',
          'Repeat the question twice',
          'Avoid labeling diagrams',
        ],
        correctOptionIndex: 0,
        displayAnswer: 'State the principle clearly and support it with an example or equation',
        explanation: 'Structured explanations with labeled diagrams or equations earn full credit in board exams.',
        difficulty: 'Medium',
      },
      {
        type: 'mcq',
        prompt: `What happens in a controlled science experiment related to ${chapterTitle}?`,
        options: [
          'Every variable is changed at once',
          'One variable is changed while others are kept constant',
          'No observations are recorded',
          'Results are guessed before measuring',
        ],
        correctOptionIndex: 1,
        displayAnswer: 'One variable is changed while others are kept constant',
        explanation: 'Keeping other factors constant ensures the observed effect comes only from the tested variable.',
        difficulty: 'Medium',
      },
      {
        type: 'true_false',
        prompt: `Neat, labeled diagrams help explain processes and apparatus in ${chapterTitle}.`,
        correctBoolean: true,
        displayAnswer: 'True',
        explanation: 'Clear diagrams visually show relationships between parts, flows, or forces.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: `A scientific hypothesis is accepted as a law without experimental evidence.`,
        correctBoolean: false,
        displayAnswer: 'False',
        explanation: 'Scientific claims must be supported by repeatable observation and experiments.',
        difficulty: 'Easy',
      },
      {
        type: 'fill_blank',
        prompt: `The international system of measurement units used in ${subject.name} is abbreviated as ________.`,
        acceptedAnswers: ['si', 's.i'],
        displayAnswer: 'SI',
        explanation: 'SI stands for Système International (International System of Units).',
        difficulty: 'Easy',
      },
    ];
  }

  if (cat === 'Language') {
    return [
      {
        type: 'mcq',
        prompt: `When answering a comprehension passage in ${chapterTitle}, what should you do first?`,
        options: [
          'Pick the longest option without reading',
          'Read the passage carefully to identify the main idea and key details',
          'Skip the title and first paragraph',
          'Copy the entire paragraph',
        ],
        correctOptionIndex: 1,
        displayAnswer: 'Read the passage carefully to identify the main idea and key details',
        explanation: 'Understanding the central idea helps you answer both direct and inferential questions accurately.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: `Which part of a well-structured paragraph in ${chapterTitle} introduces its central point?`,
        options: ['Topic sentence', 'Footnote', 'Appendix', 'Index'],
        correctOptionIndex: 0,
        displayAnswer: 'Topic sentence',
        explanation: 'A clear topic sentence tells the reader what the paragraph will explain.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: `What improves clarity most in formal writing for ${subject.name}?`,
        options: [
          'Using accurate grammar, punctuation, and concise sentences',
          'Repeating the same sentence',
          'Using slang and emojis',
          'Leaving paragraphs unpunctuated',
        ],
        correctOptionIndex: 0,
        displayAnswer: 'Using accurate grammar, punctuation, and concise sentences',
        explanation: 'Concise, grammatically correct writing communicates ideas cleanly and scores higher.',
        difficulty: 'Medium',
      },
      {
        type: 'true_false',
        prompt: 'A synonym is a word that has a similar meaning to another word.',
        correctBoolean: true,
        displayAnswer: 'True',
        explanation: 'Synonyms share similar meanings (e.g., happy and joyful), while antonyms have opposite meanings.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: 'Proofreading for spelling and tense errors can be skipped in language exams.',
        correctBoolean: false,
        displayAnswer: 'False',
        explanation: 'A quick 2-minute check catches simple tense and spelling slips easily.',
        difficulty: 'Easy',
      },
      {
        type: 'fill_blank',
        prompt: 'A word that means the opposite of another word is called an ________.',
        acceptedAnswers: ['antonym'],
        displayAnswer: 'antonym',
        explanation: 'For example, "ancient" and "modern" are antonyms.',
        difficulty: 'Easy',
      },
    ];
  }

  if (cat === 'Humanities') {
    return [
      {
        type: 'mcq',
        prompt: `What is the most effective way to revise key events and concepts in ${chapterTitle}?`,
        options: [
          'Create timelines, flowcharts, and cause-and-effect points',
          'Skip maps and dates completely',
          'Read only the last sentence',
          'Avoid connecting events to outcomes',
        ],
        correctOptionIndex: 0,
        displayAnswer: 'Create timelines, flowcharts, and cause-and-effect points',
        explanation: 'Timelines and cause-and-effect summaries make historical and civic developments easy to recall.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: `In ${classLevel} ${subject.name}, what does a map legend (key) show?`,
        options: [
          'The author’s biography',
          'Symbols, colors, and patterns used on the map',
          'Only the title',
          'A list of exam dates',
        ],
        correctOptionIndex: 1,
        displayAnswer: 'Symbols, colors, and patterns used on the map',
        explanation: 'A map legend explains what every color, line, and symbol represents.',
        difficulty: 'Easy',
      },
      {
        type: 'mcq',
        prompt: 'Which term describes citizens choosing their leaders through free and fair elections?',
        options: ['Monarchy', 'Democracy', 'Dictatorship', 'Oligarchy'],
        correctOptionIndex: 1,
        displayAnswer: 'Democracy',
        explanation: 'In a democracy, governing power flows from the people through elected representatives.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: 'Understanding both the causes and consequences of an event strengthens Social Studies answers.',
        correctBoolean: true,
        displayAnswer: 'True',
        explanation: 'Examiners award higher marks for analytical links between causes, events, and impacts.',
        difficulty: 'Easy',
      },
      {
        type: 'true_false',
        prompt: 'Renewable resources like sunlight and wind run out after a single use.',
        correctBoolean: false,
        displayAnswer: 'False',
        explanation: 'Renewable resources replenish naturally over short timescales.',
        difficulty: 'Easy',
      },
      {
        type: 'fill_blank',
        prompt: 'The supreme written law that defines rights and duties in a democratic country is its ________.',
        acceptedAnswers: ['constitution'],
        displayAnswer: 'constitution',
        explanation: 'A constitution sets out the framework of government and guarantees fundamental rights.',
        difficulty: 'Medium',
      },
    ];
  }

  // Technology / IT / Computer Applications
  return [
    {
      type: 'mcq',
      prompt: `In ${chapterTitle}, what is a clear step-by-step procedure to solve a computing problem called?`,
      options: ['Hardware', 'Algorithm', 'Monitor', 'Pixel'],
      correctOptionIndex: 1,
      displayAnswer: 'Algorithm',
      explanation: 'An algorithm breaks a problem into unambiguous, ordered steps before writing code.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which type of loop repeats instructions as long as a condition remains true?',
      options: ['Comment', 'Variable', 'While loop', 'Constant'],
      correctOptionIndex: 2,
      displayAnswer: 'While loop',
      explanation: 'A while loop checks its condition before each pass and stops once the condition becomes false.',
      difficulty: 'Easy',
    },
    {
      type: 'mcq',
      prompt: 'Which practice keeps personal student accounts safest online?',
      options: [
        'Sharing passwords with friends',
        'Using a strong unique password and never sharing it',
        'Using "123456" everywhere',
        'Clicking every pop-up link',
      ],
      correctOptionIndex: 1,
      displayAnswer: 'Using a strong unique password and never sharing it',
      explanation: 'Strong, unique passwords prevent unauthorized access to personal files and accounts.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'Debugging is the process of finding and fixing errors in a program.',
      correctBoolean: true,
      displayAnswer: 'True',
      explanation: 'Testing code with sample inputs helps catch logic or syntax bugs early.',
      difficulty: 'Easy',
    },
    {
      type: 'true_false',
      prompt: 'RAM keeps all stored files permanently even after the computer is turned off.',
      correctBoolean: false,
      displayAnswer: 'False',
      explanation: 'RAM is temporary (volatile) memory; SSDs or hard drives store data permanently.',
      difficulty: 'Medium',
    },
    {
      type: 'fill_blank',
      prompt: 'A named container used in programming to store a value that can change is a ________.',
      acceptedAnswers: ['variable'],
      displayAnswer: 'variable',
      explanation: 'Variables hold numbers, text, or boolean states while a program runs.',
      difficulty: 'Easy',
    },
  ];
}

function resolveRawQuestions(
  subject: SubjectItem,
  chapterTitle: string,
  classLevel: ClassLevel
): RawQuestion[] {
  if (MATH_BANK[chapterTitle]) return MATH_BANK[chapterTitle];
  if (SCIENCE_BANK[chapterTitle]) return SCIENCE_BANK[chapterTitle];

  // Match Inter Physics/Chemistry/Biology topics nicely to relevant real banks when appropriate
  const lower = chapterTitle.toLowerCase();
  if (lower.includes('motion') || lower.includes('laws') || lower.includes('work')) {
    return SCIENCE_BANK['Motion & Force'];
  }
  if (lower.includes('electric') || lower.includes('optics') || lower.includes('light')) {
    return SCIENCE_BANK['Light & Electricity'];
  }
  if (lower.includes('reaction') || lower.includes('bond') || lower.includes('kinetics') || lower.includes('equilibrium')) {
    return SCIENCE_BANK['Chemical Reactions'];
  }
  if (lower.includes('photosynthesis') || lower.includes('cell') || lower.includes('anatomy') || lower.includes('reproduction')) {
    return SCIENCE_BANK['Life Processes'];
  }
  if (lower.includes('quadratic') || lower.includes('polynomial')) {
    return MATH_BANK['Quadratic Equations'];
  }
  if (lower.includes('trig')) {
    return MATH_BANK.Trigonometry;
  }
  if (lower.includes('probability') || lower.includes('statistics')) {
    return MATH_BANK['Statistics & Probability'];
  }

  return buildGenericQuestionsForChapter(subject, chapterTitle, classLevel);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function getPracticeTestsForScope(params: {
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
}): {
  subjects: SubjectItem[];
  chapterTests: PracticeTestDefinition[];
  timedSubjectTests: PracticeTestDefinition[];
} {
  const isIntermediate = params.classLevel === 'Class 11' || params.classLevel === 'Class 12';
  const subjects = isIntermediate
    ? getSubjectsForSelection({
        institutionType: 'intermediate',
        board: params.board,
        intermediateYear: params.classLevel === 'Class 12' ? 'Second Year' : 'First Year',
        intermediateGroup: params.intermediateGroup || 'MPC',
      })
    : getSubjectsForSelection({
        institutionType: 'school',
        board: params.board,
        schoolClass: params.classLevel as SchoolClass,
      });

  const chapterTests: PracticeTestDefinition[] = [];
  const timedSubjectTests: PracticeTestDefinition[] = [];
  const classSlug = slugify(params.classLevel);
  const boardSlug = slugify(params.board);
  const groupSlug = isIntermediate ? `-${slugify(params.intermediateGroup || 'MPC')}` : '';

  for (const subject of subjects) {
    const subjectAllQuestions: PracticeQuestion[] = [];

    subject.topics.forEach((chapterTitle, index) => {
      const chSlug = slugify(chapterTitle);
      const raw = resolveRawQuestions(subject, chapterTitle, params.classLevel);
      const testId = `test-${classSlug}-${boardSlug}${groupSlug}-${subject.id}-ch${index + 1}`;

      const questions: PracticeQuestion[] = raw.map((q, qIdx) => ({
        ...q,
        id: `${testId}-q${qIdx + 1}`,
        subjectId: subject.id,
        subjectName: subject.name,
        chapterTitle,
      }));

      subjectAllQuestions.push(...questions);

      chapterTests.push({
        id: testId,
        title: `${chapterTitle} — Chapter Test`,
        subtitle: `${subject.name} · Chapter ${index + 1} · MCQ, True/False & Fill in the Blank`,
        kind: 'chapter',
        classLevel: params.classLevel,
        board: params.board,
        intermediateGroup: isIntermediate ? params.intermediateGroup || 'MPC' : undefined,
        subjectId: subject.id,
        subjectName: subject.name,
        chapterTitle,
        durationSeconds: 300, // 5 min when timer is enabled
        isTimerRequired: false,
        questions,
      });
    });

    // Build one Timed Subject Mock Test (up to 10 mixed questions across chapters, 10:00 timer)
    const uniqueMixed: PracticeQuestion[] = [];
    const seenPrompts = new Set<string>();
    for (let r = 0; r < 6 && uniqueMixed.length < 10; r += 1) {
      for (const topicIdx of subject.topics.keys()) {
        if (uniqueMixed.length >= 10) break;
        const candidate = subjectAllQuestions.find(
          (q) =>
            q.chapterTitle === subject.topics[topicIdx] &&
            q.id.endsWith(`-q${r + 1}`) &&
            !seenPrompts.has(q.prompt)
        );
        if (candidate) {
          seenPrompts.add(candidate.prompt);
          uniqueMixed.push({
            ...candidate,
            id: `timed-${subject.id}-q${uniqueMixed.length + 1}`,
          });
        }
      }
    }

    if (uniqueMixed.length >= 4) {
      timedSubjectTests.push({
        id: `timed-${classSlug}-${boardSlug}${groupSlug}-${subject.id}`,
        title: `${subject.name} — Timed Practice Test`,
        subtitle: `Mixed mock test across ${subject.topics.length} chapters · Auto-submitted when timer ends`,
        kind: 'subject_timed',
        classLevel: params.classLevel,
        board: params.board,
        intermediateGroup: isIntermediate ? params.intermediateGroup || 'MPC' : undefined,
        subjectId: subject.id,
        subjectName: subject.name,
        chapterTitle: `All ${subject.name} Chapters`,
        durationSeconds: uniqueMixed.length * 60, // 1 minute per question
        isTimerRequired: true,
        questions: uniqueMixed,
      });
    }
  }

  return { subjects, chapterTests, timedSubjectTests };
}
