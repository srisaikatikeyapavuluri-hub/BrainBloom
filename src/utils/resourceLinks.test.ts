import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildGoogleSearchUrl,
  buildGoogleStudyLinks,
  buildScopePhrase,
  buildYouTubeSearchUrl,
  buildYouTubeVideoLinks,
  getOfficialPortalsForBoard,
  getPrimaryGoogleUrl,
  getPrimaryYouTubeUrl,
} from './resourceLinks.ts';

test('buildScopePhrase combines class, subject, chapter, board, group, and custom query', () => {
  const school = buildScopePhrase({
    classLevel: 'Class 10',
    board: 'CBSE',
    subjectName: 'Mathematics',
    chapter: 'Quadratic Equations',
  });
  assert.equal(school, 'Class 10 Mathematics Quadratic Equations CBSE');

  const inter = buildScopePhrase({
    classLevel: 'Class 12',
    board: 'State Board',
    intermediateGroup: 'BiPC',
    subjectName: 'Botany',
    chapter: 'Photosynthesis & Respiration',
    customQuery: 'light reaction',
  });
  assert.equal(
    inter,
    'light reaction Class 12 Botany Photosynthesis & Respiration State Board BiPC'
  );

  const allChapters = buildScopePhrase({
    classLevel: 'Class 8',
    board: 'ICSE',
    subjectName: 'Science',
    chapter: 'All Chapters',
  });
  assert.equal(allChapters, 'Class 8 Science ICSE');
});

test('buildYouTubeSearchUrl and buildGoogleSearchUrl safely encode dynamic queries', () => {
  const yt = buildYouTubeSearchUrl('Class 10 Science Acid, Bases & Salts');
  assert.ok(yt.startsWith('https://www.youtube.com/results?search_query='));
  assert.ok(yt.includes('Acid%2C%20Bases%20%26%20Salts'));

  const g = buildGoogleSearchUrl('Class 10 Science notes filetype:pdf');
  assert.ok(g.startsWith('https://www.google.com/search?q='));
  assert.ok(g.includes('filetype%3Apdf'));
});

test('buildYouTubeVideoLinks returns 6 varied YouTube links for the selected chapter', () => {
  const links = buildYouTubeVideoLinks({
    classLevel: 'Class 9',
    board: 'CBSE',
    subjectName: 'Mathematics',
    chapter: 'Polynomials',
  });
  assert.equal(links.length, 6);
  for (const link of links) {
    assert.ok(link.url.startsWith('https://www.youtube.com/results?search_query='));
    assert.ok(link.searchQuery.includes('Polynomials'));
    assert.ok(link.searchQuery.includes('Class 9'));
  }
});

test('buildGoogleStudyLinks generates pdf, notes, and article links with official NCERT/CBSE priority', () => {
  const links = buildGoogleStudyLinks({
    classLevel: 'Class 10',
    board: 'CBSE',
    subjectName: 'Mathematics',
    chapter: 'Trigonometry',
  });
  assert.equal(links.length, 6);
  const categories = new Set(links.map((l) => l.category));
  assert.ok(categories.has('pdf'));
  assert.ok(categories.has('notes'));
  assert.ok(categories.has('article'));
  assert.ok(links[0].searchQuery.includes('ncert.nic.in'));
  for (const link of links) {
    assert.ok(link.url.startsWith('https://www.google.com/search?q='));
  }
});

test('getOfficialPortalsForBoard includes NCERT, CBSE, DIKSHA, ePathshala, and adds CISCE for ICSE', () => {
  const cbsePortals = getOfficialPortalsForBoard('CBSE');
  assert.deepEqual(
    cbsePortals.map((p) => p.name),
    ['NCERT', 'CBSE', 'DIKSHA', 'ePathshala']
  );

  const icsePortals = getOfficialPortalsForBoard('ICSE');
  assert.equal(icsePortals.length, 5);
  assert.equal(icsePortals[4].name, 'CISCE');

  assert.ok(
    getPrimaryYouTubeUrl({ classLevel: 'Class 10', board: 'CBSE', subjectName: 'Science' }).startsWith(
      'https://www.youtube.com/results?search_query='
    )
  );
  assert.ok(
    getPrimaryGoogleUrl({ classLevel: 'Class 10', board: 'CBSE', subjectName: 'Science' }).startsWith(
      'https://www.google.com/search?q='
    )
  );
});
