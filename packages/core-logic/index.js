// packages/core-logic/index.js
// Zero-Dependency Headless Core Controllers (Store, Escape, Storage, Modal Focus Trap, Toast Queue, Kanban, UISound, DataPipeline)

export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[m]));
}

export function safeStorageGet(key, fallback = null) {
  try {
    const val = globalThis.localStorage?.getItem(key);
    return val === null || val === undefined ? fallback : val;
  } catch {
    return fallback;
  }
}

export function safeStorageSet(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function createStore(initialState) {
  let state = structuredClone(initialState);
  const listeners = new Set();

  return {
    getState: () => state,
    setState(updater) {
      const next = typeof updater === 'function' ? updater(state) : updater;
      state = { ...state, ...next };
      listeners.forEach((fn) => fn(state));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function trapFocus(container) {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const nodes = Array.from(container.querySelectorAll(selector));
  if (!nodes.length) return () => {};

  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  first.focus();

  function onKeydown(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', onKeydown);
  return () => container.removeEventListener('keydown', onKeydown);
}

/**
 * Headless Toast Queue Controller (max 3 visible simultaneously)
 */
export function createToastQueue({ maxVisible = 3, onChange = () => {} } = {}) {
  let counter = 0;
  const visible = [];
  const pending = [];

  function defaultDuration(type) {
    if (type === 'error') return 0; // manual dismiss
    if (type === 'warning') return 5000;
    return 3000;
  }

  function flush() {
    while (visible.length < maxVisible && pending.length > 0) {
      visible.push(pending.shift());
    }
    onChange([...visible]);
  }

  return {
    push({ title, message = '', type = 'info', duration } = {}) {
      const item = {
        id: `toast-${++counter}`,
        title,
        message,
        type,
        duration: duration ?? defaultDuration(type),
        role: type === 'error' ? 'alert' : 'status',
        ariaLive: type === 'error' ? 'assertive' : 'polite',
      };
      if (visible.length < maxVisible) {
        visible.push(item);
      } else {
        pending.push(item);
      }
      onChange([...visible]);
      return item;
    },
    dismiss(id) {
      const idx = visible.findIndex((t) => t.id === id);
      if (idx !== -1) visible.splice(idx, 1);
      flush();
    },
    getVisible: () => [...visible],
    getPendingCount: () => pending.length,
    clear() {
      visible.length = 0;
      pending.length = 0;
      onChange([]);
    },
  };
}

/**
 * Headless Kanban / ITSM Workflow Transition Rules
 * Prevents invalid jumps (e.g. 'new' -> 'closed' without passing 'resolved')
 */
export const DEFAULT_WORKFLOW_TRANSITIONS = {
  new: ['in_progress'],
  in_progress: ['new', 'resolved'],
  resolved: ['in_progress', 'closed'],
  closed: ['in_progress'],
};

export function canTransitionStatus(from, to, rules = DEFAULT_WORKFLOW_TRANSITIONS) {
  if (from === to) return false;
  return Boolean(rules[from]?.includes(to));
}

export function getSlaState(remainingRatio) {
  if (remainingRatio <= 0) return 'breached';
  if (remainingRatio <= 0.3) return 'warning';
  return 'ok';
}

/**
 * Client/Server-agnostic Data Table Pipeline: Filter -> Search -> Sort -> Paginate
 */
export function runDataPipeline(
  rows,
  { filterFn, search = '', searchKeys = [], sortKey, sortDir = 'asc', page = 1, pageSize = 20 } = {}
) {
  let result = Array.isArray(rows) ? [...rows] : [];

  if (typeof filterFn === 'function') {
    result = result.filter(filterFn);
  }

  const q = search.trim().toLowerCase();
  if (q && searchKeys.length > 0) {
    result = result.filter((row) =>
      searchKeys.some((k) => String(row[k] ?? '').toLowerCase().includes(q))
    );
  }

  if (sortKey) {
    const dir = sortDir === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? ''), 'th') * dir;
    });
  }

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * pageSize;

  return {
    items: result.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  };
}

/**
 * Fuzzy Matcher for Command Palette (supports Thai & English)
 */
export function fuzzyMatch(query, target) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return true;
  const t = String(target ?? '').toLowerCase();
  if (t.includes(q)) return true;

  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

/**
 * Synthesized UI Sound Engine (Web Audio API — zero external audio files)
 */
export const UISound = {
  ctx: null,
  enabled: false,

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume();
  },

  play(type = 'click') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880.0, now + 0.07);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    } else if (type === 'damage') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  },
};
