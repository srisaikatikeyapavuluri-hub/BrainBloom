import type {
  EducationBoard,
  EducationalResourceLink,
  OfficialBoardPortal,
  PyqBoardId,
} from '../types/student';

export const ALLOWED_PYQ_DOMAINS: readonly string[] = [
  'www.cbse.gov.in',
  'cbseacademic.nic.in',
  'www.telanganaboard.com',
  'www.apboardonline.com',
  'www.cisceboard.org',
  'ncert.nic.in',
] as const;

export const OFFICIAL_BOARD_PORTALS: readonly OfficialBoardPortal[] = [
  {
    id: 'cbse',
    label: 'CBSE',
    fullName: 'Central Board of Secondary Education (CBSE)',
    shortTag: 'Classes 10 & 12',
    sourceLabel: 'Official Board Portal',
    description:
      'Access authentic CBSE previous years’ board question papers on the official CBSE examinations website, plus official Sample Question Papers on CBSE Academic.',
    domain: 'www.cbse.gov.in',
    websiteUrl: 'https://www.cbse.gov.in/',
    questionPapersUrl: 'https://www.cbse.gov.in/cbsenew/question-paper.html',
    questionPapersNote:
      'Opens CBSE’s official Previous Years’ Question Papers page in a new tab.',
    studyResourcesUrl: 'https://cbseacademic.nic.in/sqp_archive.html',
    studyResourcesNote:
      'Opens the official CBSE Academic Sample Question Papers (SQP) archive.',
    accentBorder: 'border-l-[#3159C9]',
    badgeBg: 'bg-[#E9EEFF]',
    badgeText: 'text-[#183B73]',
  },
  {
    id: 'telangana',
    label: 'Telangana State Board',
    fullName: 'Telangana State Board Resources',
    shortTag: 'SSC & Intermediate',
    sourceLabel: 'External Board Portal',
    description:
      'Browse Telangana State Board question papers, syllabus updates, and study resources for school and intermediate students on TelanganaBoard.com.',
    domain: 'www.telanganaboard.com',
    websiteUrl: 'https://www.telanganaboard.com/',
    questionPapersUrl: 'https://www.telanganaboard.com/',
    questionPapersNote:
      'Opens TelanganaBoard.com in a new tab to explore available board question papers.',
    studyResourcesUrl: 'https://www.telanganaboard.com/',
    studyResourcesNote:
      'Opens TelanganaBoard.com in a new tab for board study resources and guides.',
    accentBorder: 'border-l-[#7955C7]',
    badgeBg: 'bg-[#E9E9FF]',
    badgeText: 'text-[#4A3087]',
  },
  {
    id: 'ap',
    label: 'Andhra Pradesh State Board',
    fullName: 'Andhra Pradesh State Board Resources',
    shortTag: 'SSC & Intermediate',
    sourceLabel: 'External Board Portal',
    description:
      'Explore Andhra Pradesh State Board question papers, study guides, and exam resources for SSC and Intermediate students on APBoardOnline.com.',
    domain: 'www.apboardonline.com',
    websiteUrl: 'https://www.apboardonline.com/',
    questionPapersUrl: 'https://www.apboardonline.com/',
    questionPapersNote:
      'Opens APBoardOnline.com in a new tab to browse Andhra Pradesh board question papers.',
    studyResourcesUrl: 'https://www.apboardonline.com/',
    studyResourcesNote:
      'Opens APBoardOnline.com in a new tab for board study resources and exam updates.',
    accentBorder: 'border-l-[#183B73]',
    badgeBg: 'bg-[#E6ECFA]',
    badgeText: 'text-[#183B73]',
  },
  {
    id: 'icse',
    label: 'ICSE / CISCE',
    fullName: 'ICSE / CISCE Board Resources',
    shortTag: 'ICSE & ISC',
    sourceLabel: 'Official Specimen Portal',
    description:
      'Access the ICSE Class X Specimen Question Papers portal for exam pattern practice and official board specimen materials.',
    domain: 'www.cisceboard.org',
    websiteUrl: 'https://www.cisceboard.org/icse_X_Specimen_Question_Papers.html',
    questionPapersUrl: 'https://www.cisceboard.org/icse_X_Specimen_Question_Papers.html',
    questionPapersNote:
      'Opens the ICSE Class X Specimen Question Papers page in a new tab.',
    studyResourcesUrl: 'https://www.cisceboard.org/icse_X_Specimen_Question_Papers.html',
    studyResourcesNote:
      'Opens official specimen paper materials for ICSE exam pattern preparation.',
    accentBorder: 'border-l-[#5E3FA6]',
    badgeBg: 'bg-[#F0EAFF]',
    badgeText: 'text-[#4A3087]',
  },
] as const;

export const ADDITIONAL_OFFICIAL_RESOURCES: readonly EducationalResourceLink[] = [
  {
    id: 'ncert',
    name: 'NCERT',
    domain: 'ncert.nic.in',
    url: 'https://ncert.nic.in/',
    description:
      'Official textbooks, exemplar problems, syllabi, and learning resources published by the National Council of Educational Research and Training for Classes 6–12.',
  },
] as const;

export function getOfficialBoardPortal(boardId: PyqBoardId): OfficialBoardPortal {
  const found = OFFICIAL_BOARD_PORTALS.find((portal) => portal.id === boardId);
  return found || OFFICIAL_BOARD_PORTALS[0];
}

export function resolveInitialPyqBoard(board?: EducationBoard | null): PyqBoardId {
  if (board === 'ICSE') return 'icse';
  if (board === 'State Board') return 'telangana';
  return 'cbse';
}

export function isAllowedPyqUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_PYQ_DOMAINS.includes(parsed.hostname);
  } catch {
    return false;
  }
}
