import type {
  ClassLevel,
  EducationBoard,
  IntermediateGroup,
  StudyResourceCategory,
} from '../types/student';

export interface ResourceLinkScope {
  classLevel: ClassLevel;
  board: EducationBoard;
  intermediateGroup?: IntermediateGroup;
  subjectName?: string;
  chapter?: string;
  customQuery?: string;
}

export interface DynamicYouTubeLink {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  searchQuery: string;
  url: string;
  tag: 'Concept' | 'Practice' | 'Revision' | 'Exam Prep' | 'Visual' | 'Playlist';
}

export interface DynamicGoogleLink {
  id: string;
  title: string;
  description: string;
  searchQuery: string;
  url: string;
  category: StudyResourceCategory;
  sourceHint: string;
}

export interface OfficialPortalLink {
  id: string;
  name: string;
  fullName: string;
  description: string;
  url: string;
  domain: string;
}

export const OFFICIAL_PORTALS: readonly OfficialPortalLink[] = [
  {
    id: 'ncert',
    name: 'NCERT',
    fullName: 'National Council of Educational Research & Training',
    description: 'Official textbooks, exemplar problems, and chapter PDFs for Classes 6–12.',
    url: 'https://ncert.nic.in/textbook.php',
    domain: 'ncert.nic.in',
  },
  {
    id: 'cbse',
    name: 'CBSE',
    fullName: 'CBSE Academic & Curriculum Portal',
    description: 'Official syllabus, sample question papers, marking schemes, and study guides.',
    url: 'https://cbseacademic.nic.in/',
    domain: 'cbseacademic.nic.in',
  },
  {
    id: 'diksha',
    name: 'DIKSHA',
    fullName: 'Digital Infrastructure for Knowledge Sharing',
    description: 'Free national platform with board-aligned e-textbooks, quizzes, and video lessons.',
    url: 'https://diksha.gov.in/',
    domain: 'diksha.gov.in',
  },
  {
    id: 'epathshala',
    name: 'ePathshala',
    fullName: 'NCERT & Ministry of Education Digital Library',
    description: 'Free flipbooks, audio-visual resources, and downloadable school textbooks.',
    url: 'https://epathshala.nic.in/',
    domain: 'epathshala.nic.in',
  },
] as const;

export const CISCE_PORTAL: OfficialPortalLink = {
  id: 'cisce',
  name: 'CISCE',
  fullName: 'Council for the Indian School Certificate Examinations',
  description: 'Official ICSE regulations, syllabi, specimen papers, and subject resources.',
  url: 'https://cisce.org/',
  domain: 'cisce.org',
};

function cleanToken(value?: string): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function buildScopePhrase(scope: ResourceLinkScope): string {
  const parts: string[] = [];
  const custom = cleanToken(scope.customQuery);
  const chapter = cleanToken(scope.chapter);
  const subject = cleanToken(scope.subjectName);

  if (custom) parts.push(custom);
  if (scope.classLevel) parts.push(scope.classLevel);
  if (subject) parts.push(subject);
  if (chapter && chapter !== 'All Chapters') parts.push(chapter);
  if (scope.board) parts.push(scope.board);
  if (
    (scope.classLevel === 'Class 11' || scope.classLevel === 'Class 12') &&
    scope.intermediateGroup
  ) {
    parts.push(scope.intermediateGroup);
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function buildYouTubeSearchUrl(query: string): string {
  const cleaned = cleanToken(query) || 'Class 10 NCERT lecture';
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(cleaned)}`;
}

export function buildGoogleSearchUrl(query: string): string {
  const cleaned = cleanToken(query) || 'NCERT textbooks Classes 6 to 12';
  return `https://www.google.com/search?q=${encodeURIComponent(cleaned)}`;
}

export function buildYouTubeVideoLinks(scope: ResourceLinkScope): DynamicYouTubeLink[] {
  const base = buildScopePhrase(scope);
  const focusLabel =
    cleanToken(scope.customQuery) ||
    (scope.chapter && scope.chapter !== 'All Chapters' ? scope.chapter : scope.subjectName) ||
    scope.classLevel;

  const defs: Array<{
    id: string;
    title: string;
    suffix: string;
    description: string;
    tag: DynamicYouTubeLink['tag'];
  }> = [
    {
      id: 'yt-full',
      title: `${focusLabel} — Full Chapter Explanation`,
      suffix: 'full chapter explanation lecture',
      description: 'Find complete step-by-step teacher walkthroughs covering every concept.',
      tag: 'Concept',
    },
    {
      id: 'yt-examples',
      title: `${focusLabel} — Solved Examples & Exercises`,
      suffix: 'solved examples textbook exercise questions',
      description: 'Watch worked numerical problems and textbook exercise solutions.',
      tag: 'Practice',
    },
    {
      id: 'yt-revision',
      title: `${focusLabel} — One-Shot Quick Revision`,
      suffix: 'one shot revision fast recap',
      description: 'Short high-yield revision videos ideal before tests and exams.',
      tag: 'Revision',
    },
    {
      id: 'yt-exam',
      title: `${focusLabel} — Important Questions & PYQs`,
      suffix: 'important questions previous year questions exam prep',
      description: 'Review frequently asked board exam questions and answering tips.',
      tag: 'Exam Prep',
    },
    {
      id: 'yt-visual',
      title: `${focusLabel} — Animated Visual Lesson`,
      suffix: 'animation visual concept explained',
      description: 'Easy-to-understand diagrams and animated explanations for school students.',
      tag: 'Visual',
    },
    {
      id: 'yt-playlist',
      title: `${scope.subjectName || scope.classLevel} — Chapter Video Playlist`,
      suffix: 'chapter playlist lecture series',
      description: 'Open full organized playlists from trusted educational channels on YouTube.',
      tag: 'Playlist',
    },
  ];

  return defs.map((def) => {
    const q = `${base} ${def.suffix}`.replace(/\s+/g, ' ').trim();
    return {
      id: def.id,
      title: def.title,
      subtitle: `${scope.classLevel} · ${scope.board}`,
      description: def.description,
      searchQuery: q,
      url: buildYouTubeSearchUrl(q),
      tag: def.tag,
    };
  });
}

export function buildGoogleStudyLinks(scope: ResourceLinkScope): DynamicGoogleLink[] {
  const base = buildScopePhrase(scope);
  const focusLabel =
    cleanToken(scope.customQuery) ||
    (scope.chapter && scope.chapter !== 'All Chapters' ? scope.chapter : scope.subjectName) ||
    scope.classLevel;

  const isBoardNcert = scope.board === 'CBSE';
  const boardHint =
    scope.board === 'ICSE'
      ? 'CISCE / ICSE'
      : scope.board === 'State Board'
        ? 'State Board / SCERT'
        : 'NCERT / CBSE';

  const defs: Array<{
    id: string;
    title: string;
    suffix: string;
    description: string;
    category: StudyResourceCategory;
    sourceHint: string;
  }> = [
    {
      id: 'g-textbook-pdf',
      title: `${focusLabel} — Official Textbook PDF`,
      suffix: isBoardNcert
        ? 'textbook pdf site:ncert.nic.in OR site:epathshala.nic.in'
        : `${scope.board} textbook pdf`,
      description: `Search Google for official ${boardHint} textbook chapters and PDF downloads.`,
      category: 'pdf',
      sourceHint: boardHint,
    },
    {
      id: 'g-chapter-pdf',
      title: `${focusLabel} — Printable Study PDFs`,
      suffix: 'notes filetype:pdf',
      description: 'Find directly downloadable PDF revision sheets, worksheets, and guides.',
      category: 'pdf',
      sourceHint: 'Direct PDF Search',
    },
    {
      id: 'g-notes',
      title: `${focusLabel} — Chapter Notes & Summary`,
      suffix: 'chapter notes summary key points',
      description: 'Open structured chapter notes and concise bullet-point study summaries.',
      category: 'notes',
      sourceHint: 'Google Study Notes',
    },
    {
      id: 'g-qa',
      title: `${focusLabel} — Important Questions & Solutions`,
      suffix: 'important questions with answers solutions',
      description: 'Practice textbook solutions, short-answer questions, and long-answer keys.',
      category: 'notes',
      sourceHint: 'Q&A & Solutions',
    },
    {
      id: 'g-formulas',
      title: `${focusLabel} — Formula Sheet & Mind Map`,
      suffix: 'formula sheet cheat sheet mind map revision',
      description: 'Quickly revise key definitions, formulas, dates, or diagrams before exams.',
      category: 'notes',
      sourceHint: 'Quick Revision',
    },
    {
      id: 'g-articles',
      title: `${focusLabel} — Concept Reference Articles`,
      suffix: 'concept explanation guide article site:khanacademy.org OR site:britannica.com OR site:geeksforgeeks.org',
      description: 'Read clear concept explainers and reference articles from trusted learning sites.',
      category: 'article',
      sourceHint: 'Trusted Reference Sites',
    },
  ];

  return defs.map((def) => {
    const q = `${base} ${def.suffix}`.replace(/\s+/g, ' ').trim();
    return {
      id: def.id,
      title: def.title,
      description: def.description,
      searchQuery: q,
      url: buildGoogleSearchUrl(q),
      category: def.category,
      sourceHint: def.sourceHint,
    };
  });
}

export function getOfficialPortalsForBoard(board: EducationBoard): OfficialPortalLink[] {
  if (board === 'ICSE') {
    return [...OFFICIAL_PORTALS, CISCE_PORTAL];
  }
  return [...OFFICIAL_PORTALS];
}

export function getPrimaryYouTubeUrl(scope: ResourceLinkScope): string {
  return buildYouTubeSearchUrl(`${buildScopePhrase(scope)} explanation lecture`);
}

export function getPrimaryGoogleUrl(scope: ResourceLinkScope): string {
  return buildGoogleSearchUrl(`${buildScopePhrase(scope)} study materials notes pdf`);
}
