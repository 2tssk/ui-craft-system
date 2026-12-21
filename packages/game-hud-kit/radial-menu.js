// packages/game-hud-kit/radial-menu.js — 6-Sector Wheel Quick Menu (Math.atan2 + keyboard)
export function sectorFromPoint(dx, dy, count = 6) {
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;
  return Math.floor((angle / (Math.PI * 2)) * count) % count;
}

export function mountRadialMenu(container, { items = [], onSelect = () => {} } = {}) {
  if (!container || !items.length) return;
  const size = 210;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 92;
  const innerR = 40;
  let activeIdx = 0;

  function render() {
    const step = (Math.PI * 2) / items.length;
    const slices = items
      .map((item, i) => {
        const a0 = i * step - Math.PI / 2;
        const a1 = (i + 1) * step - Math.PI / 2;
        const x0 = cx + Math.cos(a0) * outerR;
        const y0 = cy + Math.sin(a0) * outerR;
        const x1 = cx + Math.cos(a1) * outerR;
        const y1 = cy + Math.sin(a1) * outerR;
        const ix1 = cx + Math.cos(a1) * innerR;
        const iy1 = cy + Math.sin(a1) * innerR;
        const ix0 = cx + Math.cos(a0) * innerR;
        const iy0 = cy + Math.sin(a0) * innerR;
        const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${outerR} ${outerR} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${innerR} ${innerR} 0 0 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z`;
        const mid = (a0 + a1) / 2;
        const tx = cx + Math.cos(mid) * 66;
        const ty = cy + Math.sin(mid) * 66 + 4;
        const isAct = i === activeIdx;
        return `<g style="cursor:pointer" data-rad-idx="${i}">
          <path d="${d}" fill="${isAct ? 'var(--accent)' : 'var(--surface-subtle)'}" stroke="var(--border-strong)" stroke-width="1" />
          <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="${isAct ? 'var(--accent-fg)' : 'var(--fg-primary)'}" font-family="var(--font-mono)" font-size="10" font-weight="700">${item.key}</text>
        </g>`;
      })
      .join('');

    const cur = items[activeIdx];
    container.innerHTML = `
      <div class="radial-wrap">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="menu" aria-label="Radial quick menu">
          ${slices}
          <circle cx="${cx}" cy="${cy}" r="${innerR - 4}" fill="var(--surface-card)" stroke="var(--border-subtle)" />
          <text x="${cx}" y="${cy + 3}" text-anchor="middle" fill="var(--fg-primary)" font-family="var(--font-mono)" font-size="10" font-weight="700">${cur.label}</text>
        </svg>
        <div class="eyebrow-tech">SECTOR ${activeIdx + 1} // ${cur.label}</div>
      </div>
    `;

    const svg = container.querySelector('svg');
    svg?.addEventListener('mousemove', (e) => {
      const rect = svg.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      if (Math.hypot(dx, dy) > 20) {
        const next = sectorFromPoint(dx, dy, items.length);
        if (next !== activeIdx) {
          activeIdx = next;
          render();
        }
      }
    });
    container.querySelectorAll('[data-rad-idx]').forEach((g) => {
      g.addEventListener('click', () => {
        activeIdx = Number(g.dataset.radIdx);
        onSelect(items[activeIdx]);
        render();
      });
    });
  }

  render();
}
