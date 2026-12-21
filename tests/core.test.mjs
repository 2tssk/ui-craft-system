import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  escapeHtml,
  createStore,
  createToastQueue,
  canTransitionStatus,
  getSlaState,
  runDataPipeline,
  fuzzyMatch,
} from '../packages/core-logic/index.js';
import {
  SmoothStatBar,
  getSkillSlotState,
  formatCooldownText,
  compareItemStats,
} from '../packages/game-hud-kit/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('compiled token artifacts exist for all targets', () => {
  for (const rel of [
    'dist/tokens/tokens.css',
    'dist/tokens/tokens.uss',
    'dist/tokens/tokens.godot.json',
    'dist/tokens/tokens.tailwind.json',
    'packages/core-css/tokens.css',
  ]) {
    const full = path.join(rootDir, rel);
    assert.equal(fs.existsSync(full), true, `Missing generated file: ${rel}`);
  }
});

test('escapeHtml neutralizes XSS characters', () => {
  assert.equal(
    escapeHtml(`<script>"alert('x')" & y</script>`),
    '&lt;script&gt;&quot;alert(&#39;x&#39;)&quot; &amp; y&lt;/script&gt;'
  );
});

test('createStore updates state immutably and notifies subscribers', () => {
  const store = createStore({ count: 0, label: 'init' });
  const snapshots = [];
  const unsub = store.subscribe((s) => snapshots.push(s));

  store.setState({ count: 1 });
  store.setState((prev) => ({ count: prev.count + 2 }));
  unsub();
  store.setState({ count: 99 });

  assert.equal(snapshots.length, 2);
  assert.deepEqual(snapshots[1], { count: 3, label: 'init' });
  assert.equal(store.getState().count, 99);
});

test('createToastQueue caps visible items at 3 and flushes pending queue', () => {
  const q = createToastQueue({ maxVisible: 3 });
  const t1 = q.push({ title: '1', type: 'info' });
  q.push({ title: '2', type: 'success' });
  q.push({ title: '3', type: 'warning' });
  q.push({ title: '4', type: 'error' });

  assert.equal(q.getVisible().length, 3);
  assert.equal(q.getPendingCount(), 1);

  q.dismiss(t1.id);
  assert.equal(q.getVisible().length, 3);
  assert.equal(q.getPendingCount(), 0);
  assert.equal(q.getVisible()[2].role, 'alert');
});

test('workflow transition rules block skipping from new to closed', () => {
  assert.equal(canTransitionStatus('new', 'in_progress'), true);
  assert.equal(canTransitionStatus('new', 'closed'), false);
  assert.equal(canTransitionStatus('resolved', 'closed'), true);
  assert.equal(canTransitionStatus('closed', 'closed'), false);
});

test('getSlaState classifies breached, warning, and ok accurately', () => {
  assert.equal(getSlaState(0), 'breached');
  assert.equal(getSlaState(-0.1), 'breached');
  assert.equal(getSlaState(0.25), 'warning');
  assert.equal(getSlaState(0.31), 'ok');
});

test('runDataPipeline filters, searches, sorts, and paginates', () => {
  const rows = [
    { id: 'B', name: 'ทดสอบระบบ', latency: 500 },
    { id: 'A', name: 'งานด่วน', latency: 120 },
    { id: 'C', name: 'ทดสอบ API', latency: 300 },
  ];
  const res = runDataPipeline(rows, {
    search: 'ทดสอบ',
    searchKeys: ['name'],
    sortKey: 'latency',
    sortDir: 'asc',
    page: 1,
    pageSize: 10,
  });
  assert.equal(res.total, 2);
  assert.deepEqual(res.items.map((r) => r.id), ['C', 'B']);
});

test('fuzzyMatch supports English and Thai queries', () => {
  assert.equal(fuzzyMatch('game', 'ไปที่ Game HUD'), true);
  assert.equal(fuzzyMatch('เกม', 'เปิดหน้าเกม'), true);
  assert.equal(fuzzyMatch('zzz', 'UI Craft'), false);
});

test('SmoothStatBar holds ghost bar on damage and decays after holdTimer', () => {
  const bar = new SmoothStatBar(100, 100);
  bar.applyDelta(-45);
  assert.equal(bar.current, 55);
  assert.equal(bar.ghost, 100);

  bar.update(0.1);
  assert.equal(bar.ghost, 100); // still in 0.25s hold window

  bar.update(0.2); // exceeds holdTimer
  bar.update(0.2);
  assert.equal(bar.ghost < 100, true);
  assert.equal(bar.getRatios().state, 'warning');

  bar.applyDelta(-35);
  assert.equal(bar.getRatios().state, 'critical');
});

test('skill slot state machine and cooldown formatting work', () => {
  assert.equal(getSkillSlotState({ locked: true, remaining: 0, cost: 0 }, 50), 'LOCKED');
  assert.equal(getSkillSlotState({ locked: false, remaining: 2.5, cost: 0 }, 50), 'COOLDOWN');
  assert.equal(getSkillSlotState({ locked: false, remaining: 0, cost: 40 }, 10), 'OUT_OF_RESOURCE');
  assert.equal(getSkillSlotState({ locked: false, remaining: 0, cost: 20 }, 50), 'READY');
  assert.equal(formatCooldownText(2.34), '2.3');
  assert.equal(formatCooldownText(5.2), '6');
  assert.equal(formatCooldownText(0), '');
});

test('compareItemStats computes stat diffs and trends', () => {
  const diffs = compareItemStats(
    { stats: { atk: 68, def: 4, crit: 22 } },
    { stats: { atk: 42, def: 8, crit: 22 } }
  );
  const byKey = Object.fromEntries(diffs.map((d) => [d.key, d]));
  assert.equal(byKey.atk.diff, 26);
  assert.equal(byKey.atk.trend, 'up');
  assert.equal(byKey.def.diff, -4);
  assert.equal(byKey.def.trend, 'down');
  assert.equal(byKey.crit.trend, 'same');
});
