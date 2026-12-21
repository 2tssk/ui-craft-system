// showcase/app.js — Connects core-logic, game-hud-kit, web-components, and sample templates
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
import {
  SmoothStatBar,
  getSkillSlotState,
  formatCooldownText,
  compareItemStats,
} from '../packages/game-hud-kit/index.js';
import { registerUICraftComponents } from '../packages/web-components/index.js';
import { PORTFOLIO_PROJECTS } from '../templates/web/portfolio-schema.js';
import { ITSM_TICKETS } from '../templates/system/sample-data.js';
import {
  HOTBAR_SKILLS,
  EQUIPPED_WEAPON,
  INVENTORY_ITEMS,
} from '../templates/game/sample-game-data.js';

registerUICraftComponents();

const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

const store = createStore({
  tab: 'overview',
  mode: safeStorageGet('uicraft-mode', 'dark'),
  theme: ['industrial', 'swiss', 'tactical', 'mono'].includes(safeStorageGet('uicraft-theme', ''))
    ? safeStorageGet('uicraft-theme', 'industrial')
    : 'industrial',
  density: safeStorageGet('uicraft-density', 'comfortable'),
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
  document.getElementById('themeSelect').value = state.theme;
  document.getElementById('densitySelect').value = state.density;
  document.getElementById('modeToggleBtn').textContent = state.mode === 'dark' ? 'LHT' : 'DRK';
  document.getElementById('soundToggleBtn').textContent = state.sound ? 'SFX' : 'OFF';
  UISound.enabled = state.sound;
}

function renderTabs(state) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.tab === state.tab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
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

  const grid = document.getElementById('portfolioGrid');
  grid.innerHTML = PORTFOLIO_PROJECTS.map(
    (p, idx) => `
    <div class="card-wrapper">
      <article class="adaptive-card">
        <div>
          <div class="eyebrow-tech">0${idx + 1} // ${escapeHtml(p.category.toUpperCase())} · ${p.year}</div>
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
          <button class="text-link-btn" data-action="push-toast" data-type="info" data-msg="${escapeHtml(p.role)}">สเปกโครงการ →</button>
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
    <div class="kpi-cell"><span class="eyebrow-tech">TICKETS // TOTAL</span><div class="kpi-value">${counts.total}</div></div>
    <div class="kpi-cell"><span class="eyebrow-tech">ACTIVE // OPEN</span><div class="kpi-value">${counts.open}</div></div>
    <div class="kpi-cell"><span class="eyebrow-tech">SLA // BREACHED</span><div class="kpi-value" style="color:var(--danger)">${counts.breached}</div></div>
    <div class="kpi-cell"><span class="eyebrow-tech">LATENCY // AVG</span><div class="kpi-value">${counts.avgLatency.toLocaleString()} <span style="font-size:0.85rem;color:var(--fg-muted)">ms</span></div></div>
  `;

  const result = runDataPipeline(state.tickets, {
    filterFn: (t) => state.statusFilter === 'all' || t.status === state.statusFilter,
    search: state.search,
    searchKeys: ['id', 'title', 'assignee'],
    sortKey: state.sortKey,
    sortDir: state.sortDir,
    page: 1,
    pageSize: 50,
  });

  const tbody = document.getElementById('ticketTableBody');
  tbody.innerHTML = result.items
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
        <td class="truncate-th" style="max-width:340px" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</td>
        <td>${escapeHtml(t.assignee)}</td>
        <td><span class="badge">${escapeHtml(STATUS_LABELS[t.status])}</span></td>
        <td>${slaBadge}</td>
        <td class="num-cell">${t.latencyMs.toLocaleString()}</td>
      </tr>`;
    })
    .join('');

  const bulkBar = document.getElementById('bulkBar');
  bulkBar.hidden = state.selectedTicketIds.length === 0;
  document.getElementById('bulkCount').textContent = `เลือกแล้ว ${state.selectedTicketIds.length} รายการ`;

  // Kanban columns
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
    <strong>กำลังสวมใส่:</strong> ${escapeHtml(EQUIPPED_WEAPON.name)}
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

const COMMANDS = [
  { id: 'tab-web', title: 'ไปที่ Web & Portfolio', keywords: ['web', 'portfolio', 'เว็บ'], action: () => store.setState({ tab: 'overview' }) },
  { id: 'tab-ent', title: 'ไปที่ Enterprise & ITSM', keywords: ['table', 'kanban', 'itsm', 'ตาราง'], action: () => store.setState({ tab: 'enterprise' }) },
  { id: 'tab-game', title: 'ไปที่ Game HUD', keywords: ['game', 'hud', 'hp', 'เกม'], action: () => store.setState({ tab: 'game' }) },
  { id: 'tab-tokens', title: 'ไปที่ Tokens & Adapters', keywords: ['tokens', 'unity', 'godot', 'ธีม'], action: () => store.setState({ tab: 'tokens' }) },
  { id: 'toggle-mode', title: 'สลับ Dark / Light Mode', keywords: ['dark', 'light', 'mode', 'มืด', 'สว่าง'], action: () => toggleMode() },
  { id: 'toast', title: 'ทดสอบ Toast Notification', keywords: ['toast', 'alert', 'แจ้งเตือน'], action: () => toastQueue.push({ title: 'Command Executed', message: 'เรียกผ่าน Command Palette สำเร็จ', type: 'success' }) },
];

function renderCommandList(query = '') {
  const matched = COMMANDS.filter((c) =>
    fuzzyMatch(query, `${c.title} ${c.keywords.join(' ')}`)
  );
  document.getElementById('commandList').innerHTML = matched
    .map(
      (c) => `<li><button class="command-item" data-action="run-command" data-id="${c.id}"><span>${escapeHtml(c.title)}</span><span class="badge">Enter</span></button></li>`
    )
    .join('');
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

// Animation Loop for SmoothStatBar & Cooldowns (dirty-flag style updates)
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
  if (cdChanged) {
    store.setState({ skills: nextSkills });
  }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Global Event Delegation
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) {
    if (e.target.classList.contains('modal-backdrop')) closeModals();
    return;
  }

  const { action, id, tab, size, type, key, to, msg } = target.dataset;
  const state = store.getState();

  const handlers = {
    'switch-tab': () => {
      UISound.play('click');
      store.setState({ tab });
    },
    'toggle-mode': () => {
      UISound.play('click');
      toggleMode();
    },
    'toggle-sound': () => {
      const next = !state.sound;
      store.setState({ sound: next });
      UISound.enabled = next;
      if (next) UISound.play('success');
    },
    'set-viewport': () => store.setState({ viewport: size }),
    'open-modal': () => openModal('demoModal'),
    'open-command': () => openModal('commandModal'),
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
      const tickets = state.tickets.map((t) => {
        if (t.id !== id) return t;
        if (!canTransitionStatus(t.status, to)) return t;
        return { ...t, status: to };
      });
      UISound.play('success');
      store.setState({ tickets });
      toastQueue.push({ title: `ย้าย ${id}`, message: `เปลี่ยนสถานะเป็น ${STATUS_LABELS[to]}`, type: 'info' });
    },
    'game-damage': () => {
      hpBar.applyDelta(-22);
      UISound.play('damage');
    },
    'game-heal': () => {
      hpBar.applyDelta(18);
      UISound.play('success');
    },
    'game-restore-mp': () => {
      store.setState({ mp: Math.min(state.maxMp, state.mp + 30) });
      UISound.play('success');
    },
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

// Select & Search inputs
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
