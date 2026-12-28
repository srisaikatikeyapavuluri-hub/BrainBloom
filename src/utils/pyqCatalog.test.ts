import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADDITIONAL_OFFICIAL_RESOURCES,
  OFFICIAL_BOARD_PORTALS,
  getOfficialBoardPortal,
  isAllowedPyqUrl,
  resolveInitialPyqBoard,
} from './pyqCatalog.ts';

test('catalog contains all 4 required boards and removes old TSBIE link', () => {
  assert.deepEqual(
    OFFICIAL_BOARD_PORTALS.map((p) => p.id),
    ['cbse', 'telangana', 'ap', 'icse']
  );

  for (const portal of OFFICIAL_BOARD_PORTALS) {
    assert.equal(isAllowedPyqUrl(portal.websiteUrl), true);
    assert.equal(isAllowedPyqUrl(portal.questionPapersUrl), true);
    assert.equal(isAllowedPyqUrl(portal.studyResourcesUrl), true);
    assert.equal(portal.websiteUrl.includes('tsbie.cgg.gov.in'), false);
    assert.equal(portal.questionPapersUrl.includes('tsbie.cgg.gov.in'), false);
    assert.equal(portal.studyResourcesUrl.includes('tsbie.cgg.gov.in'), false);
  }

  assert.deepEqual(
    ADDITIONAL_OFFICIAL_RESOURCES.map((r) => r.id),
    ['ncert']
  );
  for (const resource of ADDITIONAL_OFFICIAL_RESOURCES) {
    assert.equal(isAllowedPyqUrl(resource.url), true);
    assert.equal(resource.url.includes('epathshala'), false);
  }
});

test('board URLs match requested CBSE, Telangana, Andhra Pradesh, and ICSE/CISCE links', () => {
  const cbse = getOfficialBoardPortal('cbse');
  assert.equal(cbse.websiteUrl, 'https://www.cbse.gov.in/');
  assert.equal(cbse.questionPapersUrl, 'https://www.cbse.gov.in/cbsenew/question-paper.html');
  assert.equal(cbse.studyResourcesUrl, 'https://cbseacademic.nic.in/sqp_archive.html');

  const telangana = getOfficialBoardPortal('telangana');
  assert.equal(telangana.websiteUrl, 'https://www.telanganaboard.com/');
  assert.equal(telangana.questionPapersUrl, 'https://www.telanganaboard.com/');
  assert.equal(telangana.studyResourcesUrl, 'https://www.telanganaboard.com/');

  const ap = getOfficialBoardPortal('ap');
  assert.equal(ap.websiteUrl, 'https://www.apboardonline.com/');
  assert.equal(ap.questionPapersUrl, 'https://www.apboardonline.com/');
  assert.equal(ap.studyResourcesUrl, 'https://www.apboardonline.com/');

  const icse = getOfficialBoardPortal('icse');
  assert.equal(icse.websiteUrl, 'https://www.cisceboard.org/icse_X_Specimen_Question_Papers.html');
});

test('resolveInitialPyqBoard maps student profile board cleanly', () => {
  assert.equal(resolveInitialPyqBoard('CBSE'), 'cbse');
  assert.equal(resolveInitialPyqBoard('ICSE'), 'icse');
  assert.equal(resolveInitialPyqBoard('State Board'), 'telangana');
  assert.equal(resolveInitialPyqBoard(null), 'cbse');
});
