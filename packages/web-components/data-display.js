// packages/web-components/data-display.js — Accordion, Tree View, Activity Timeline & Context Menu
import { escapeHtml } from '../core-logic/index.js';
import { computeMenuPosition, pushEscapeHandler, removeEscapeHandler } from '../core-logic/overlay-manager.js';

export function mountAccordion(container, { items = [], multiple = false } = {}) {
  if (!container) return;
  const open = new Set(items.length ? [items[0].id] : []);

  function render() {
    container.innerHTML = items
      .map((item) => {
        const isOpen = open.has(item.id);
        return `
        <div class="accordion-item">
          <button type="button" class="accordion-trigger" data-acc-id="${escapeHtml(item.id)}" aria-expanded="${isOpen}">
            <span>${escapeHtml(item.title)}</span>
            <span class="mono-text">${isOpen ? '−' : '+'}</span>
          </button>
          ${isOpen ? `<div class="accordion-body">${escapeHtml(item.content)}</div>` : ''}
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-acc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.accId;
        if (open.has(id)) {
          open.delete(id);
        } else {
          if (!multiple) open.clear();
          open.add(id);
        }
        render();
      });
    });
  }

  render();
}

export function mountTreeView(container, { nodes = [], onSelect = () => {} } = {}) {
  if (!container) return;
  const expanded = new Set(['root', 'packages']);
  let selectedId = nodes[0]?.id || '';

  function renderBranch(list) {
    return `<ul class="tree-list" role="group">${list
      .map((n) => {
        const isFolder = Boolean(n.children?.length);
        const isOpen = expanded.has(n.id);
        const prefix = isFolder ? (isOpen ? '▾' : '▸') : '·';
        return `
        <li role="treeitem" aria-expanded="${isFolder ? isOpen : undefined}">
          <button type="button" class="tree-node ${selectedId === n.id ? 'is-selected' : ''}" data-tree-id="${escapeHtml(n.id)}" data-tree-folder="${isFolder}">
            <span>${prefix}</span>
            <span>${escapeHtml(n.label)}</span>
          </button>
          ${isFolder && isOpen ? `<div class="tree-children">${renderBranch(n.children)}</div>` : ''}
        </li>`;
      })
      .join('')}</ul>`;
  }

  function render() {
    container.innerHTML = `<div role="tree" aria-label="Project structure">${renderBranch(nodes)}</div>`;
    container.querySelectorAll('[data-tree-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.treeId;
        selectedId = id;
        if (btn.dataset.treeFolder === 'true') {
          if (expanded.has(id)) expanded.delete(id);
          else expanded.add(id);
        }
        onSelect(id);
        render();
      });
    });
  }

  render();
}

export function renderTimeline(container, events = []) {
  if (!container) return;
  container.innerHTML = `<ul class="timeline">${events
    .map(
      (ev) => `
    <li class="timeline-item">
      <span class="timeline-dot is-${escapeHtml(ev.type || 'updated')}" aria-hidden="true"></span>
      <div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">
        <span class="eyebrow-tech tabular-nums">${escapeHtml(ev.time)}</span>
        <strong style="font-size:0.86rem">${escapeHtml(ev.actor)}</strong>
        ${ev.diff ? `<span class="badge">${escapeHtml(ev.diff)}</span>` : ''}
      </div>
      <p class="muted" style="font-size:0.84rem;margin-top:2px">${escapeHtml(ev.message)}</p>
    </li>`
    )
    .join('')}</ul>`;
}

export function attachContextMenu(triggerEl, menuItems = [], onAction = () => {}) {
  if (!triggerEl) return;
  let menuEl = document.getElementById('uicraft-context-menu');
  if (!menuEl) {
    menuEl = document.createElement('div');
    menuEl.id = 'uicraft-context-menu';
    menuEl.className = 'context-menu';
    menuEl.hidden = true;
    menuEl.setAttribute('role', 'menu');
    document.body.appendChild(menuEl);
  }

  function closeMenu() {
    menuEl.hidden = true;
    removeEscapeHandler('context-menu');
  }

  triggerEl.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    menuEl.innerHTML = menuItems
      .map((item) =>
        item.divider
          ? '<div class="ctx-divider"></div>'
          : `<button type="button" role="menuitem" class="ctx-item ${item.danger ? 'is-danger' : ''}" data-ctx-id="${escapeHtml(item.id)}">
              <span>${escapeHtml(item.label)}</span>
              ${item.shortcut ? `<span class="ctx-shortcut">${escapeHtml(item.shortcut)}</span>` : ''}
            </button>`
      )
      .join('');
    menuEl.hidden = false;
    const rect = menuEl.getBoundingClientRect();
    const pos = computeMenuPosition({
      x: e.clientX,
      y: e.clientY,
      menuWidth: rect.width || 190,
      menuHeight: rect.height || 160,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    });
    menuEl.style.left = `${pos.left}px`;
    menuEl.style.top = `${pos.top}px`;

    menuEl.querySelectorAll('[data-ctx-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onAction(btn.dataset.ctxId);
        closeMenu();
      });
    });

    pushEscapeHandler('context-menu', closeMenu);
  });

  document.addEventListener('click', (e) => {
    if (!menuEl.hidden && !menuEl.contains(e.target)) closeMenu();
  });
}
