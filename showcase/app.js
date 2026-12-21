// showcase/app.js — Full v3.0 Catalog Hub wiring Phases 1–5
import {
  escapeHtml,
  safeStorageGet,
  safeStorageSet,
  createStore,
  trapFocus,
  createToastQueue,
  canTransitionStatus,
  getSlaState,
  runDataPipeline,
  fuzzyMatch,
  UISound,
} from '../packages/core-logic/index.js';
import { pushEscapeHandler, removeEscapeHandler } from '../packages/core-logic/overlay-manager.js';
import {
  SmoothStatBar,
  getSkillSlotState,
  formatCooldownText,
  compareItemStats,
} from '../packages/game-hud-kit/index.js';
import { mountDialogueBox } from '../packages/game-hud-kit/dialogue.js';
import { mountSkillTree } from '../packages/game-hud-kit/skill-tree.js';
import { mountRadialMenu } from '../packages/game-hud-kit/radial-menu.js';
import { mountMediaBar } from '../packages/game-hud-kit/media-bar.js';
import {
  createSparkline,
  createBarAreaChart,
  createRadialGauge,
  createHeatmap,
  createRadarChart,
  createTacticalMinimap,
} from '../packages/graphics-kit/index.js';
import { registerUICraftComponents } from '../packages/web-components/index.js';
import {
  mountSidebar,
  renderBreadcrumbs,
  mountStepper,
  mountPagination,
} from '../packages/web-components/app-shell.js';
import {
  mountCombobox,
  mountDateRangePicker,
  mountDropzone,
  mountOtpInput,
  mountInlineEdit,
} from '../packages/web-components/rich-forms.js';
import {
  mountAccordion,
  mountTreeView,
  renderTimeline,
  attachContextMenu,
} from '../packages/web-components/data-display.js';
import { PORTFOLIO_PROJECTS } from '../templates/web/portfolio-schema.js';
import { ITSM_TICKETS } from '../templates/system/sample-data.js';
import {
  HOTBAR_SKILLS,
  EQUIPPED_WEAPON,
  INVENTORY_ITEMS,
} from '../templates/game/sample-game-data.js';
import {
  CODE_CATALOG,
  getGithubUrl,
  buildAiPrompt,
  buildActiveCssTokens,
} from './code-catalog.js';

registerUICraftComponents();

const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

const store = createStore({
  tab: 'overview',
  mode: safeStorageGet('uicraft-mode', 'light'),
  theme: ['teal', 'slate', 'ocean', 'forest'].includes(safeStorageGet('uicraft-theme', ''))
    ? safeStorageGet('uicraft-theme', 'teal')
    : 'teal',
  density: safeStorageGet('uicraft-density', 'comfortable'),
  font: ['modern', 'friendly', 'editorial', 'technical'].includes(safeStorageGet('uicraft-font', ''))
    ? safeStorageGet('uicraft-font', 'modern')
    : 'modern',
  sound: false,
  viewport: 'desktop',
  tickets: ITSM_TICKETS,
  search: '',
  statusFilter: 'all',
  sortKey: 'id',
  sortDir: 'asc',
  selectedTicketIds: [],
  mp: 80,
  maxMp: 100,
  selectedItemId: INVENTORY_ITEMS[0].id,
  skills: HOTBAR_SKILLS.map((s) => ({ ...s })),
});

const hpBar = new SmoothStatBar(100, 100);
let releaseModalTrap = () => {};
let releaseDrawerTrap = () => {};
let lastFocusedEl = null;

const toastStack = document.getElementById('toastStack');
const toastTimers = new Map();

const toastQueue = createToastQueue({
  maxVisible: 3,
  onChange(items) {
    toastStack.innerHTML = items
      .map(
        (t) => `
      <div class="toast toast-${escapeHtml(t.type)}" role="${escapeHtml(t.role)}" aria-live="${escapeHtml(t.ariaLive)}">
        <div>
          <div class="toast-title">${escapeHtml(t.title)}</div>
          ${t.message ? `<div class="toast-msg">${escapeHtml(t.message)}</div>` : ''}
        </div>
        <button class="btn btn-ghost btn-icon" data-action="dismiss-toast" data-id="${escapeHtml(t.id)}" aria-label="ปิดการแจ้งเตือน">✕</button>
      </div>`
      )
      .join('');

    for (const t of items) {
      if (t.duration > 0 && !toastTimers.has(t.id)) {
        const timer = setTimeout(() => {
          toastTimers.delete(t.id);
          toastQueue.dismiss(t.id);
        }, t.duration);
        toastTimers.set(t.id, timer);
      }
    }
  },
});

function applyAppearance(state) {
  const html = document.documentElement;
  html.classList.toggle('dark', state.mode === 'dark');
  html.dataset.theme = state.theme;
  html.dataset.density = state.density;
  html.dataset.font = state.font;
  document.getElementById('themeSelect').value = state.theme;
  document.getElementById('densitySelect').value = state.density;
  document.getElementById('fontSelect').value = state.font;
  document.getElementById('modeToggleBtn').textContent = state.mode === 'dark' ? 'Light' : 'Dark';
  document.getElementById('soundToggleBtn').textContent = state.sound ? 'Sound' : 'Muted';
  UISound.enabled = state.sound;
}

function renderTabs(state) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === state.tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.bottom-nav button').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === state.tab);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.hidden = panel.id !== `panel-${state.tab}`;
  });
}

function renderPortfolio(state) {
  const frame = document.getElementById('previewFrame');
  frame.className = `preview-frame preview-${state.viewport}`;
  document.querySelectorAll('[data-action="set-viewport"]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.size === state.viewport);
  });

  document.getElementById('portfolioGrid').innerHTML = PORTFOLIO_PROJECTS.map(
    (p, idx) => `
    <div class="card-wrapper">
      <article class="adaptive-card">
        <div>
          <div class="eyebrow-soft">${escapeHtml(p.category.charAt(0).toUpperCase() + p.category.slice(1))} · ${p.year}</div>
          <h3 class="mt-2">${escapeHtml(p.title)}</h3>
          <p class="muted mt-2">${escapeHtml(p.summary)}</p>
          <div class="metric-row mt-4">
            ${p.metrics
              .map(
                (m) =>
                  `<div class="metric-item"><strong>${escapeHtml(m.value)}</strong><span>${escapeHtml(m.label)}</span></div>`
              )
              .join('')}
          </div>
        </div>
        <div>
          <button class="text-link-btn" data-action="push-toast" data-type="info" data-msg="${escapeHtml(p.role)}">ดูรายละเอียด →</button>
        </div>
      </article>
    </div>`
  ).join('');
}

function renderEnterprise(state) {
  const counts = {
    total: state.tickets.length,
    open: state.tickets.filter((t) => t.status !== 'closed').length,
    breached: state.tickets.filter((t) => getSlaState(t.slaRemaining) === 'breached').length,
    avgLatency: Math.round(
      state.tickets.reduce((sum, t) => sum + t.latencyMs, 0) / Math.max(1, state.tickets.length)
    ),
  };

  document.getElementById('kpiGrid').innerHTML = `
    <div class="kpi-cell"><span class="muted" style="font-size:0.82rem;font-weight:500">Total Tickets</span><div class="kpi-value">${counts.total}</div><div id="spkTotal"></div></div>
    <div class="kpi-cell"><span class="muted" style="font-size:0.82rem;font-weight:500">Active Open</span><div class="kpi-value">${counts.open}</div><div id="spkOpen"></div></div>
    <div class="kpi-cell"><span class="muted" style="font-size:0.82rem;font-weight:500">SLA Breached</span><div class="kpi-value" style="color:var(--danger)">${counts.breached}</div><div id="spkSla"></div></div>
    <div class="kpi-cell"><span class="muted" style="font-size:0.82rem;font-weight:500">Average Latency</span><div class="kpi-value">${counts.avgLatency.toLocaleString()} <span style="font-size:0.85rem;color:var(--fg-muted)">ms</span></div><div id="spkLat"></div></div>
  `;
  createSparkline(document.getElementById('spkTotal'), { data: [12, 16, 15, 19, 22, 20, 24], color: 'var(--accent)' });
  createSparkline(document.getElementById('spkOpen'), { data: [9, 8, 10, 7, 6, 8, 5], color: 'var(--info)' });
  createSparkline(document.getElementById('spkSla'), { data: [0, 1, 0, 2, 1, 1, 1], color: 'var(--danger)' });
  createSparkline(document.getElementById('spkLat'), { data: [980, 1200, 1450, 1100, 1600, 1393], color: 'var(--warning)' });

  const result = runDataPipeline(state.tickets, {
    filterFn: (t) => state.statusFilter === 'all' || t.status === state.statusFilter,
    search: state.search,
    searchKeys: ['id', 'title', 'assignee'],
    sortKey: state.sortKey,
    sortDir: state.sortDir,
    page: 1,
    pageSize: 50,
  });

  document.getElementById('ticketTableBody').innerHTML = result.items
    .map((t) => {
      const sla = getSlaState(t.slaRemaining);
      const slaBadge =
        sla === 'breached'
          ? '<span class="badge badge-danger">⚠ Breached</span>'
          : sla === 'warning'
            ? `<span class="badge badge-warning">⏱ ${Math.round(t.slaRemaining * 100)}%</span>`
            : `<span class="badge badge-success">✓ ${Math.round(t.slaRemaining * 100)}%</span>`;
      const checked = state.selectedTicketIds.includes(t.id) ? 'checked' : '';
      return `
      <tr>
        <td><input type="checkbox" data-action="toggle-row" data-id="${escapeHtml(t.id)}" ${checked} aria-label="เลือก ${escapeHtml(t.id)}" /></td>
        <td class="tabular-nums"><strong>${escapeHtml(t.id)}</strong></td>
        <td class="truncate-th" style="max-width:300px" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</td>
        <td>${escapeHtml(t.assignee)}</td>
        <td><span class="badge">${escapeHtml(STATUS_LABELS[t.status])}</span></td>
        <td>${slaBadge}</td>
        <td class="num-cell">${t.latencyMs.toLocaleString()}</td>
        <td><button class="btn btn-secondary mono-btn" data-action="inspect-ticket" data-id="${escapeHtml(t.id)}">ดู</button></td>
      </tr>`;
    })
    .join('');

  const bulkBar = document.getElementById('bulkBar');
  bulkBar.hidden = state.selectedTicketIds.length === 0;
  document.getElementById('bulkCount').textContent = `เลือกแล้ว ${state.selectedTicketIds.length} รายการ`;

  const cols = ['new', 'in_progress', 'resolved', 'closed'];
  document.getElementById('kanbanBoard').innerHTML = cols
    .map((col) => {
      const items = state.tickets.filter((t) => t.status === col);
      const validTargets = cols.filter((target) => canTransitionStatus(col, target));
      return `
      <div class="kanban-col">
        <div class="kanban-col-head">
          <span>${STATUS_LABELS[col]}</span>
          <span class="badge tabular-nums">${items.length}</span>
        </div>
        ${items
          .map(
            (t) => `
          <div class="kanban-card">
            <strong class="tabular-nums">${escapeHtml(t.id)}</strong>
            <div class="muted" style="font-size:0.84rem">${escapeHtml(t.title)}</div>
            <div class="kanban-card-actions">
              ${validTargets
                .map(
                  (next) =>
                    `<button class="btn btn-secondary" data-action="move-ticket" data-id="${escapeHtml(t.id)}" data-to="${next}">→ ${STATUS_LABELS[next]}</button>`
                )
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>`;
    })
    .join('');
}

function renderHotbarAndInventory(state) {
  document.getElementById('hotbarGrid').innerHTML = state.skills
    .map((s) => {
      const status = getSkillSlotState(s, state.mp);
      const progress = s.cooldown > 0 ? s.remaining / s.cooldown : 0;
      const cls =
        status === 'LOCKED' ? 'is-locked' : status === 'OUT_OF_RESOURCE' ? 'is-oom' : '';
      return `
      <button class="skill-slot ${cls}" data-action="cast-skill" data-key="${s.key}" ${status === 'LOCKED' ? 'disabled' : ''} aria-label="สกิล ${escapeHtml(s.name)}">
        <span class="skill-key">${s.key}</span>
        <span class="skill-icon" aria-hidden="true">${status === 'LOCKED' ? '🔒' : s.icon}</span>
        <span class="skill-name">${escapeHtml(s.name)}</span>
        ${status === 'COOLDOWN' ? `<div class="skill-cooldown-mask" style="--cd-progress:${progress}"></div><span class="skill-cd-text">${formatCooldownText(s.remaining)}</span>` : ''}
      </button>`;
    })
    .join('');

  document.getElementById('equippedSummary').innerHTML = `
    <span><strong>กำลังสวมใส่:</strong> ${escapeHtml(EQUIPPED_WEAPON.name)}</span>
    <span class="badge">${escapeHtml(EQUIPPED_WEAPON.rarity)}</span>
  `;

  document.getElementById('inventoryList').innerHTML = INVENTORY_ITEMS.map(
    (item) => `
    <button class="inv-item ${item.id === state.selectedItemId ? 'active' : ''}" data-action="select-item" data-id="${item.id}">
      <span><strong>${escapeHtml(item.name)}</strong></span>
      <span class="badge">${escapeHtml(item.rarity)}</span>
    </button>`
  ).join('');

  const candidate = INVENTORY_ITEMS.find((i) => i.id === state.selectedItemId) || INVENTORY_ITEMS[0];
  const diffs = compareItemStats(candidate, EQUIPPED_WEAPON);
  document.getElementById('statDiffPanel').innerHTML = diffs
    .map((d) => {
      const cls = d.trend === 'up' ? 'diff-up' : d.trend === 'down' ? 'diff-down' : 'muted';
      const sign = d.diff > 0 ? `+${d.diff}` : `${d.diff}`;
      return `<div class="diff-cell"><span>${escapeHtml(d.key.toUpperCase())}</span><span class="${cls}">${d.nextVal} (${sign})</span></div>`;
    })
    .join('');
}

function renderSwatches() {
  const vars = [
    '--surface-page',
    '--surface-card',
    '--surface-subtle',
    '--accent',
    '--accent-hover',
    '--fg-primary',
    '--fg-muted',
    '--success',
    '--warning',
    '--danger',
    '--game-hp-high',
    '--game-mp-fill',
  ];
  document.getElementById('swatchGrid').innerHTML = vars
    .map(
      (v) => `
    <div class="swatch">
      <div class="swatch-color" style="background:var(${v})"></div>
      <div class="swatch-meta"><code>${v}</code></div>
    </div>`
    )
    .join('');
}

function mountOneTimeCatalogWidgets() {
  // Phase 1: App Shell
  mountSidebar(document.getElementById('sidebarDemo'), {
    activeId: 'overview',
    items: [
      { id: 'overview', icon: '01', label: 'Dashboard' },
      {
        id: 'incidents',
        icon: '02',
        label: 'Incidents',
        badge: 6,
        children: [
          { id: 'inc-open', label: 'Open Queue' },
          { id: 'inc-sla', label: 'SLA Alerts' },
        ],
      },
      { id: 'assets', icon: '03', label: 'Asset Graph' },
      { id: 'settings', icon: '04', label: 'Settings' },
    ],
  });
  renderBreadcrumbs(
    document.getElementById('breadcrumbsDemo'),
    [
      { id: 'root', label: 'SYSTEM' },
      { id: 'itsm', label: 'ITSM' },
      { id: 'inc', label: 'INC-1042' },
    ],
    (id) => toastQueue.push({ title: 'Breadcrumb', message: `Navigate → ${id}`, type: 'info' })
  );
  mountStepper(document.getElementById('stepperDemo'), {
    activeIndex: 1,
    steps: [
      { id: 's1', label: 'Tokens', desc: 'Schema JSON' },
      { id: 's2', label: 'Compile', desc: 'CSS/USS/GD' },
      { id: 's3', label: 'Audit', desc: 'WCAG AA' },
      { id: 's4', label: 'Deploy', desc: 'Pages' },
    ],
  });
  mountPagination(document.getElementById('paginationDemo'), { total: 142, pageSize: 20, page: 1 });

  // Phase 2: SVG Graphics Kit
  createBarAreaChart(document.getElementById('areaChartDemo'), {
    type: 'area',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      { name: 'Created', values: [18, 24, 21, 32, 28, 16, 22], color: 'var(--accent)' },
      { name: 'Resolved', values: [15, 22, 19, 27, 25, 18, 20], color: '#3b82f6' },
    ],
  });
  createBarAreaChart(document.getElementById('barChartDemo'), {
    type: 'bar',
    labels: ['Ops', 'Net', 'App', 'Sec', 'DB'],
    series: [
      { name: 'On SLA', values: [92, 88, 95, 90, 97], color: 'var(--accent)' },
      { name: 'Delayed', values: [8, 12, 5, 10, 3], color: 'var(--fg-muted)' },
    ],
  });
  const gaugeEl = document.getElementById('gaugeDemo');
  gaugeEl.innerHTML = '<div id="g1"></div><div id="g2"></div><div id="g3"></div>';
  createRadialGauge(document.getElementById('g1'), { variant: 'radial', value: 84, label: 'SLA PASS' });
  createRadialGauge(document.getElementById('g2'), { variant: 'gauge', value: 68, label: 'CPU LOAD' });
  createRadialGauge(document.getElementById('g3'), {
    variant: 'donut',
    label: 'TICKETS',
    segments: [
      { value: 12, color: 'var(--accent)' },
      { value: 8, color: 'var(--success)' },
      { value: 4, color: 'var(--danger)' },
    ],
  });
  const heatCells = Array.from({ length: 84 }, (_, i) => ({
    date: `2026-D${i + 1}`,
    count: (i * 7 + (i % 5) * 3) % 13,
  }));
  createHeatmap(document.getElementById('heatmapDemo'), { cells: heatCells, weeks: 12 });

  // Phase 3: Rich Forms
  mountCombobox(document.getElementById('comboboxDemo'), {
    initial: ['ui', 'svg'],
    options: [
      { value: 'ui', label: 'UI Architecture' },
      { value: 'svg', label: 'SVG Graphics' },
      { value: 'thai', label: 'ฟอนต์ภาษาไทย' },
      { value: 'a11y', label: 'WCAG Accessibility' },
      { value: 'game', label: 'Game HUD' },
    ],
  });
  mountDateRangePicker(document.getElementById('dateRangeDemo'));
  mountOtpInput(document.getElementById('otpDemo'), {
    onComplete: (code) => toastQueue.push({ title: 'OTP Complete', message: `Code: ${code}`, type: 'success' }),
  });
  mountInlineEdit(document.getElementById('inlineEditDemo'), {
    value: 'UI Craft System v3.0',
    onSave: (val) => toastQueue.push({ title: 'Saved', message: val, type: 'success' }),
  });
  mountDropzone(document.getElementById('dropzoneDemo'));

  const fovSlider = document.getElementById('fovSlider');
  const fovValue = document.getElementById('fovValue');
  fovSlider?.addEventListener('input', (e) => {
    fovValue.textContent = `${e.target.value}°`;
  });

  // Phase 4: Overlays & Content Display
  attachContextMenu(
    document.getElementById('contextTrigger'),
    [
      { id: 'copy', label: 'คัดลอก Token', shortcut: 'Ctrl+C' },
      { id: 'inspect', label: 'เปิด Inspector', shortcut: 'Enter' },
      { divider: true },
      { id: 'delete', label: 'ลบรายการ', danger: true, shortcut: 'Del' },
    ],
    (id) => toastQueue.push({ title: 'Context Action', message: `Triggered: ${id}`, type: id === 'delete' ? 'error' : 'info' })
  );
  mountAccordion(document.getElementById('accordionDemo'), {
    items: [
      { id: 'a1', title: 'Zero-Dependency Guarantee', content: 'ทุกโมดูลทำงานด้วย Vanilla ES Modules และ Inline SVG ไม่พึ่ง CDN หรือ Framework ภายนอก' },
      { id: 'a2', title: 'Thai Typography Engineering', content: 'ตั้งค่า line-height 1.35+ และ padding-block เพื่อป้องกันสระบน/ล่างถูกตัดขาด' },
      { id: 'a3', title: 'Cross-Platform Export', content: 'ไฟล์ tokens JSON เดียวส่งออกเป็น CSS, Unity USS, Godot 4 JSON และ Tailwind config' },
    ],
  });
  mountTreeView(document.getElementById('treeDemo'), {
    nodes: [
      {
        id: 'root',
        label: 'ui-craft-system/',
        children: [
          {
            id: 'packages',
            label: 'packages/',
            children: [
              { id: 'core-css', label: 'core-css/catalog.css' },
              { id: 'graphics', label: 'graphics-kit/index.js' },
              { id: 'wc', label: 'web-components/' },
              { id: 'hud', label: 'game-hud-kit/' },
            ],
          },
          { id: 'showcase', label: 'showcase/' },
          { id: 'tokens', label: 'tokens/master.tokens.json' },
        ],
      },
    ],
  });
  renderTimeline(document.getElementById('timelineDemo'), [
    { type: 'created', time: '09:14', actor: 'ธนากร ว.', diff: 'NEW', message: 'เปิด Ticket INC-1042 ระบบล็อกอินช้า' },
    { type: 'updated', time: '10:02', actor: 'กนกวรรณ พ.', diff: 'New → In Progress', message: 'เริ่มวิเคราะห์ Latency ที่ Auth Gateway' },
    { type: 'warning', time: '11:18', actor: 'SYSTEM', diff: 'SLA 18%', message: 'แจ้งเตือน SLA เหลือน้อยกว่า 30%' },
    { type: 'resolved', time: '11:45', actor: 'ณัฐพล ส.', diff: 'Resolved', message: 'ขยาย Connection Pool เรียบร้อย' },
  ]);

  // Phase 5: Game & Media
  createRadarChart(document.getElementById('radarDemo'), {
    stats: [
      { label: 'STR', value: 82 },
      { label: 'AGI', value: 74 },
      { label: 'INT', value: 65 },
      { label: 'VIT', value: 88 },
      { label: 'DEX', value: 91 },
    ],
  });
  createTacticalMinimap(document.getElementById('minimapDemo'), {
    blips: [
      { x: 0, y: 0, type: 'player', label: 'Player' },
      { x: -0.45, y: 0.3, type: 'ally', label: 'Ally Alpha' },
      { x: 0.55, y: -0.35, type: 'enemy', label: 'Hostile' },
      { x: 0.2, y: -0.68, type: 'objective', label: 'Beacon' },
    ],
  });
  mountRadialMenu(document.getElementById('radialMenuDemo'), {
    items: [
      { key: '1', label: 'RIFLE' },
      { key: '2', label: 'SHIELD' },
      { key: '3', label: 'MEDKIT' },
      { key: '4', label: 'DRONE' },
      { key: '5', label: 'SCAN' },
      { key: '6', label: 'FLARE' },
    ],
    onSelect: (it) => toastQueue.push({ title: 'Radial Select', message: `Equipped ${it.label}`, type: 'info' }),
  });
  mountDialogueBox(document.getElementById('dialogueDemo'), {
    choices: [
      { label: 'ซ่อมแซมแกนพลังงานหลักทันที', action: 'repair' },
      { label: 'เบี่ยงพลังงานไปที่เกราะป้องกัน', action: 'shield' },
      { label: 'วิเคราะห์สัญญาณรบกวน (INT ≥ 12)', locked: true, requirement: 'INT ≥ 12' },
    ],
    onChoice: (c) => toastQueue.push({ title: 'Dialogue Choice', message: c.label, type: 'success' }),
  });
  mountSkillTree(document.getElementById('skillTreeDemo'), {
    initialPoints: 3,
    nodes: [
      { id: 'core', label: 'CORE', x: 180, y: 36, level: 1, maxLevel: 1, desc: 'ปลดล็อกระบบพื้นฐานทั้งหมด' },
      { id: 'atk', label: 'STRIKE', x: 90, y: 104, level: 0, maxLevel: 2, desc: 'เพิ่มพลังโจมตี +15% ต่อเลเวล' },
      { id: 'def', label: 'AEGIS', x: 270, y: 104, level: 0, maxLevel: 2, desc: 'เพิ่มเกราะป้องกัน +12% ต่อเลเวล' },
      { id: 'ult', label: 'OVERDRIVE', x: 180, y: 168, level: 0, maxLevel: 1, desc: 'ท่าไม้ตาย ต้องปลดล็อก STRIKE หรือ AEGIS ก่อน' },
    ],
    edges: [
      ['core', 'atk'],
      ['core', 'def'],
      ['atk', 'ult'],
      ['def', 'ult'],
    ],
  });
  mountMediaBar(document.getElementById('mediaBarDemo'));
}

const COMMANDS = [
  { id: 'tab-web', title: 'ไปที่ 01 Web & Shell', keywords: ['web', 'shell', 'sidebar'], action: () => store.setState({ tab: 'overview' }) },
  { id: 'tab-ent', title: 'ไปที่ 02 Enterprise & Data', keywords: ['table', 'kanban', 'chart', 'data'], action: () => store.setState({ tab: 'enterprise' }) },
  { id: 'tab-forms', title: 'ไปที่ 03 Forms & Overlays', keywords: ['form', 'otp', 'drawer', 'tree'], action: () => store.setState({ tab: 'forms' }) },
  { id: 'tab-game', title: 'ไปที่ 04 Game & Media', keywords: ['game', 'hud', 'radar', 'media'], action: () => store.setState({ tab: 'game' }) },
  { id: 'tab-tokens', title: 'ไปที่ 05 Tokens & Adapters', keywords: ['tokens', 'unity', 'godot'], action: () => store.setState({ tab: 'tokens' }) },
  { id: 'toggle-mode', title: 'สลับ Dark / Light Mode', keywords: ['dark', 'light', 'mode'], action: () => toggleMode() },
];

function renderCommandList(query = '') {
  const matched = COMMANDS.filter((c) => fuzzyMatch(query, `${c.title} ${c.keywords.join(' ')}`));
  document.getElementById('commandList').innerHTML = matched
    .map((c) => `<li><button class="command-item" data-action="run-command" data-id="${c.id}"><span>${escapeHtml(c.title)}</span><span class="badge">Enter</span></button></li>`)
    .join('');
}

function copyText(text, label = 'คัดลอกโค้ดแล้ว') {
  const done = () => {
    UISound.play('success');
    toastQueue.push({ title: label, message: 'พร้อมวางใช้งานได้ทันที', type: 'success' });
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(done)
      .catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, onDone) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    onDone();
  } catch {
    toastQueue.push({ title: 'คัดลอกไม่สำเร็จ', message: 'กรุณาเลือกข้อความและกด Ctrl+C', type: 'error' });
  }
}

let activeCodeId = null;
let activeInspectorTab = 'snippet';

function renderCodeInspector() {
  const entry = CODE_CATALOG[activeCodeId];
  if (!entry) return;
  const state = store.getState();

  const contentMap = {
    snippet: { text: entry.snippet, btnLabel: 'Copy Snippet' },
    imports: { text: entry.imports, btnLabel: 'Copy Import Path' },
    prompt: { text: buildAiPrompt(entry, state), btnLabel: 'Copy AI Prompt' },
  };
  const current = contentMap[activeInspectorTab] || contentMap.snippet;

  const linksHtml =
    activeInspectorTab === 'imports'
      ? `<div class="mt-3"><div class="eyebrow-soft">GitHub Source Files</div><ul class="inspector-links">${entry.files
          .map(
            (f) =>
              `<li><a href="${escapeHtml(getGithubUrl(f))}" target="_blank" rel="noopener noreferrer">${escapeHtml(f)} ↗</a></li>`
          )
          .join('')}</ul></div>`
      : '';

  const bodyHtml = `
    <div style="display:flex;flex-direction:column;gap:14px">
      <div class="inspector-tabs" role="tablist" aria-label="Code Inspector tabs">
        <button type="button" role="tab" aria-selected="${activeInspectorTab === 'snippet'}" class="inspector-tab ${activeInspectorTab === 'snippet' ? 'is-active' : ''}" data-action="inspector-tab" data-itab="snippet">Snippet</button>
        <button type="button" role="tab" aria-selected="${activeInspectorTab === 'imports'}" class="inspector-tab ${activeInspectorTab === 'imports' ? 'is-active' : ''}" data-action="inspector-tab" data-itab="imports">Import Path</button>
        <button type="button" role="tab" aria-selected="${activeInspectorTab === 'prompt'}" class="inspector-tab ${activeInspectorTab === 'prompt' ? 'is-active' : ''}" data-action="inspector-tab" data-itab="prompt">AI Prompt</button>
      </div>
      <div style="display:flex;justify-content:flex-end">
        <button type="button" class="btn btn-primary" data-action="copy-inspector">${current.btnLabel}</button>
      </div>
      <pre class="inspector-code"><code>${escapeHtml(current.text)}</code></pre>
      ${linksHtml}
    </div>
  `;

  document.getElementById('drawerTitle').textContent = entry.title;
  document.getElementById('drawerBody').innerHTML = bodyHtml;
}

function openCodeInspector(codeId) {
  if (!CODE_CATALOG[codeId]) return;
  activeCodeId = codeId;
  activeInspectorTab = 'snippet';
  openDrawer('right', CODE_CATALOG[codeId].title, '');
  renderCodeInspector();
}

function openDrawer(pos = 'right', title = 'Inspector Drawer', bodyHtml = '') {
  lastFocusedEl = document.activeElement;
  const el = document.getElementById('uiDrawer');
  el.className = `drawer-backdrop pos-${pos}`;
  document.getElementById('drawerTitle').textContent = title;
  document.getElementById('drawerBody').innerHTML =
    bodyHtml || '<p>รองรับการจัดวาง Right / Left / Bottom พร้อม Scroll Lock, Focus Trap และปิดด้วยปุ่ม Esc</p>';
  el.hidden = false;
  document.body.classList.add('modal-open');
  releaseDrawerTrap = trapFocus(el);
  pushEscapeHandler('drawer', closeDrawer);
}

function closeDrawer() {
  document.getElementById('uiDrawer').hidden = true;
  document.body.classList.remove('modal-open');
  releaseDrawerTrap();
  releaseDrawerTrap = () => {};
  removeEscapeHandler('drawer');
  lastFocusedEl?.focus?.();
}

function openModal(id) {
  lastFocusedEl = document.activeElement;
  const el = document.getElementById(id);
  el.hidden = false;
  document.body.classList.add('modal-open');
  releaseModalTrap = trapFocus(el);
  if (id === 'commandModal') {
    const input = document.getElementById('commandInput');
    input.value = '';
    renderCommandList('');
    input.focus();
  }
}

function closeModals() {
  document.getElementById('demoModal').hidden = true;
  document.getElementById('commandModal').hidden = true;
  document.body.classList.remove('modal-open');
  releaseModalTrap();
  releaseModalTrap = () => {};
  lastFocusedEl?.focus?.();
}

function toggleMode() {
  const next = store.getState().mode === 'dark' ? 'light' : 'dark';
  safeStorageSet('uicraft-mode', next);
  store.setState({ mode: next });
}

function renderAll(state) {
  applyAppearance(state);
  renderTabs(state);
  renderPortfolio(state);
  renderEnterprise(state);
  renderHotbarAndInventory(state);
  renderSwatches();
}

store.subscribe(renderAll);
renderAll(store.getState());
mountOneTimeCatalogWidgets();

let lastTime = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  hpBar.update(dt);
  const ratios = hpBar.getRatios();
  const hpFill = document.getElementById('hpMainFill');
  const hpGhost = document.getElementById('hpGhostFill');
  hpFill.style.transform = `scaleX(${ratios.fill})`;
  hpGhost.style.transform = `scaleX(${ratios.ghost})`;
  hpFill.style.backgroundColor =
    ratios.state === 'critical'
      ? 'var(--game-hp-low)'
      : ratios.state === 'warning'
        ? 'var(--game-hp-mid)'
        : 'var(--game-hp-high)';
  document.getElementById('hpValueText').textContent = `${Math.round(hpBar.current)} / ${hpBar.max}`;

  const state = store.getState();
  document.getElementById('mpMainFill').style.transform = `scaleX(${state.mp / state.maxMp})`;
  document.getElementById('mpValueText').textContent = `${state.mp} / ${state.maxMp}`;

  let cdChanged = false;
  const nextSkills = state.skills.map((s) => {
    if (s.remaining > 0) {
      cdChanged = true;
      return { ...s, remaining: Math.max(0, s.remaining - dt) };
    }
    return s;
  });
  if (cdChanged) store.setState({ skills: nextSkills });

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) {
    if (e.target.classList.contains('modal-backdrop')) closeModals();
    if (e.target.classList.contains('drawer-backdrop')) closeDrawer();
    return;
  }

  const { action, id, tab, size, type, key, to, msg, pos, codeId, itab } = target.dataset;
  const state = store.getState();

  const handlers = {
    'inspect-code': () => openCodeInspector(codeId),
    'inspector-tab': () => {
      activeInspectorTab = itab;
      renderCodeInspector();
    },
    'copy-inspector': () => {
      const entry = CODE_CATALOG[activeCodeId];
      if (!entry) return;
      const text =
        activeInspectorTab === 'imports'
          ? entry.imports
          : activeInspectorTab === 'prompt'
            ? buildAiPrompt(entry, state)
            : entry.snippet;
      const labels = {
        snippet: 'คัดลอก Snippet แล้ว',
        imports: 'คัดลอก Import Path แล้ว',
        prompt: 'คัดลอก AI Prompt แล้ว',
      };
      copyText(text, labels[activeInspectorTab] || 'คัดลอกแล้ว');
    },
    'copy-active-tokens': () => {
      copyText(buildActiveCssTokens(state), 'คัดลอก Active CSS Tokens แล้ว');
    },
    'switch-tab': () => { UISound.play('click'); store.setState({ tab }); },
    'toggle-mode': () => { UISound.play('click'); toggleMode(); },
    'toggle-sound': () => {
      const next = !state.sound;
      store.setState({ sound: next });
      UISound.enabled = next;
      if (next) UISound.play('success');
    },
    'set-viewport': () => store.setState({ viewport: size }),
    'open-modal': () => openModal('demoModal'),
    'open-command': () => openModal('commandModal'),
    'open-drawer': () => openDrawer(pos || 'right'),
    'close-drawer': () => closeDrawer(),
    'inspect-ticket': () => {
      const t = state.tickets.find((x) => x.id === id);
      if (!t) return;
      openDrawer(
        'right',
        `${t.id} — Ticket Detail`,
        `<p><strong>${escapeHtml(t.title)}</strong></p>
         <p class="mt-3">ผู้รับผิดชอบ: ${escapeHtml(t.assignee)}</p>
         <p>สถานะ: <span class="badge">${escapeHtml(STATUS_LABELS[t.status])}</span></p>
         <p>Latency: <code class="tabular-nums">${t.latencyMs.toLocaleString()} ms</code></p>
         <p>SLA Remaining: <code class="tabular-nums">${Math.round(t.slaRemaining * 100)}%</code></p>
         <p>Updated: <code class="tabular-nums">${escapeHtml(t.updatedAt)}</code></p>`
      );
    },
    'close-modal': () => closeModals(),
    'confirm-modal': () => {
      UISound.play('success');
      closeModals();
      toastQueue.push({ title: 'บันทึกสำเร็จ', message: 'Focus ถูกคืนกลับไปที่ปุ่มต้นทางแล้ว', type: 'success' });
    },
    'push-toast': () => {
      UISound.play('click');
      toastQueue.push({
        title: `Toast (${type || 'info'})`,
        message: msg || 'จำกัดแสดงพร้อมกันสูงสุด 3 รายการ',
        type: type || 'info',
      });
    },
    'dismiss-toast': () => {
      const t = toastTimers.get(id);
      if (t) clearTimeout(t);
      toastTimers.delete(id);
      toastQueue.dismiss(id);
    },
    'sort-tickets': () => {
      const dir = state.sortKey === key && state.sortDir === 'asc' ? 'desc' : 'asc';
      store.setState({ sortKey: key, sortDir: dir });
    },
    'toggle-row': () => {
      const exists = state.selectedTicketIds.includes(id);
      const next = exists
        ? state.selectedTicketIds.filter((x) => x !== id)
        : [...state.selectedTicketIds, id];
      store.setState({ selectedTicketIds: next });
    },
    'bulk-clear': () => store.setState({ selectedTicketIds: [] }),
    'bulk-export': () => {
      toastQueue.push({
        title: 'Export CSV',
        message: `ส่งออกข้อมูล ${state.selectedTicketIds.length} รายการ (จำลอง)`,
        type: 'success',
      });
      store.setState({ selectedTicketIds: [] });
    },
    'move-ticket': () => {
      const tickets = state.tickets.map((t) =>
        t.id === id && canTransitionStatus(t.status, to) ? { ...t, status: to } : t
      );
      UISound.play('success');
      store.setState({ tickets });
      toastQueue.push({ title: `ย้าย ${id}`, message: `เปลี่ยนสถานะเป็น ${STATUS_LABELS[to]}`, type: 'info' });
    },
    'game-damage': () => { hpBar.applyDelta(-22); UISound.play('damage'); },
    'game-heal': () => { hpBar.applyDelta(18); UISound.play('success'); },
    'game-restore-mp': () => { store.setState({ mp: Math.min(state.maxMp, state.mp + 30) }); UISound.play('success'); },
    'cast-skill': () => {
      const skill = state.skills.find((s) => s.key === key);
      if (!skill) return;
      const status = getSkillSlotState(skill, state.mp);
      if (status !== 'READY') {
        toastQueue.push({ title: skill.name, message: `ไม่สามารถใช้ได้ (${status})`, type: 'warning' });
        return;
      }
      UISound.play('click');
      const nextSkills = state.skills.map((s) =>
        s.key === key ? { ...s, remaining: s.cooldown } : s
      );
      store.setState({ skills: nextSkills, mp: Math.max(0, state.mp - skill.cost) });
    },
    'select-item': () => store.setState({ selectedItemId: id }),
    'run-command': () => {
      const cmd = COMMANDS.find((c) => c.id === id);
      closeModals();
      cmd?.action();
    },
  };

  handlers[action]?.();
});

document.getElementById('fontSelect').addEventListener('change', (e) => {
  safeStorageSet('uicraft-font', e.target.value);
  store.setState({ font: e.target.value });
});
document.getElementById('themeSelect').addEventListener('change', (e) => {
  safeStorageSet('uicraft-theme', e.target.value);
  store.setState({ theme: e.target.value });
});
document.getElementById('densitySelect').addEventListener('change', (e) => {
  safeStorageSet('uicraft-density', e.target.value);
  store.setState({ density: e.target.value });
});

let searchTimer;
document.getElementById('ticketSearch').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => store.setState({ search: e.target.value }), 150);
});
document.getElementById('statusFilter').addEventListener('change', (e) => {
  store.setState({ statusFilter: e.target.value });
});
document.getElementById('selectAllRows').addEventListener('change', (e) => {
  const ids = e.target.checked ? store.getState().tickets.map((t) => t.id) : [];
  store.setState({ selectedTicketIds: ids });
});
document.getElementById('commandInput').addEventListener('input', (e) => {
  renderCommandList(e.target.value);
});
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openModal('commandModal');
  } else if (e.key === 'Escape') {
    closeModals();
  }
});
