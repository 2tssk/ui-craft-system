import test from 'node:test';
import assert from 'node:assert/strict';

import { computeMenuPosition } from '../packages/core-logic/overlay-manager.js';
import {
  filterComboboxOptions,
  validateDateRange,
  getDateRangePreset,
  validateUploadFile,
  parseOtpPaste,
} from '../packages/core-logic/form-utils.js';
import { sectorFromPoint } from '../packages/game-hud-kit/radial-menu.js';

test('computeMenuPosition flips coordinates to stay inside viewport', () => {
  const pos = computeMenuPosition({
    x: 1250,
    y: 780,
    menuWidth: 200,
    menuHeight: 160,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.equal(pos.left, 1072);
  assert.equal(pos.top, 632);
});

test('filterComboboxOptions filters Thai/English and excludes selected values', () => {
  const options = [
    { value: 'ui', label: 'UI Architecture' },
    { value: 'thai', label: 'ฟอนต์ภาษาไทย' },
    { value: 'game', label: 'Game HUD' },
  ];
  assert.deepEqual(
    filterComboboxOptions(options, 'ไทย', []).map((o) => o.value),
    ['thai']
  );
  assert.deepEqual(
    filterComboboxOptions(options, '', ['ui']).map((o) => o.value),
    ['thai', 'game']
  );
});

test('validateDateRange and getDateRangePreset work properly', () => {
  assert.equal(validateDateRange('2026-12-10', '2026-12-01').valid, false);
  assert.equal(validateDateRange('2026-12-01', '2026-12-10').valid, true);
  const p = getDateRangePreset('7d', new Date('2026-12-21T00:00:00Z'));
  assert.equal(p.start, '2026-12-15');
  assert.equal(p.end, '2026-12-21');
});

test('validateUploadFile checks extension and maxSizeMB', () => {
  assert.equal(
    validateUploadFile({ name: 'a.png', type: 'image/png', size: 1024 }, { accept: ['.png'], maxSizeMB: 5 }).valid,
    true
  );
  assert.equal(
    validateUploadFile({ name: 'a.exe', type: 'application/octet-stream', size: 1024 }, { accept: ['.png'], maxSizeMB: 5 }).valid,
    false
  );
  assert.equal(
    validateUploadFile({ name: 'big.png', type: 'image/png', size: 6 * 1024 * 1024 }, { accept: ['.png'], maxSizeMB: 5 }).valid,
    false
  );
});

test('parseOtpPaste extracts only numeric digits up to target length', () => {
  assert.deepEqual(parseOtpPaste('48-29 1099', 6), ['4', '8', '2', '9', '1', '0']);
});

test('sectorFromPoint maps mouse offsets to expected wheel sectors', () => {
  assert.equal(sectorFromPoint(10, -50, 6), 0); // top-right sector
  assert.equal(sectorFromPoint(-10, -50, 6), 5); // top-left sector
  assert.equal(sectorFromPoint(10, 50, 6), 2); // bottom-right sector
});
