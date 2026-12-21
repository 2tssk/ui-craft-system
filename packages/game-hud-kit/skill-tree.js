// packages/game-hud-kit/skill-tree.js — Interactive SVG Node-Edge Skill Tree
import { escapeHtml } from '../core-logic/index.js';

export function mountSkillTree(
  container,
  { initialPoints = 3, nodes = [], edges = [], onUpgrade = () => {} } = {}
) {
  if (!container) return;
  let points = initialPoints;
  const stateNodes = nodes.map((n) => ({ ...n }));
  let selectedId = stateNodes[0]?.id;

  function canUnlock(node) {
    if (node.level >= node.maxLevel) return false;
    const reqs = edges.filter(([, to]) => to === node.id).map(([from]) => from);
    return reqs.every((rid) => (stateNodes.find((n) => n.id === rid)?.level ?? 0) > 0);
  }

  function statusOf(node) {
    if (node.level >= node.maxLevel) return 'maxed';
    if (node.level > 0) return 'unlocked';
    if (canUnlock(node)) return 'available';
    return 'locked';
  }

  function render() {
    const byId = Object.fromEntries(stateNodes.map((n) => [n.id, n]));
    const edgeSvg = edges
      .map(([fromId, toId]) => {
        const a = byId[fromId];
        const b = byId[toId];
        const unlocked = (a?.level ?? 0) > 0 && (b?.level ?? 0) > 0;
        const avail = (a?.level ?? 0) > 0;
        const stroke = unlocked
          ? 'var(--accent)'
          : avail
            ? 'var(--fg-muted)'
            : 'var(--border-subtle)';
        const dash = avail ? '' : 'stroke-dasharray="4 4"';
        return `<path d="M ${a.x} ${a.y} L ${b.x} ${b.y}" stroke="${stroke}" stroke-width="${unlocked ? 2.5 : 1.5}" ${dash} fill="none" />`;
      })
      .join('');

    const nodeSvg = stateNodes
      .map((n) => {
        const st = statusOf(n);
        const fill =
          st === 'maxed'
            ? 'var(--accent)'
            : st === 'unlocked'
              ? 'var(--accent-subtle)'
              : 'var(--surface-subtle)';
        const stroke =
          st === 'locked'
            ? 'var(--border-subtle)'
            : st === 'available'
              ? 'var(--fg-primary)'
              : 'var(--accent)';
        const txtColor = st === 'maxed' ? 'var(--accent-fg)' : 'var(--fg-primary)';
        return `
        <g class="skill-node" data-sk-id="${n.id}">
          <rect x="${n.x - 42}" y="${n.y - 20}" width="84" height="40" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="${selectedId === n.id ? 2.4 : 1.2}" />
          <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" fill="${txtColor}" font-family="var(--font-mono)" font-size="10" font-weight="700">${escapeHtml(n.label)}</text>
          <text x="${n.x}" y="${n.y + 12}" text-anchor="middle" fill="${txtColor}" font-family="var(--font-mono)" font-size="9">${n.level}/${n.maxLevel}</text>
        </g>`;
      })
      .join('');

    const active = byId[selectedId];
    const activeStatus = active ? statusOf(active) : 'locked';
    const canSpend = active && points > 0 && canUnlock(active) && active.level < active.maxLevel;

    container.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span class="eyebrow-tech">SKILL TREE // POINTS</span>
          <span class="badge badge-accent tabular-nums">${points} PTS</span>
        </div>
        <div style="border:1px solid var(--border-subtle);background:var(--surface-page)">
          <svg viewBox="0 0 360 200" width="100%" role="img" aria-label="Skill tree diagram">
            ${edgeSvg}
            ${nodeSvg}
          </svg>
        </div>
        ${
          active
            ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:10px;flex-wrap:wrap">
                <div>
                  <strong class="mono-text">${escapeHtml(active.label)}</strong>
                  <span class="badge">${activeStatus.toUpperCase()}</span>
                  <div class="muted" style="font-size:0.82rem;margin-top:2px">${escapeHtml(active.desc)}</div>
                </div>
                <button type="button" class="btn btn-primary mono-btn" data-sk-upgrade ${canSpend ? '' : 'disabled'}>UPGRADE (1 PT)</button>
              </div>`
            : ''
        }
      </div>
    `;

    container.querySelectorAll('[data-sk-id]').forEach((g) => {
      g.addEventListener('click', () => {
        selectedId = g.dataset.skId;
        render();
      });
    });

    container.querySelector('[data-sk-upgrade]')?.addEventListener('click', () => {
      if (!canSpend) return;
      active.level += 1;
      points -= 1;
      onUpgrade(active, points);
      render();
    });
  }

  render();
}
