// packages/web-components/app-shell.js — Navigation, Sidebar, Breadcrumbs, Stepper & Pagination
import { escapeHtml } from '../core-logic/index.js';

export function mountSidebar(container, { items = [], activeId = '', onSelect = () => {} } = {}) {
  if (!container) return;
  let collapsed = false;
  let current = activeId || items[0]?.id;
  const openGroups = new Set(items.filter((i) => i.children?.length).map((i) => i.id));

  function render() {
    container.innerHTML = `
      <aside class="sidebar ${collapsed ? 'is-collapsed' : ''}" aria-label="Sidebar navigation">
        <div class="sidebar-head">
          <span class="eyebrow-soft sidebar-label">Navigation</span>
          <button type="button" class="btn btn-ghost btn-icon" data-sb-toggle aria-label="พับหรือขยายเมนู">${collapsed ? '»' : '«'}</button>
        </div>
        <div class="sidebar-group-label">WORKSPACE</div>
        <nav class="sidebar-nav" aria-label="Workspace menu">
        ${items
          .map((item) => {
            const active = item.id === current;
            const hasChildren = Boolean(item.children?.length);
            const expanded = openGroups.has(item.id);
            const subHtml =
              hasChildren && expanded
                ? `<div class="sidebar-sub">${item.children
                    .map(
                      (c) =>
                        `<button type="button" class="sidebar-item ${c.id === current ? 'is-active' : ''}" data-sb-select="${escapeHtml(c.id)}">
                          <span class="sidebar-icon" aria-hidden="true">·</span>
                          <span class="sidebar-label">${escapeHtml(c.label)}</span>
                        </button>`
                    )
                    .join('')}</div>`
                : '';
            return `
              <button type="button" class="sidebar-item ${active ? 'is-active' : ''}" data-sb-select="${escapeHtml(item.id)}" ${hasChildren ? `data-sb-group="${escapeHtml(item.id)}" aria-expanded="${expanded}"` : ''} title="${escapeHtml(item.label)}">
                <span class="sidebar-icon" aria-hidden="true">${escapeHtml(item.icon || '▪')}</span>
                <span class="sidebar-label">${escapeHtml(item.label)}</span>
                ${item.badge !== undefined ? `<span class="sidebar-badge">${escapeHtml(item.badge)}</span>` : ''}
              </button>
              ${subHtml}
            `;
          })
          .join('')}
        </nav>
        <div class="sidebar-foot">
          <span class="eyebrow-tech sidebar-label">STATUS: ONLINE</span>
        </div>
      </aside>
    `;

    container.querySelector('[data-sb-toggle]')?.addEventListener('click', () => {
      collapsed = !collapsed;
      render();
    });

    container.querySelectorAll('[data-sb-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.sbSelect;
        const groupId = btn.dataset.sbGroup;
        if (groupId) {
          if (openGroups.has(groupId)) openGroups.delete(groupId);
          else openGroups.add(groupId);
        }
        current = id;
        onSelect(id);
        render();
      });
    });
  }

  render();
}

export function renderBreadcrumbs(container, trail = [], onNavigate = () => {}) {
  if (!container) return;
  container.innerHTML = `<nav class="breadcrumbs" aria-label="Breadcrumb">${trail
    .map((item, idx) => {
      const isLast = idx === trail.length - 1;
      const sep = idx > 0 ? '<span aria-hidden="true">/</span>' : '';
      return isLast
        ? `${sep}<span aria-current="page">${escapeHtml(item.label)}</span>`
        : `${sep}<button type="button" data-bc-id="${escapeHtml(item.id || item.label)}">${escapeHtml(item.label)}</button>`;
    })
    .join('')}</nav>`;

  container.querySelectorAll('[data-bc-id]').forEach((btn) => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.bcId));
  });
}

export function mountStepper(
  container,
  { steps = [], activeIndex = 0, vertical = false, onChange = () => {} } = {}
) {
  if (!container) return;
  let current = activeIndex;

  function render() {
    container.innerHTML = `<div class="stepper ${vertical ? 'is-vertical' : ''}" role="list">${steps
      .map((s, idx) => {
        const status =
          s.status === 'error'
            ? 'error'
            : idx < current
              ? 'complete'
              : idx === current
                ? 'current'
                : 'upcoming';
        const marker =
          status === 'complete' ? '✓' : status === 'error' ? '!' : String(idx + 1);
        return `
          <button type="button" class="step-btn is-${status}" data-step-idx="${idx}" aria-current="${status === 'current' ? 'step' : 'false'}">
            <span class="step-node">${marker}</span>
            <span>
              <strong style="display:block;font-size:0.84rem">${escapeHtml(s.label)}</strong>
              ${s.desc ? `<span class="muted" style="font-size:0.75rem">${escapeHtml(s.desc)}</span>` : ''}
            </span>
          </button>`;
      })
      .join('')}</div>`;

    container.querySelectorAll('[data-step-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = Number(btn.dataset.stepIdx);
        onChange(current);
        render();
      });
    });
  }

  render();
}

export function mountPagination(
  container,
  { total = 142, pageSize = 20, page = 1, onChange = () => {} } = {}
) {
  if (!container) return;
  let currentPage = page;
  let size = pageSize;

  function render() {
    const totalPages = Math.max(1, Math.ceil(total / size));
    currentPage = Math.max(1, Math.min(currentPage, totalPages));
    const start = (currentPage - 1) * size + 1;
    const end = Math.min(total, currentPage * size);
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '…') {
        pages.push('…');
      }
    }

    container.innerHTML = `
      <div class="pagination-bar">
        <span>แสดง <strong class="tabular-nums">${start}–${end}</strong> จาก <strong class="tabular-nums">${total}</strong> รายการ</span>
        <div class="pagination-pages">
          <select class="control-select" style="font-family:var(--font-sans)" data-pg-size aria-label="จำนวนต่อหน้า">
            ${[10, 20, 50].map((n) => `<option value="${n}" ${n === size ? 'selected' : ''}>${n}/หน้า</option>`).join('')}
          </select>
          <button type="button" class="page-btn" data-pg="${currentPage - 1}" ${currentPage <= 1 ? 'disabled' : ''} aria-label="หน้าก่อนหน้า">‹</button>
          ${pages
            .map((p) =>
              p === '…'
                ? `<span style="padding:0 4px;color:var(--fg-muted)">…</span>`
                : `<button type="button" class="page-btn ${p === currentPage ? 'is-active' : ''}" data-pg="${p}">${p}</button>`
            )
            .join('')}
          <button type="button" class="page-btn" data-pg="${currentPage + 1}" ${currentPage >= totalPages ? 'disabled' : ''} aria-label="หน้าถัดไป">›</button>
        </div>
      </div>
    `;

    container.querySelector('[data-pg-size]')?.addEventListener('change', (e) => {
      size = Number(e.target.value);
      currentPage = 1;
      onChange({ page: currentPage, pageSize: size });
      render();
    });
    container.querySelectorAll('[data-pg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentPage = Number(btn.dataset.pg);
        onChange({ page: currentPage, pageSize: size });
        render();
      });
    });
  }

  render();
}
