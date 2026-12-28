import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  IntermediateYear,
  PracticeFollowUp,
  ProblemDifficulty,
  ProblemFormula,
  ProblemStep,
  SchoolClass,
  SolvedProblem,
  SolvedProblemKind,
  SubjectItem,
} from '../types/student';
import { getSubjectsForSelection } from './academicCatalog';

export const PROBLEM_CLASS_LEVELS: readonly ClassLevel[] = [
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
] as const;

export const PROBLEM_DIFFICULTIES: readonly ProblemDifficulty[] = [
  'Easy',
  'Medium',
  'Difficult',
] as const;

interface ProblemTemplate {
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
  additionalPractice: Omit<PracticeFollowUp, 'id'>[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
}

// Hand-crafted step-by-step mathematical & science numerical banks indexed by normalized chapter keyword
const CHAPTER_TEMPLATES: Record<string, ProblemTemplate[]> = {
  // === CLASS 6 MATH ===
  'number systems': [
    {
      topic: 'LCM & HCF Applications',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Finding HCF using Prime Factorization',
      question: 'Find the Highest Common Factor (HCF) of 24 and 36.',
      givenData: ['First number = 24', 'Second number = 36'],
      formulas: [
        { expression: 'HCF = Product of smallest powers of common prime factors', meaning: 'Pick only the prime numbers that appear in both lists, using the lowest count.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Prime factorize 24', work: '24 = 2 × 2 × 2 × 3 = 2³ × 3¹', explanation: 'Keep dividing 24 by the smallest prime number (2) until only 1 remains.' },
        { stepNumber: 2, title: 'Prime factorize 36', work: '36 = 2 × 2 × 3 × 3 = 2² × 3²', explanation: 'Break 36 down into prime factors in the exact same way.' },
        { stepNumber: 3, title: 'Multiply common primes with lowest powers', work: 'HCF = 2² × 3¹ = 4 × 3 = 12', explanation: 'Both share at least two 2s and one 3, so their product is the biggest number that divides both evenly.' },
      ],
      finalAnswer: 'HCF(24, 36) = 12',
      keyConceptTip: 'Always double-check by dividing both numbers by your HCF: 24 ÷ 12 = 2 and 36 ÷ 12 = 3 (no common factor left except 1).',
      additionalPractice: [
        { prompt: 'Find the HCF of 18 and 45.', hint: '18 = 2 × 3² and 45 = 3² × 5.', answer: '9' },
        { prompt: 'Find the LCM of 12 and 18.', hint: 'Take the highest power of every prime factor.', answer: '36' },
      ],
    },
    {
      topic: 'Place Value & Estimation',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Rounding and Estimating a Sum',
      question: 'Estimate the sum 4,782 + 2,315 by rounding each number to the nearest hundred.',
      givenData: ['First number = 4,782', 'Second number = 2,315'],
      formulas: [
        { expression: 'Tens digit ≥ 5 → Round up; Tens digit < 5 → Round down', meaning: 'Look one place to the right of the hundreds digit to decide.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Round 4,782 to the nearest hundred', work: 'Tens digit is 8 (≥ 5), so 4,782 → 4,800', explanation: 'Because 82 is closer to 100 than to 0, round up to the next hundred.' },
        { stepNumber: 2, title: 'Round 2,315 to the nearest hundred', work: 'Tens digit is 1 (< 5), so 2,315 → 2,300', explanation: 'Because 15 is closer to 0 than to 100, keep the hundred digit as 3.' },
        { stepNumber: 3, title: 'Add the rounded numbers', work: '4,800 + 2,300 = 7,100', explanation: 'Adding hundreds mentally is fast and accurate (48 + 23 = 71 hundreds).' },
      ],
      finalAnswer: 'Estimated sum = 7,100',
      keyConceptTip: 'Estimation helps you catch silly mistakes in exams—the exact sum (7,097) is right next to 7,100.',
      additionalPractice: [
        { prompt: 'Estimate 6,490 − 1,820 to the nearest hundred.', hint: 'Round to 6,500 and 1,800.', answer: '4,700' },
        { prompt: 'Find the difference between the place value and face value of 6 in 5,642.', hint: 'Place value = 600; face value = 6.', answer: '594' },
      ],
    },
    {
      topic: 'LCM & HCF Applications',
      difficulty: 'Difficult',
      kind: 'math',
      title: 'Bells Ringing Together (Word Problem)',
      question: 'Three school bells ring at intervals of 12, 15, and 18 minutes. If they ring together at 8:00 AM, when will they next ring together?',
      givenData: ['Intervals: 12 min, 15 min, 18 min', 'Start time: 8:00 AM'],
      formulas: [
        { expression: 'Next common time = Start time + LCM(intervals)', meaning: 'We want the smallest number of minutes that is a multiple of all three intervals.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Prime factorize all three numbers', work: '12 = 2² × 3, 15 = 3 × 5, 18 = 2 × 3²', explanation: 'Break each interval into prime building blocks.' },
        { stepNumber: 2, title: 'Calculate the LCM', work: 'LCM = 2² × 3² × 5 = 4 × 9 × 5 = 180 minutes', explanation: 'Multiply the highest power of every prime that appears.' },
        { stepNumber: 3, title: 'Convert minutes to hours and add', work: '180 ÷ 60 = 3 hours → 8:00 AM + 3 hours = 11:00 AM', explanation: 'Since 1 hour has 60 minutes, 180 minutes equals exactly 3 hours.' },
      ],
      finalAnswer: '11:00 AM',
      keyConceptTip: 'Whenever a question says "ring together", "meet again", or "smallest common time", think LCM.',
      additionalPractice: [
        { prompt: 'Two runners take 4 min and 6 min to complete a lap. After how many minutes will they meet at the start?', hint: 'Find LCM(4, 6).', answer: '12 minutes' },
        { prompt: 'If HCF(a, b) = 6 and LCM(a, b) = 72 with a = 18, find b.', hint: 'Use a × b = HCF × LCM.', answer: '24' },
      ],
    },
  ],

  'fractions & decimals': [
    {
      topic: 'Adding Unlike Fractions',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Adding Fractions with Different Denominators',
      question: 'Add 2/5 and 3/10.',
      givenData: ['First fraction = 2/5', 'Second fraction = 3/10'],
      formulas: [
        { expression: 'a/b + c/d = (ad + bc) / (bd) or use LCM of denominators', meaning: 'Convert both fractions to the same bottom number before adding the tops.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find LCM of denominators', work: 'LCM(5, 10) = 10', explanation: '10 is already a multiple of 5, so 10 is the simplest common denominator.' },
        { stepNumber: 2, title: 'Rewrite 2/5 with denominator 10', work: '2/5 = (2 × 2) / (5 × 2) = 4/10', explanation: 'Multiply top and bottom by 2 so the value of the fraction stays identical.' },
        { stepNumber: 3, title: 'Add the numerators', work: '4/10 + 3/10 = 7/10', explanation: 'Now that the denominators match, simply add 4 + 3.' },
      ],
      finalAnswer: '7/10 (or 0.7)',
      keyConceptTip: 'Never add denominators directly! Only add the numerators once the denominators match.',
      additionalPractice: [
        { prompt: 'Find the sum: 1/4 + 3/8.', hint: 'Rewrite 1/4 as 2/8.', answer: '5/8' },
        { prompt: 'Convert 7/20 into a decimal.', hint: 'Multiply top and bottom by 5 to make the denominator 100.', answer: '0.35' },
      ],
    },
  ],

  'mensuration': [
    {
      topic: 'Perimeter & Area of Rectangles',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Cost of Fencing a Rectangular Garden',
      question: 'A rectangular garden is 25 m long and 15 m wide. Find the cost of fencing it at ₹18 per metre.',
      givenData: ['Length (l) = 25 m', 'Breadth (b) = 15 m', 'Rate = ₹18/m'],
      formulas: [
        { expression: 'Perimeter = 2(l + b)', meaning: 'Fencing goes around the boundary, so we need the perimeter, not the area.' },
        { expression: 'Cost = Perimeter × Rate', meaning: 'Multiply total metres of fence by cost per metre.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Calculate the perimeter', work: 'P = 2(25 + 15) = 2(40) = 80 m', explanation: 'Add length and breadth first, then double it to cover all 4 sides.' },
        { stepNumber: 2, title: 'Multiply by fencing rate', work: 'Cost = 80 × 18 = ₹1,440', explanation: 'Each metre costs ₹18, so 80 metres cost 80 × 18.' },
      ],
      finalAnswer: '₹1,440',
      keyConceptTip: 'Boundary words ("fence", "border", "frame") mean Perimeter. Inside surface words ("carpet", "paint", "tiles") mean Area.',
      additionalPractice: [
        { prompt: 'Find the area of the same 25 m × 15 m garden.', hint: 'Use Area = l × b.', answer: '375 m²' },
        { prompt: 'Find the side of a square whose perimeter is 48 cm.', hint: 'Perimeter of square = 4 × side.', answer: '12 cm' },
      ],
    },
  ],

  // === CLASS 7-8 MATH ===
  'simple equations': [
    {
      topic: 'Linear Equations in One Variable',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Solving a Two-Step Linear Equation',
      question: 'Solve for x: 3x + 7 = 22.',
      givenData: ['Equation: 3x + 7 = 22'],
      formulas: [
        { expression: 'Keep both sides balanced', meaning: 'Whatever operation you do to one side, do the exact same to the other side.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Remove the constant term (+7)', work: '3x = 22 − 7 = 15', explanation: 'Subtract 7 from both sides to isolate the term with x.' },
        { stepNumber: 2, title: 'Divide both sides by 3', work: 'x = 15 ÷ 3 = 5', explanation: 'Because x is multiplied by 3, divide by 3 to get x alone.' },
        { stepNumber: 3, title: 'Verify your answer', work: '3(5) + 7 = 15 + 7 = 22 ✓', explanation: 'Substitute x = 5 back into the original equation to confirm LHS = RHS.' },
      ],
      finalAnswer: 'x = 5',
      keyConceptTip: 'When moving a term across the "=" sign, flip its operation: + becomes −, and × becomes ÷.',
      additionalPractice: [
        { prompt: 'Solve: 4y − 5 = 19.', hint: 'Add 5 to both sides first.', answer: 'y = 6' },
        { prompt: 'Solve: 2(x + 3) = 16.', hint: 'Divide both sides by 2 first.', answer: 'x = 5' },
      ],
    },
  ],

  'linear equations': [
    {
      topic: 'Word Problems with Equations',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Age Problem Using Linear Equations',
      question: 'Riya is 5 years older than her brother. If the sum of their ages is 29 years, find both of their ages.',
      givenData: ['Difference = 5 years', 'Sum of ages = 29 years'],
      formulas: [
        { expression: 'x + (x + 5) = 29', meaning: 'Let the younger sibling’s age be x so Riya’s age is x + 5.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Set up the equation', work: 'Let brother’s age = x; Riya’s age = x + 5 → x + x + 5 = 29', explanation: 'Translating sentences into algebra makes the relationship clear.' },
        { stepNumber: 2, title: 'Combine like terms and solve', work: '2x + 5 = 29 → 2x = 24 → x = 12', explanation: 'Subtract 5 from both sides, then divide by 2.' },
        { stepNumber: 3, title: 'Find Riya’s age', work: 'Riya = 12 + 5 = 17 years', explanation: 'Check: 12 + 17 = 29 years ✓.' },
      ],
      finalAnswer: 'Brother is 12 years old, Riya is 17 years old',
      keyConceptTip: 'Always answer what the question asks—both ages—not just the value of x!',
      additionalPractice: [
        { prompt: 'The sum of two consecutive integers is 53. Find the numbers.', hint: 'Use x and x + 1.', answer: '26 and 27' },
        { prompt: 'Solve: 5x − 3 = 2x + 9.', hint: 'Bring x terms to the left side.', answer: 'x = 4' },
      ],
    },
  ],

  // === CLASS 9 MATH ===
  'polynomials': [
    {
      topic: 'Remainder Theorem',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Finding Remainder Without Long Division',
      question: 'Find the remainder when p(x) = x³ − 3x² + 2x + 5 is divided by (x − 2).',
      givenData: ['p(x) = x³ − 3x² + 2x + 5', 'Divisor = (x − 2)'],
      formulas: [
        { expression: 'Remainder = p(a) when dividing by (x − a)', meaning: 'Set the divisor equal to 0, solve for x, and plug that value directly into p(x).' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find the zero of the divisor', work: 'x − 2 = 0 ⇒ x = 2', explanation: 'This gives the value a = 2.' },
        { stepNumber: 2, title: 'Substitute x = 2 into p(x)', work: 'p(2) = (2)³ − 3(2)² + 2(2) + 5', explanation: 'Replace every x carefully with 2 using brackets.' },
        { stepNumber: 3, title: 'Simplify carefully', work: 'p(2) = 8 − 12 + 4 + 5 = 5', explanation: 'Compute powers first: 2³ = 8 and 3×4 = 12, then add/subtract left to right.' },
      ],
      finalAnswer: 'Remainder = 5',
      keyConceptTip: 'If p(a) turns out to be 0, then (x − a) is an exact factor of p(x) (Factor Theorem)!',
      additionalPractice: [
        { prompt: 'Find the remainder when x² − 5x + 6 is divided by (x − 3).', hint: 'Compute p(3).', answer: '0 (so x − 3 is a factor)' },
        { prompt: 'Factorize x² + 7x + 12.', hint: 'Find two numbers that multiply to 12 and add to 7.', answer: '(x + 3)(x + 4)' },
      ],
    },
  ],

  'surface areas & volumes': [
    {
      topic: 'Volume of a Cylinder',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Water Capacity of a Cylindrical Tank',
      question: 'Find the volume of a cylindrical tank of radius 7 cm and height 10 cm. (Use π = 22/7)',
      givenData: ['Radius (r) = 7 cm', 'Height (h) = 10 cm', 'π = 22/7'],
      formulas: [
        { expression: 'V = πr²h', meaning: 'Volume is base circle area (πr²) multiplied by the height (h).' },
      ],
      steps: [
        { stepNumber: 1, title: 'Substitute values into the formula', work: 'V = (22/7) × 7 × 7 × 10', explanation: 'Writing r² as 7 × 7 makes cancelling with /7 super easy.' },
        { stepNumber: 2, title: 'Cancel common factor 7', work: 'V = 22 × 7 × 10 = 1,540 cm³', explanation: 'One 7 cancels with the denominator 7; then 22 × 7 = 154, times 10 = 1,540.' },
      ],
      finalAnswer: 'Volume = 1,540 cm³ (or 1.54 litres)',
      keyConceptTip: 'Remember unit conversion: 1,000 cm³ = 1 litre.',
      additionalPractice: [
        { prompt: 'Find the curved surface area (CSA) of the same cylinder.', hint: 'CSA = 2πrh.', answer: '440 cm²' },
        { prompt: 'Find the volume of a cone with radius 7 cm and height 12 cm.', hint: 'Cone volume = (1/3)πr²h.', answer: '616 cm³' },
      ],
    },
  ],

  // === CLASS 10 MATH ===
  'quadratic equations': [
    {
      topic: 'Solving by Factorization',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Splitting the Middle Term',
      question: 'Solve the quadratic equation x² − 7x + 12 = 0 by factorization.',
      givenData: ['a = 1, b = −7, c = 12'],
      formulas: [
        { expression: 'Find p, q such that p + q = b and p × q = a × c', meaning: 'Split the middle term (−7x) into two terms that multiply to +12.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find the number pair', work: 'p = −3, q = −4 (since −3 + (−4) = −7 and (−3)(−4) = +12)', explanation: 'Because the product is positive (+12) and the sum is negative (−7), both numbers are negative.' },
        { stepNumber: 2, title: 'Rewrite and factor by grouping', work: 'x² − 3x − 4x + 12 = 0 → x(x − 3) − 4(x − 3) = 0 → (x − 3)(x − 4) = 0', explanation: 'Pull out the common factor from each pair; (x − 3) matches in both.' },
        { stepNumber: 3, title: 'Set each bracket to zero', work: 'x − 3 = 0 ⇒ x = 3; x − 4 = 0 ⇒ x = 4', explanation: 'If two numbers multiply to zero, at least one of them must be zero.' },
      ],
      finalAnswer: 'x = 3 or x = 4',
      keyConceptTip: 'Check your roots quickly: sum of roots = −b/a = 7 (3+4 ✓), product of roots = c/a = 12 (3×4 ✓).',
      additionalPractice: [
        { prompt: 'Solve x² + 5x + 6 = 0.', hint: 'Split 5x into 2x + 3x.', answer: 'x = −2 or x = −3' },
        { prompt: 'Solve x² − 9 = 0.', hint: 'Use a² − b² = (a − b)(a + b).', answer: 'x = 3 or x = −3' },
      ],
    },
    {
      topic: 'Nature of Roots & Discriminant',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Finding k for Equal Real Roots',
      question: 'Find the value of k if the quadratic equation 2x² + kx + 3 = 0 has two equal real roots.',
      givenData: ['a = 2', 'b = k', 'c = 3', 'Condition: equal real roots'],
      formulas: [
        { expression: 'D = b² − 4ac', meaning: 'The discriminant tells us how many real solutions exist.' },
        { expression: 'D = 0 for equal real roots', meaning: 'When D is zero, both roots equal −b/(2a).' },
      ],
      steps: [
        { stepNumber: 1, title: 'Write the discriminant condition', work: 'b² − 4ac = 0', explanation: 'Equal roots happen exactly when D equals zero.' },
        { stepNumber: 2, title: 'Substitute a = 2, b = k, c = 3', work: 'k² − 4(2)(3) = 0 ⇒ k² − 24 = 0', explanation: 'Calculate 4 × 2 × 3 = 24.' },
        { stepNumber: 3, title: 'Solve for k', work: 'k² = 24 ⇒ k = ±√24 = ±2√6', explanation: 'Remember both positive and negative square roots satisfy k² = 24.' },
      ],
      finalAnswer: 'k = ±2√6',
      keyConceptTip: 'Don’t forget the ± sign whenever taking the square root of a variable squared!',
      additionalPractice: [
        { prompt: 'Find the discriminant of x² − 4x + 4 = 0 and state the nature of roots.', hint: 'D = (−4)² − 4(1)(4).', answer: 'D = 0; real and equal roots' },
        { prompt: 'Find the nature of roots of x² + x + 1 = 0.', hint: 'Check if D is negative.', answer: 'D = −3 < 0; no real roots' },
      ],
    },
    {
      topic: 'Quadratic Formula Applications',
      difficulty: 'Difficult',
      kind: 'math',
      title: 'Speed of a Train (Quadratic Word Problem)',
      question: 'A train travels 360 km at a uniform speed. If the speed had been 5 km/h more, it would have taken 1 hour less. Find the original speed.',
      givenData: ['Distance = 360 km', 'Speed increase = +5 km/h', 'Time saved = 1 hour'],
      formulas: [
        { expression: 'Time = Distance / Speed', meaning: 'Higher speed means lower travel time for the same distance.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Form the time equation', work: '360/x − 360/(x + 5) = 1', explanation: 'Original time minus faster time equals 1 hour saved.' },
        { stepNumber: 2, title: 'Clear fractions into a quadratic', work: '360(x + 5) − 360x = x(x + 5) ⇒ 1800 = x² + 5x ⇒ x² + 5x − 1800 = 0', explanation: 'Multiply every term by x(x + 5) to remove denominators.' },
        { stepNumber: 3, title: 'Factorize and discard negative speed', work: '(x + 45)(x − 40) = 0 ⇒ x = 40 or x = −45', explanation: 'Speed cannot be negative, so reject x = −45.' },
      ],
      finalAnswer: 'Original speed = 40 km/h',
      keyConceptTip: 'Verify: 360/40 = 9 hours, and 360/45 = 8 hours. Difference = 1 hour ✓!',
      additionalPractice: [
        { prompt: 'Find two consecutive positive integers whose product is 306.', hint: 'Form x(x + 1) = 306.', answer: '17 and 18' },
        { prompt: 'Solve using quadratic formula: 2x² − 7x + 3 = 0.', hint: 'x = [7 ± √(49 − 24)] / 4.', answer: 'x = 3 or x = 1/2' },
      ],
    },
  ],

  'trigonometry': [
    {
      topic: 'Trigonometric Ratios',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Finding cos A and tan A from sin A',
      question: 'If sin A = 3/5 in a right-angled triangle (A is acute), find cos A and tan A.',
      givenData: ['sin A = Opposite / Hypotenuse = 3 / 5'],
      formulas: [
        { expression: 'H² = P² + B² (Pythagoras)', meaning: 'Find the missing adjacent side (Base) using the right triangle sides.' },
        { expression: 'cos A = B/H,  tan A = P/B', meaning: 'SOH-CAH-TOA ratios from the angle A.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find Base (B) using Pythagoras', work: '5² = 3² + B² ⇒ 25 = 9 + B² ⇒ B² = 16 ⇒ B = 4', explanation: '3-4-5 is a classic Pythagorean triple.' },
        { stepNumber: 2, title: 'Write cos A and tan A', work: 'cos A = 4/5,  tan A = 3/4', explanation: 'Substitute P = 3, B = 4, H = 5 into the ratio definitions.' },
      ],
      finalAnswer: 'cos A = 4/5, tan A = 3/4',
      keyConceptTip: 'Always sketch a quick right triangle and label Opposite (P), Adjacent (B), and Hypotenuse (H).',
      additionalPractice: [
        { prompt: 'Find the value of sin²30° + cos²30°.', hint: 'Recall sin²θ + cos²θ = 1.', answer: '1' },
        { prompt: 'If tan θ = 1, find the acute angle θ.', hint: 'When is opposite equal to adjacent?', answer: '45°' },
      ],
    },
    {
      topic: 'Heights & Distances',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Height of a Tower from Angle of Elevation',
      question: 'From a point 20 m away from the foot of a tower, the angle of elevation to the top is 60°. Find the height of the tower.',
      givenData: ['Base distance = 20 m', 'Angle of elevation (θ) = 60°'],
      formulas: [
        { expression: 'tan θ = Height / Base', meaning: 'Tangent connects the opposite side (height) directly to the adjacent side (distance).' },
      ],
      steps: [
        { stepNumber: 1, title: 'Set up the trigonometric equation', work: 'tan 60° = h / 20', explanation: 'Height is opposite the 60° angle and 20 m is adjacent.' },
        { stepNumber: 2, title: 'Substitute tan 60° = √3', work: '√3 = h / 20 ⇒ h = 20√3 ≈ 34.64 m', explanation: 'Multiply both sides by 20 to isolate the height h.' },
      ],
      finalAnswer: 'Height = 20√3 m (≈ 34.64 m)',
      keyConceptTip: 'Memorize tan 30° = 1/√3, tan 45° = 1, and tan 60° = √3—these appear in almost every heights & distances problem.',
      additionalPractice: [
        { prompt: 'Find the height of a pole if its shadow equals its height.', hint: 'tan θ = 1 gives the sun’s angle.', answer: 'Angle of elevation = 45°' },
        { prompt: 'If distance is 30 m and angle is 30°, find tower height.', hint: 'h = 30 × (1/√3).', answer: '10√3 m (≈ 17.32 m)' },
      ],
    },
  ],

  'arithmetic progressions': [
    {
      topic: 'nth Term of an AP',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Finding the 10th Term of an AP',
      question: 'Find the 10th term of the Arithmetic Progression: 2, 7, 12, ...',
      givenData: ['First term (a) = 2', 'Common difference (d) = 7 − 2 = 5', 'n = 10'],
      formulas: [
        { expression: 'aₙ = a + (n − 1)d', meaning: 'To jump from the 1st term to the nth term, add the step d exactly (n − 1) times.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Identify a, d, and n', work: 'a = 2, d = 5, n = 10', explanation: 'Check d: 12 − 7 = 5 as well, confirming it is a true AP.' },
        { stepNumber: 2, title: 'Substitute into the nth-term formula', work: 'a₁₀ = 2 + (10 − 1)(5) = 2 + 45 = 47', explanation: 'Subtract 1 from 10 first (9), multiply by 5 (45), then add 2.' },
      ],
      finalAnswer: 'a₁₀ = 47',
      keyConceptTip: 'A common mistake is using n×d instead of (n−1)×d. Remember the 1st term already starts at a!',
      additionalPractice: [
        { prompt: 'Find the sum of the first 10 terms of 2, 7, 12, ...', hint: 'Sₙ = (n/2)(a + aₙ).', answer: '245' },
        { prompt: 'Which term of the AP 3, 8, 13, ... is 78?', hint: 'Set 3 + (n − 1)5 = 78.', answer: '16th term' },
      ],
    },
  ],

  'statistics & probability': [
    {
      topic: 'Classical Probability',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Probability of Drawing a Red Ball',
      question: 'A bag contains 3 red balls, 5 blue balls, and 2 green balls. One ball is drawn at random. Find the probability of getting a red ball.',
      givenData: ['Red = 3', 'Blue = 5', 'Green = 2', 'Total balls = 10'],
      formulas: [
        { expression: 'P(E) = Favourable outcomes / Total outcomes', meaning: 'Divide how many outcomes match your event by all equally likely outcomes.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Count total outcomes', work: 'Total = 3 + 5 + 2 = 10', explanation: 'Every ball is equally likely to be picked.' },
        { stepNumber: 2, title: 'Divide favourable by total', work: 'P(Red) = 3 / 10 = 0.3', explanation: 'There are 3 red balls out of 10 total.' },
      ],
      finalAnswer: 'P(Red) = 3/10 (or 0.3)',
      keyConceptTip: 'Probability is always between 0 and 1 (never negative and never greater than 1).',
      additionalPractice: [
        { prompt: 'Find the probability of NOT getting a red ball from the same bag.', hint: 'P(not E) = 1 − P(E).', answer: '7/10 (or 0.7)' },
        { prompt: 'Find the mean of the numbers 4, 8, 6, 10, 12.', hint: 'Sum all numbers and divide by 5.', answer: '8' },
      ],
    },
  ],

  // === SCIENCE / PHYSICS NUMERICALS ===
  'heat & light': [
    {
      topic: 'Speed & Distance Numerical',
      difficulty: 'Easy',
      kind: 'science_numerical',
      title: 'Average Speed of a School Bus',
      question: 'A school bus covers a distance of 18 km in 30 minutes. Calculate its average speed in km/h.',
      givenData: ['Distance (d) = 18 km', 'Time (t) = 30 min = 0.5 h'],
      formulas: [
        { expression: 'Speed = Distance / Time', meaning: 'Speed tells us how far an object moves in one unit of time.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Convert time into hours', work: '30 min ÷ 60 = 0.5 hours', explanation: 'To get speed in km/h, distance must be in km and time in hours.' },
        { stepNumber: 2, title: 'Divide distance by time', work: 'Speed = 18 / 0.5 = 36 km/h', explanation: 'Dividing by 0.5 is the same as multiplying by 2.' },
      ],
      finalAnswer: 'Average speed = 36 km/h',
      keyConceptTip: 'Always check units before dividing! To convert km/h to m/s, multiply by 5/18.',
      additionalPractice: [
        { prompt: 'Convert 36 km/h into m/s.', hint: 'Multiply 36 by 5/18.', answer: '10 m/s' },
        { prompt: 'How far will a cyclist travel at 15 km/h in 2 hours?', hint: 'Distance = Speed × Time.', answer: '30 km' },
      ],
    },
  ],

  'motion & force': [
    {
      topic: 'Equations of Motion',
      difficulty: 'Easy',
      kind: 'science_numerical',
      title: 'Final Velocity with Uniform Acceleration',
      question: 'A car starts from rest and accelerates uniformly at 3 m/s² for 8 seconds. Find its final velocity.',
      givenData: ['Initial velocity (u) = 0 m/s (starts from rest)', 'Acceleration (a) = 3 m/s²', 'Time (t) = 8 s'],
      formulas: [
        { expression: 'v = u + at', meaning: 'Final velocity equals starting velocity plus total speed gained (a × t).' },
      ],
      steps: [
        { stepNumber: 1, title: 'List given values in SI units', work: 'u = 0 m/s, a = 3 m/s², t = 8 s', explanation: '"Starts from rest" always means u = 0.' },
        { stepNumber: 2, title: 'Substitute into v = u + at', work: 'v = 0 + (3 × 8) = 24 m/s', explanation: 'Every second the car gains 3 m/s, so after 8 s it reaches 24 m/s.' },
      ],
      finalAnswer: 'Final velocity v = 24 m/s',
      keyConceptTip: 'Memorize the three keyword clues: "starts from rest" → u = 0; "comes to a stop" → v = 0; "uniform velocity" → a = 0.',
      additionalPractice: [
        { prompt: 'Find the distance covered by the same car in 8 seconds.', hint: 'Use s = ut + ½at².', answer: '96 m' },
        { prompt: 'A force of 20 N acts on a 4 kg object. Find its acceleration.', hint: 'Use F = ma.', answer: '5 m/s²' },
      ],
    },
    {
      topic: 'Newton’s Second Law',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Force Needed to Stop a Moving Bicycle',
      question: 'A bicycle of mass 50 kg moves at 10 m/s. Brakes stop it completely in 5 seconds. Calculate the retarding force applied.',
      givenData: ['Mass (m) = 50 kg', 'Initial velocity (u) = 10 m/s', 'Final velocity (v) = 0 m/s', 'Time (t) = 5 s'],
      formulas: [
        { expression: 'a = (v − u) / t', meaning: 'Acceleration measures how fast velocity changes per second.' },
        { expression: 'F = m × a', meaning: 'Force is mass times acceleration (SI unit: Newton, N).' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find acceleration (deceleration)', work: 'a = (0 − 10) / 5 = −2 m/s²', explanation: 'The minus sign tells us the bicycle is slowing down.' },
        { stepNumber: 2, title: 'Calculate braking force', work: 'F = 50 × (−2) = −100 N', explanation: 'The negative sign means the force acts opposite to the direction of motion.' },
      ],
      finalAnswer: 'Retarding force = 100 N (opposite to motion)',
      keyConceptTip: '1 Newton (1 N) is the force needed to accelerate a 1 kg mass by 1 m/s².',
      additionalPractice: [
        { prompt: 'What is the momentum of the 50 kg bicycle at 10 m/s?', hint: 'p = m × v.', answer: '500 kg·m/s' },
        { prompt: 'Find the kinetic energy of a 2 kg ball moving at 6 m/s.', hint: 'KE = ½mv².', answer: '36 J' },
      ],
    },
  ],

  'force & motion': [
    {
      topic: 'Newton’s Second Law',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Work Done and Acceleration Problem',
      question: 'A constant force of 15 N pushes a 3 kg box across a smooth floor for 4 metres. Find the work done and acceleration produced.',
      givenData: ['Force (F) = 15 N', 'Mass (m) = 3 kg', 'Displacement (s) = 4 m'],
      formulas: [
        { expression: 'Work Done (W) = F × s', meaning: 'When force acts along motion, multiply force by distance moved.' },
        { expression: 'a = F / m', meaning: 'Rearrange F = ma to find acceleration.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Calculate work done', work: 'W = 15 × 4 = 60 J', explanation: 'Energy transferred in moving the box is 60 Joules.' },
        { stepNumber: 2, title: 'Calculate acceleration', work: 'a = 15 / 3 = 5 m/s²', explanation: 'Divide the applied force by the box’s mass.' },
      ],
      finalAnswer: 'Work done = 60 J; Acceleration = 5 m/s²',
      keyConceptTip: 'If displacement is perpendicular to force (like carrying a bag horizontally), work done against gravity is 0 J.',
      additionalPractice: [
        { prompt: 'Find the potential energy of a 5 kg stone lifted 4 m high (g = 10 m/s²).', hint: 'PE = mgh.', answer: '200 J' },
        { prompt: 'If 60 J of work is done in 12 seconds, find the power.', hint: 'Power = Work / Time.', answer: '5 W' },
      ],
    },
  ],

  'light & electricity': [
    {
      topic: 'Ohm’s Law',
      difficulty: 'Easy',
      kind: 'science_numerical',
      title: 'Current Through a Resistor',
      question: 'A resistor of resistance 12 Ω is connected across a 6 V battery. Find the electric current flowing through it.',
      givenData: ['Voltage (V) = 6 V', 'Resistance (R) = 12 Ω'],
      formulas: [
        { expression: 'V = I × R  ⇒  I = V / R', meaning: 'Current grows when voltage increases and shrinks when resistance increases.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Rearrange Ohm’s Law for I', work: 'I = V / R', explanation: 'Divide both sides of V = IR by R to solve for current I.' },
        { stepNumber: 2, title: 'Substitute V = 6 and R = 12', work: 'I = 6 / 12 = 0.5 A', explanation: 'SI unit of electric current is Ampere (A).' },
      ],
      finalAnswer: 'Current I = 0.5 A',
      keyConceptTip: 'Remember the Ohm’s Law triangle: cover V to see I×R, cover I to see V/R, cover R to see V/I.',
      additionalPractice: [
        { prompt: 'Find the power consumed by the same resistor.', hint: 'P = V × I.', answer: '3 W' },
        { prompt: 'Find the voltage needed to push 2 A through a 15 Ω resistor.', hint: 'V = I × R.', answer: '30 V' },
      ],
    },
    {
      topic: 'Resistors in Series & Parallel',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Equivalent Resistance in Parallel',
      question: 'Two resistors of 6 Ω and 3 Ω are connected in parallel across a 12 V battery. Find the equivalent resistance and total current.',
      givenData: ['R₁ = 6 Ω', 'R₂ = 3 Ω', 'Battery voltage (V) = 12 V'],
      formulas: [
        { expression: '1/Rₚ = 1/R₁ + 1/R₂', meaning: 'Parallel branches give current extra paths, so total resistance becomes smaller than either resistor.' },
        { expression: 'I = V / Rₚ', meaning: 'Use Ohm’s Law with total parallel resistance.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find 1/Rₚ', work: '1/Rₚ = 1/6 + 1/3 = 1/6 + 2/6 = 3/6 = 1/2', explanation: 'Convert 1/3 to 2/6 so denominators match, then add.' },
        { stepNumber: 2, title: 'Take the reciprocal for Rₚ', work: 'Rₚ = 2 Ω', explanation: 'Students often stop at 1/Rₚ—always flip the fraction at the end!' },
        { stepNumber: 3, title: 'Calculate total current', work: 'I = 12 / 2 = 6 A', explanation: 'Divide battery voltage (12 V) by total resistance (2 Ω).' },
      ],
      finalAnswer: 'Rₚ = 2 Ω; Total current I = 6 A',
      keyConceptTip: 'Quick sanity check: in parallel, Rₚ must always be LESS than the smallest individual resistor (2 Ω < 3 Ω ✓).',
      additionalPractice: [
        { prompt: 'Find the total resistance if 6 Ω and 3 Ω are connected in series instead.', hint: 'In series, Rₛ = R₁ + R₂.', answer: '9 Ω' },
        { prompt: 'Find the current flowing only through the 6 Ω resistor in the parallel circuit.', hint: 'Voltage across each parallel branch is 12 V.', answer: '2 A' },
      ],
    },
    {
      topic: 'Concave Mirror Formula',
      difficulty: 'Difficult',
      kind: 'science_numerical',
      title: 'Image Position Using Mirror Formula',
      question: 'An object is placed 30 cm in front of a concave mirror of focal length 15 cm. Find the position and nature of the image.',
      givenData: ['Object distance (u) = −30 cm', 'Focal length (f) = −15 cm (concave mirror)'],
      formulas: [
        { expression: '1/f = 1/v + 1/u', meaning: 'Sign convention: distances in front of the mirror are negative.' },
        { expression: 'm = −v / u', meaning: 'Negative magnification means the image is real and inverted.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Rearrange mirror formula for 1/v', work: '1/v = 1/f − 1/u = 1/(−15) − 1/(−30)', explanation: 'Be super careful with double negatives: −(−1/30) = +1/30.' },
        { stepNumber: 2, title: 'Simplify fractions', work: '1/v = −2/30 + 1/30 = −1/30 ⇒ v = −30 cm', explanation: 'Image forms 30 cm in front of the mirror (at the centre of curvature C).' },
        { stepNumber: 3, title: 'Find magnification and nature', work: 'm = −(−30)/(−30) = −1', explanation: '|m| = 1 means same size; minus sign means real and inverted.' },
      ],
      finalAnswer: 'v = −30 cm; Real, inverted, and same size as the object',
      keyConceptTip: 'Notice that u = 2f (30 = 2 × 15). Whenever an object sits at C = 2f, the image always forms right back at C with the same size!',
      additionalPractice: [
        { prompt: 'For a convex mirror, is focal length f positive or negative?', hint: 'Convex mirror focus lies behind the mirror.', answer: 'Positive (+f)' },
        { prompt: 'Find the power of a convex lens of focal length +50 cm.', hint: 'P = 100 / f(cm).', answer: '+2 D (dioptres)' },
      ],
    },
  ],

  'current electricity': [
    {
      topic: 'Electric Power & Energy',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Electricity Cost of Using a Heater',
      question: 'An electric heater rated 1,500 W is used for 2 hours daily for 10 days. Calculate the energy consumed in kWh (units) and the cost at ₹6 per unit.',
      givenData: ['Power (P) = 1,500 W = 1.5 kW', 'Total time (t) = 2 × 10 = 20 h', 'Rate = ₹6/kWh'],
      formulas: [
        { expression: 'Energy (kWh) = Power (kW) × Time (hours)', meaning: '1 commercial electricity unit = 1 kWh.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Convert Watts to kilowatts', work: 'P = 1,500 ÷ 1,000 = 1.5 kW', explanation: '1 kW equals 1,000 W.' },
        { stepNumber: 2, title: 'Calculate total units consumed', work: 'E = 1.5 × 20 = 30 kWh (30 units)', explanation: 'Multiply kilowatts by total hours across all 10 days.' },
        { stepNumber: 3, title: 'Calculate total bill', work: 'Cost = 30 × ₹6 = ₹180', explanation: 'Multiply units by the rate per unit.' },
      ],
      finalAnswer: 'Energy = 30 kWh; Cost = ₹180',
      keyConceptTip: 'Check the unit carefully: electricity bills use kWh, while physics formulas use Joules (1 kWh = 3.6 × 10⁶ J).',
      additionalPractice: [
        { prompt: 'How many Joules are in 1 kWh?', hint: '1,000 W × 3,600 s.', answer: '3.6 × 10⁶ J' },
        { prompt: 'A 100 W bulb runs for 5 hours. How many units does it use?', hint: '0.1 kW × 5 h.', answer: '0.5 kWh (0.5 units)' },
      ],
    },
  ],

  'chemical reactions': [
    {
      topic: 'Molar Mass & Mole Concept',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Calculating Number of Moles in Water',
      question: 'How many moles are present in 54 g of water (H₂O)? (Atomic masses: H = 1 u, O = 16 u)',
      givenData: ['Given mass (m) = 54 g', 'Atomic mass of H = 1 g/mol, O = 16 g/mol'],
      formulas: [
        { expression: 'n = m / M', meaning: 'Number of moles = given mass divided by molar mass.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Calculate molar mass (M) of H₂O', work: 'M = (2 × 1) + 16 = 18 g/mol', explanation: 'Add the masses of 2 hydrogen atoms and 1 oxygen atom.' },
        { stepNumber: 2, title: 'Divide given mass by molar mass', work: 'n = 54 / 18 = 3 moles', explanation: '54 g contains exactly 3 moles of water molecules.' },
      ],
      finalAnswer: '3 moles of H₂O',
      keyConceptTip: '1 mole always contains 6.022 × 10²³ particles (Avogadro’s number).',
      additionalPractice: [
        { prompt: 'Find the molar mass of CO₂ (C = 12, O = 16).', hint: '12 + 2 × 16.', answer: '44 g/mol' },
        { prompt: 'How many moles are in 88 g of CO₂?', hint: '88 ÷ 44.', answer: '2 moles' },
      ],
    },
  ],

  // === INTERMEDIATE PHYSICS (CLASS 11-12) ===
  'kinematics & laws of motion': [
    {
      topic: 'Projectile Motion',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Maximum Height & Horizontal Range',
      question: 'A ball is projected at 20 m/s at an angle of 30° to the horizontal. Find its maximum height and time of flight (take g = 10 m/s²).',
      givenData: ['u = 20 m/s', 'θ = 30° (sin 30° = 0.5)', 'g = 10 m/s²'],
      formulas: [
        { expression: 'T = (2u sin θ) / g', meaning: 'Total time the ball stays in the air.' },
        { expression: 'H = (u² sin² θ) / (2g)', meaning: 'Maximum vertical height reached.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find vertical component u sin θ', work: 'uᵧ = 20 × sin 30° = 20 × 0.5 = 10 m/s', explanation: 'Gravity only slows down the vertical part of the velocity.' },
        { stepNumber: 2, title: 'Calculate time of flight (T)', work: 'T = (2 × 10) / 10 = 2 s', explanation: '1 second going up, 1 second coming back down.' },
        { stepNumber: 3, title: 'Calculate maximum height (H)', work: 'H = (10²) / (2 × 10) = 100 / 20 = 5 m', explanation: 'Square the vertical component and divide by 2g.' },
      ],
      finalAnswer: 'Time of flight = 2 s; Maximum height = 5 m',
      keyConceptTip: 'Range is ALWAYS maximum when the launch angle is θ = 45°.',
      additionalPractice: [
        { prompt: 'At what launch angle is horizontal range maximum?', hint: 'When sin 2θ = 1.', answer: '45°' },
        { prompt: 'Find the horizontal range if T = 2 s and uₓ = 17.3 m/s.', hint: 'Range = uₓ × T.', answer: '34.6 m' },
      ],
    },
  ],

  'electric charges & fields': [
    {
      topic: 'Coulomb’s Law',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Electrostatic Force Between Two Point Charges',
      question: 'Two charges of +2 μC and +3 μC are placed 0.3 m apart in vacuum. Calculate the force between them. (k = 9 × 10⁹ N·m²/C²)',
      givenData: ['q₁ = 2 × 10⁻⁶ C', 'q₂ = 3 × 10⁻⁶ C', 'r = 0.3 m', 'k = 9 × 10⁹ N·m²/C²'],
      formulas: [
        { expression: 'F = k |q₁q₂| / r²', meaning: 'Electrostatic force grows with charges and drops with the square of distance.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Compute numerator k × q₁ × q₂', work: '9 × 10⁹ × (2 × 10⁻⁶) × (3 × 10⁻⁶) = 54 × 10⁻³ N·m²', explanation: 'Multiply numbers (9×2×3 = 54) and add exponents (9 − 6 − 6 = −3).' },
        { stepNumber: 2, title: 'Square the distance r', work: 'r² = (0.3)² = 0.09 m² = 9 × 10⁻² m²', explanation: 'Writing r² in scientific notation makes division effortless.' },
        { stepNumber: 3, title: 'Divide to get Force', work: 'F = (54 × 10⁻³) / (9 × 10⁻²) = 6 × 10⁻¹ = 0.6 N (repulsive)', explanation: 'Like charges (+ and +) always repel each other.' },
      ],
      finalAnswer: 'Force F = 0.6 N (repulsive)',
      keyConceptTip: 'Don’t forget to convert μC (microcoulombs) to Coulombs by multiplying by 10⁻⁶!',
      additionalPractice: [
        { prompt: 'If distance r is doubled, what happens to the force F?', hint: 'F is proportional to 1/r².', answer: 'Becomes one-fourth (F/4)' },
        { prompt: 'Do opposite charges (+ and −) attract or repel?', hint: 'Think about electrostatic charge rules.', answer: 'Attract' },
      ],
    },
  ],

  'chemical kinetics': [
    {
      topic: 'First-Order Half-Life',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Finding Half-Life of a First-Order Reaction',
      question: 'A first-order reaction has a rate constant k = 6.93 × 10⁻³ s⁻¹. Calculate its half-life period (t₁/₂).',
      givenData: ['Rate constant (k) = 6.93 × 10⁻³ s⁻¹', 'Order = First order'],
      formulas: [
        { expression: 't₁/₂ = 0.693 / k', meaning: 'For first-order reactions, half-life does not depend on initial concentration.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Substitute k into the formula', work: 't₁/₂ = 0.693 / (6.93 × 10⁻³)', explanation: 'Notice 0.693 = 6.93 × 10⁻¹ so the digits cancel neatly.' },
        { stepNumber: 2, title: 'Simplify powers of 10', work: 't₁/₂ = (6.93 × 10⁻¹) / (6.93 × 10⁻³) = 10² = 100 s', explanation: 'Subtract exponents: (−1) − (−3) = +2.' },
      ],
      finalAnswer: 't₁/₂ = 100 seconds',
      keyConceptTip: 'The natural log ln(2) ≈ 0.693 is why this constant keeps appearing in chemistry and radioactivity!',
      additionalPractice: [
        { prompt: 'If half-life is 100 s, how much of a 40 g sample remains after 200 s?', hint: '200 s = 2 half-lives.', answer: '10 g' },
        { prompt: 'What is the SI unit of first-order rate constant k?', hint: 'Check t₁/₂ = 0.693 / k.', answer: 's⁻¹ (per second)' },
      ],
    },
  ],

  // === INTERMEDIATE BIPC BIOLOGY NUMERICALS ===
  'principles of genetics': [
    {
      topic: 'Mendelian Inheritance Ratios',
      difficulty: 'Medium',
      kind: 'science_numerical',
      title: 'Calculating Expected Phenotypes in a Monohybrid Cross',
      question: 'In a pea plant cross between two heterozygous tall plants (Tt × Tt), 800 offspring are produced. How many are expected to be tall and how many dwarf?',
      givenData: ['Cross: Tt × Tt', 'Total offspring = 800', 'T = Tall (dominant), t = dwarf (recessive)'],
      formulas: [
        { expression: 'Monohybrid Phenotypic Ratio = 3 Tall : 1 Dwarf', meaning: 'Out of 4 Punnett square boxes (TT, Tt, Tt, tt), 3 show the dominant tall trait.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Add total ratio parts', work: '3 + 1 = 4 equal parts', explanation: 'Tall takes 3/4 and dwarf takes 1/4 of all offspring.' },
        { stepNumber: 2, title: 'Calculate tall plants', work: 'Tall = (3/4) × 800 = 600 plants', explanation: 'Multiply total offspring by 3/4.' },
        { stepNumber: 3, title: 'Calculate dwarf plants', work: 'Dwarf = (1/4) × 800 = 200 plants', explanation: 'Verify: 600 + 200 = 800 ✓.' },
      ],
      finalAnswer: '600 tall plants and 200 dwarf plants',
      keyConceptTip: 'Don’t confuse phenotypic ratio (3:1) with genotypic ratio (1 TT : 2 Tt : 1 tt).',
      additionalPractice: [
        { prompt: 'What is the expected genotypic count of TT plants out of 800?', hint: 'TT is 1/4 of total.', answer: '200 plants' },
        { prompt: 'In a dihybrid cross, what is the classic phenotypic ratio?', hint: 'Combine two 3:1 ratios.', answer: '9 : 3 : 3 : 1' },
      ],
    },
  ],

  'digestion & circulation': [
    {
      topic: 'Cardiac Output Calculation',
      difficulty: 'Easy',
      kind: 'science_numerical',
      title: 'Calculating Human Cardiac Output',
      question: 'A healthy student has a heart rate of 72 beats/minute and a stroke volume of 70 mL/beat. Calculate the cardiac output in litres per minute.',
      givenData: ['Heart rate (HR) = 72 beats/min', 'Stroke volume (SV) = 70 mL/beat'],
      formulas: [
        { expression: 'Cardiac Output = Heart Rate × Stroke Volume', meaning: 'Total blood pumped by one ventricle in one minute.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Multiply HR and SV', work: 'CO = 72 × 70 = 5,040 mL/min', explanation: 'Each heartbeat pushes 70 mL of blood.' },
        { stepNumber: 2, title: 'Convert mL to litres', work: '5,040 ÷ 1,000 = 5.04 L/min', explanation: '1 litre equals 1,000 mL.' },
      ],
      finalAnswer: 'Cardiac output ≈ 5.04 L/min',
      keyConceptTip: 'A normal resting adult’s cardiac output is always around 5 litres per minute—easy to sanity-check!',
      additionalPractice: [
        { prompt: 'If an athlete’s HR rises to 120 beats/min with SV = 80 mL, find CO.', hint: '120 × 80 mL.', answer: '9.6 L/min' },
        { prompt: 'What is the normal duration of one cardiac cycle at 75 beats/min?', hint: '60 s ÷ 75 beats.', answer: '0.8 seconds' },
      ],
    },
  ],

  // === INTERMEDIATE MPC MATH ===
  'limits & continuity': [
    {
      topic: 'Algebraic Limits',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Evaluating a 0/0 Indeterminate Limit',
      question: 'Evaluate lim (x → 3) of (x² − 9) / (x − 3).',
      givenData: ['Expression: (x² − 9)/(x − 3)', 'Approach value: x → 3'],
      formulas: [
        { expression: 'a² − b² = (a − b)(a + b)', meaning: 'Factor the numerator to cancel the zero factor in the denominator.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Check direct substitution', work: '(3² − 9)/(3 − 3) = 0/0 (indeterminate)', explanation: 'We cannot divide by zero, so we must simplify first.' },
        { stepNumber: 2, title: 'Factor and cancel (x − 3)', work: '(x − 3)(x + 3) / (x − 3) = x + 3', explanation: 'Since x approaches 3 (not equal to 3), cancelling (x − 3) is valid.' },
        { stepNumber: 3, title: 'Substitute x = 3', work: 'lim (x → 3) (x + 3) = 3 + 3 = 6', explanation: 'Now the denominator is gone and we can evaluate directly.' },
      ],
      finalAnswer: 'Limit = 6',
      keyConceptTip: 'Whenever you get 0/0 in a limit problem, try factoring or rationalizing to cancel the troublesome factor.',
      additionalPractice: [
        { prompt: 'Evaluate lim (x → 2) (x² − 4)/(x − 2).', hint: 'Factor numerator as (x − 2)(x + 2).', answer: '4' },
        { prompt: 'Find the derivative of f(x) = 3x² + 5x.', hint: 'Use d/dx(xⁿ) = nxⁿ⁻¹.', answer: '6x + 5' },
      ],
    },
  ],

  'differentiation': [
    {
      topic: 'Power & Chain Rule',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Differentiating a Polynomial Function',
      question: 'Find dy/dx if y = 4x³ − 5x² + 7x − 9.',
      givenData: ['y = 4x³ − 5x² + 7x − 9'],
      formulas: [
        { expression: 'd/dx (xⁿ) = n·xⁿ⁻¹', meaning: 'Bring the power down to multiply, then subtract 1 from the power.' },
        { expression: 'd/dx (constant) = 0', meaning: 'A constant never changes, so its rate of change is zero.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Apply the power rule to each term', work: 'dy/dx = 4(3x²) − 5(2x¹) + 7(1) − 0', explanation: 'Differentiate term by term cleanly.' },
        { stepNumber: 2, title: 'Simplify coefficients', work: 'dy/dx = 12x² − 10x + 7', explanation: 'Multiply constants cleanly.' },
      ],
      finalAnswer: 'dy/dx = 12x² − 10x + 7',
      keyConceptTip: 'Derivative measures the slope (instantaneous rate of change) of the curve at any point x.',
      additionalPractice: [
        { prompt: 'Find dy/dx for y = 5x⁴ − 2x.', hint: 'Apply power rule term by term.', answer: '20x³ − 2' },
        { prompt: 'Find the slope of y = x² at x = 3.', hint: 'Substitute x = 3 into dy/dx = 2x.', answer: '6' },
      ],
    },
  ],

  'definite integrals': [
    {
      topic: 'Fundamental Theorem of Calculus',
      difficulty: 'Medium',
      kind: 'math',
      title: 'Evaluating a Definite Integral',
      question: 'Evaluate ∫₁³ (2x + 3) dx.',
      givenData: ['Integrand f(x) = 2x + 3', 'Lower limit a = 1', 'Upper limit b = 3'],
      formulas: [
        { expression: '∫ₐᵇ f(x) dx = F(b) − F(a)', meaning: 'Find the antiderivative F(x), then subtract its value at the lower limit from the upper limit.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Find the antiderivative F(x)', work: 'F(x) = x² + 3x', explanation: 'Check by differentiating: d/dx(x² + 3x) = 2x + 3 ✓.' },
        { stepNumber: 2, title: 'Evaluate at upper and lower limits', work: 'F(3) = 3² + 3(3) = 18;  F(1) = 1² + 3(1) = 4', explanation: 'Compute upper limit and lower limit separately to avoid sign mistakes.' },
        { stepNumber: 3, title: 'Subtract F(1) from F(3)', work: '18 − 4 = 14', explanation: 'No constant "+ C" is needed in definite integrals because it cancels out.' },
      ],
      finalAnswer: '14',
      keyConceptTip: 'Always do "Upper minus Lower", never the reverse!',
      additionalPractice: [
        { prompt: 'Evaluate ∫₀² 3x² dx.', hint: 'Antiderivative is x³.', answer: '8' },
        { prompt: 'Evaluate ∫₁² 1 dx.', hint: 'Antiderivative is x.', answer: '1' },
      ],
    },
  ],

  'complex numbers': [
    {
      topic: 'Modulus & Conjugate',
      difficulty: 'Easy',
      kind: 'math',
      title: 'Finding the Modulus of a Complex Number',
      question: 'Find the modulus and conjugate of z = 3 − 4i.',
      givenData: ['Real part (a) = 3', 'Imaginary part (b) = −4'],
      formulas: [
        { expression: '|z| = √(a² + b²)', meaning: 'Distance of the complex number from the origin on the Argand plane.' },
        { expression: 'z̄ = a − bi', meaning: 'Flip the sign of the imaginary part only.' },
      ],
      steps: [
        { stepNumber: 1, title: 'Calculate modulus |z|', work: '|z| = √(3² + (−4)²) = √(9 + 16) = √25 = 5', explanation: 'Notice (−4)² is positive +16, not negative.' },
        { stepNumber: 2, title: 'Write the conjugate', work: 'z̄ = 3 + 4i', explanation: 'Change −4i to +4i while keeping the real part 3 unchanged.' },
      ],
      finalAnswer: '|z| = 5; Conjugate z̄ = 3 + 4i',
      keyConceptTip: 'Modulus |z| is always a non-negative real number.',
      additionalPractice: [
        { prompt: 'Find |5 + 12i|.', hint: '√(25 + 144).', answer: '13' },
        { prompt: 'Compute i² + i⁴.', hint: 'i² = −1 and i⁴ = 1.', answer: '0' },
      ],
    },
  ],
};

function buildGeneratedProblem(
  subject: SubjectItem,
  chapterTitle: string,
  classLevel: ClassLevel,
  difficulty: ProblemDifficulty,
  indexSeed: number
): ProblemTemplate {
  const isMath = subject.category === 'Mathematics';
  const isScience = subject.category === 'Science';

  if (isMath) {
    const a = difficulty === 'Easy' ? 3 : difficulty === 'Medium' ? 4 : 6;
    const xVal = difficulty === 'Easy' ? 4 + (indexSeed % 3) : difficulty === 'Medium' ? 5 + (indexSeed % 4) : 7 + (indexSeed % 3);
    const b = 2 + (indexSeed % 5);
    const rhs = a * xVal + b;
    const check = a * (xVal + 1) + b;

    return {
      topic: `${chapterTitle} — Problem Solving`,
      difficulty,
      kind: 'math',
      title: `Solving a ${difficulty} ${chapterTitle} Equation`,
      question: `Using ${chapterTitle.toLowerCase()} principles for ${classLevel}, find the value of x if ${a}x + ${b} = ${rhs}.`,
      givenData: [`Equation: ${a}x + ${b} = ${rhs}`, `Coefficient of x = ${a}`],
      formulas: [
        {
          expression: `${a}x = ${rhs} − ${b}`,
          meaning: 'Isolate the variable term by moving the constant across the equals sign.',
        },
        {
          expression: 'x = (RHS − constant) / coefficient',
          meaning: 'Divide both sides by the number multiplying x.',
        },
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Move the constant to the right side',
          work: `${a}x = ${rhs} − ${b} = ${a * xVal}`,
          explanation: `Subtract ${b} from both sides to keep the equation balanced.`,
        },
        {
          stepNumber: 2,
          title: `Divide both sides by ${a}`,
          work: `x = ${a * xVal} ÷ ${a} = ${xVal}`,
          explanation: 'Dividing undoes multiplication and reveals the value of x.',
        },
        {
          stepNumber: 3,
          title: 'Verify by substitution',
          work: `${a}(${xVal}) + ${b} = ${a * xVal} + ${b} = ${rhs} ✓`,
          explanation: 'Plugging the solution back in confirms both sides match.',
        },
      ],
      finalAnswer: `x = ${xVal}`,
      keyConceptTip: `Always perform the same operation on both sides and finish with a quick check in ${chapterTitle}.`,
      additionalPractice: [
        {
          prompt: `Solve for x: ${a}x + ${b} = ${check}.`,
          hint: `Subtract ${b} and divide by ${a}.`,
          answer: `x = ${xVal + 1}`,
        },
        {
          prompt: `If x = 2, evaluate ${a}x + ${b}.`,
          hint: 'Replace x with 2 and multiply first.',
          answer: `${2 * a + b}`,
        },
      ],
    };
  }

  if (isScience) {
    const numA = difficulty === 'Easy' ? 10 : difficulty === 'Medium' ? 20 : 25;
    const numB = difficulty === 'Easy' ? 2 : difficulty === 'Medium' ? 4 : 5;
    const res = numA / numB;

    return {
      topic: `${chapterTitle} — Numerical Practice`,
      difficulty,
      kind: 'science_numerical',
      title: `${difficulty} Numerical on ${chapterTitle}`,
      question: `In a ${classLevel} ${subject.name} lab on ${chapterTitle}, a measured total output of ${numA} units is distributed evenly across ${numB} equal intervals. Calculate the rate per interval and double-check the scaling.`,
      givenData: [`Total measured value = ${numA} units`, `Number of intervals = ${numB}`],
      formulas: [
        {
          expression: 'Rate = Total Quantity / Time (or Intervals)',
          meaning: 'Divide the measured quantity by the interval count to find the unit rate.',
        },
      ],
      steps: [
        {
          stepNumber: 1,
          title: 'Write down known values with units',
          work: `Total = ${numA} units, Intervals = ${numB}`,
          explanation: 'Listing given values clearly prevents mix-ups during exams.',
        },
        {
          stepNumber: 2,
          title: 'Substitute into the rate formula',
          work: `Rate = ${numA} ÷ ${numB} = ${res} units per interval`,
          explanation: 'Check units remain consistent after dividing.',
        },
        {
          stepNumber: 3,
          title: 'Verify by reverse multiplication',
          work: `${res} × ${numB} = ${numA} units ✓`,
          explanation: 'Multiplying rate by intervals must recover the original total.',
        },
      ],
      finalAnswer: `${res} units per interval`,
      keyConceptTip: `In every ${subject.name} numerical, write Given → Formula → Substitution → Answer with units.`,
      additionalPractice: [
        {
          prompt: `If the total doubles to ${numA * 2} units in ${numB} intervals, what is the new rate?`,
          hint: 'Rate is directly proportional to total value.',
          answer: `${res * 2} units per interval`,
        },
        {
          prompt: `At ${res} units per interval, what total is produced in ${numB + 3} intervals?`,
          hint: 'Multiply rate by the new number of intervals.',
          answer: `${res * (numB + 3)} units`,
        },
      ],
    };
  }

  return {
    topic: `${chapterTitle} — Concept Walkthrough`,
    difficulty,
    kind: 'concept',
    title: `Step-by-Step Analysis: ${chapterTitle}`,
    question: `How should a ${classLevel} student structure a clear, high-scoring ${difficulty.toLowerCase()} answer on "${chapterTitle}" in ${subject.name}?`,
    formulas: [
      {
        expression: 'Define → Explain Key Points → Give Example → Conclude',
        meaning: 'A 4-step framework that makes explanations easy for examiners and classmates to follow.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Write a crisp opening definition',
        work: `State what ${chapterTitle} means in 1–2 simple sentences.`,
        explanation: 'Clear opening words show immediate understanding of the topic.',
      },
      {
        stepNumber: 2,
        title: 'Break the idea into 2–3 supporting points',
        work: `List the main rules, causes, or examples from ${chapterTitle}.`,
        explanation: 'Short bullet points are much easier to read and revise than one long paragraph.',
      },
      {
        stepNumber: 3,
        title: 'Connect with a real-life example',
        work: `Add one practical or textbook example demonstrating ${chapterTitle}.`,
        explanation: 'Examples turn abstract ideas into memorable concepts.',
      },
    ],
    finalAnswer: `Structured 3-part answer covering definition, core points, and one example of ${chapterTitle}.`,
    keyConceptTip: `When revising ${subject.name}, underline 3–4 keywords per chapter so you can recall the whole answer fast.`,
    additionalPractice: [
      {
        prompt: `Write a one-sentence definition of ${chapterTitle} in your own words.`,
        hint: 'Focus on its main purpose without copying jargon.',
        answer: `A clear summary explaining what ${chapterTitle} covers and why it matters in ${subject.name}.`,
      },
      {
        prompt: `List two key facts from ${chapterTitle} you are most likely to be asked in exams.`,
        hint: 'Pick the two ideas emphasized most in your textbook summary.',
        answer: 'Any two accurate core principles, terms, or examples from the chapter.',
      },
    ],
  };
}

export function getSolvedProblemsForScope(params: {
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
}): SolvedProblem[] {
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

  const output: SolvedProblem[] = [];

  for (const subject of subjects) {
    subject.topics.forEach((chapterTitle, chapterIdx) => {
      const key = chapterTitle.toLowerCase().trim();
      const handCrafted = CHAPTER_TEMPLATES[key] ?? [];

      handCrafted.forEach((tpl, idx) => {
        output.push({
          id: `sp_${slugify(params.classLevel)}_${slugify(subject.id)}_${slugify(chapterTitle)}_${idx + 1}`,
          classLevel: params.classLevel,
          board: params.board,
          intermediateGroup: isIntermediate ? group : undefined,
          subjectId: subject.id,
          subjectName: subject.name,
          chapterTitle,
          topic: tpl.topic,
          difficulty: tpl.difficulty,
          kind: tpl.kind,
          title: tpl.title,
          question: tpl.question,
          givenData: tpl.givenData,
          formulas: tpl.formulas,
          steps: tpl.steps,
          finalAnswer: tpl.finalAnswer,
          keyConceptTip: tpl.keyConceptTip,
          additionalPractice: tpl.additionalPractice.map((p, pIdx) => ({
            ...p,
            id: `prac_${idx}_${pIdx}`,
          })),
        });
      });

      // Ensure every chapter has at least Easy, Medium, or Difficult coverage (and full set for Math/Science)
      const coveredDifficulties = new Set(handCrafted.map((t) => t.difficulty));
      const targetDifficulties: ProblemDifficulty[] =
        subject.category === 'Mathematics' || subject.category === 'Science'
          ? ['Easy', 'Medium', 'Difficult']
          : chapterIdx < 2
            ? ['Easy', 'Medium']
            : ['Medium'];

      targetDifficulties.forEach((diff, dIdx) => {
        if (!coveredDifficulties.has(diff)) {
          const tpl = buildGeneratedProblem(
            subject,
            chapterTitle,
            params.classLevel,
            diff,
            chapterIdx * 3 + dIdx + 1
          );
          output.push({
            id: `sp_${slugify(params.classLevel)}_${slugify(subject.id)}_${slugify(chapterTitle)}_${diff.toLowerCase()}`,
            classLevel: params.classLevel,
            board: params.board,
            intermediateGroup: isIntermediate ? group : undefined,
            subjectId: subject.id,
            subjectName: subject.name,
            chapterTitle,
            topic: tpl.topic,
            difficulty: tpl.difficulty,
            kind: tpl.kind,
            title: tpl.title,
            question: tpl.question,
            givenData: tpl.givenData,
            formulas: tpl.formulas,
            steps: tpl.steps,
            finalAnswer: tpl.finalAnswer,
            keyConceptTip: tpl.keyConceptTip,
            additionalPractice: tpl.additionalPractice.map((p, pIdx) => ({
              ...p,
              id: `prac_${diff.toLowerCase()}_${pIdx}`,
            })),
          });
        }
      });
    });
  }

  return output;
}

export function getSubjectsForProblemScope(params: {
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
}): SubjectItem[] {
  const isIntermediate = params.classLevel === 'Class 11' || params.classLevel === 'Class 12';
  const year: IntermediateYear = params.classLevel === 'Class 11' ? 'First Year' : 'Second Year';
  const group: IntermediateGroup = params.intermediateGroup || 'MPC';

  return getSubjectsForSelection(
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
}

export function filterSolvedProblems(params: {
  problems: SolvedProblem[];
  query?: string;
  subjectId?: string;
  chapterTitle?: string;
  difficulty?: ProblemDifficulty | 'All';
  bookmarkedOnly?: boolean;
  bookmarkedIds?: Set<string>;
}): SolvedProblem[] {
  const q = (params.query || '').trim().toLowerCase();

  return params.problems.filter((item) => {
    if (params.bookmarkedOnly && !params.bookmarkedIds?.has(item.id)) {
      return false;
    }
    if (params.subjectId && params.subjectId !== 'all' && item.subjectId !== params.subjectId) {
      return false;
    }
    if (
      params.chapterTitle &&
      params.chapterTitle !== 'all' &&
      item.chapterTitle !== params.chapterTitle
    ) {
      return false;
    }
    if (params.difficulty && params.difficulty !== 'All' && item.difficulty !== params.difficulty) {
      return false;
    }
    if (q) {
      const haystack = [
        item.title,
        item.question,
        item.subjectName,
        item.chapterTitle,
        item.topic,
        item.finalAnswer,
        ...item.formulas.map((f) => `${f.expression} ${f.meaning}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function groupProblemsByTopic(
  problems: SolvedProblem[]
): { key: string; subjectName: string; chapterTitle: string; topic: string; items: SolvedProblem[] }[] {
  const groups = new Map<
    string,
    { key: string; subjectName: string; chapterTitle: string; topic: string; items: SolvedProblem[] }
  >();

  for (const item of problems) {
    const key = `${item.subjectId}::${item.chapterTitle}::${item.topic}`;
    const existing = groups.get(key);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(key, {
        key,
        subjectName: item.subjectName,
        chapterTitle: item.chapterTitle,
        topic: item.topic,
        items: [item],
      });
    }
  }

  return Array.from(groups.values());
}

export function computeSolvedStats(
  problems: SolvedProblem[],
  bookmarkedIds: Set<string>
): {
  total: number;
  easy: number;
  medium: number;
  difficult: number;
  bookmarkedInScope: number;
  topicCount: number;
} {
  const topics = new Set<string>();
  let easy = 0;
  let medium = 0;
  let difficult = 0;
  let bookmarkedInScope = 0;

  for (const p of problems) {
    topics.add(`${p.subjectId}::${p.topic}`);
    if (p.difficulty === 'Easy') easy += 1;
    else if (p.difficulty === 'Medium') medium += 1;
    else difficult += 1;
    if (bookmarkedIds.has(p.id)) bookmarkedInScope += 1;
  }

  return {
    total: problems.length,
    easy,
    medium,
    difficult,
    bookmarkedInScope,
    topicCount: topics.size,
  };
}
