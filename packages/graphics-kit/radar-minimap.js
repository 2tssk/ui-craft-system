// packages/graphics-kit/radar-minimap.js — Radar Stat Chart & Tactical SVG Minimap
export function createRadarChart(
  container,
  { stats = [], size = 210, max = 100 } = {}
) {
  if (!container || !stats.length) return;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.34;
  const n = stats.length;
  const safeMax = max > 0 ? max : 1;

  const angleFor = (i) => (Math.PI * 2 * i) / n - Math.PI / 2;

  const rings = [0.25, 0.5, 0.75, 1]
    .map((scale) => {
      const pts = stats
        .map((_, i) => {
          const a = angleFor(i);
          return `${(cx + Math.cos(a) * r * scale).toFixed(1)},${(cy + Math.sin(a) * r * scale).toFixed(1)}`;
        })
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border-subtle)" stroke-width="1" />`;
    })
    .join('');

  const axes = stats
    .map((s, i) => {
      const a = angleFor(i);
      const x2 = cx + Math.cos(a) * r;
      const y2 = cy + Math.sin(a) * r;
      const lx = cx + Math.cos(a) * (r + 18);
      const ly = cy + Math.sin(a) * (r + 18) + 4;
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--border-subtle)" />
        <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="var(--fg-secondary)" font-family="var(--font-mono)" font-size="10">${s.label}</text>`;
    })
    .join('');

  const dataPts = stats
    .map((s, i) => {
      const ratio = Math.max(0, Math.min(1, s.value / safeMax));
      const a = angleFor(i);
      return `${(cx + Math.cos(a) * r * ratio).toFixed(1)},${(cy + Math.sin(a) * r * ratio).toFixed(1)}`;
    })
    .join(' ');

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px" role="img" aria-label="Radar stat chart">
      ${rings}
      ${axes}
      <polygon points="${dataPts}" fill="var(--accent)" fill-opacity="0.22" stroke="var(--accent)" stroke-width="2" />
    </svg>
  `;
}

export function createTacticalMinimap(
  container,
  { blips = [], size = 190 } = {}
) {
  if (!container) return;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.42;

  const colorMap = {
    player: 'var(--accent)',
    ally: 'var(--success)',
    enemy: 'var(--danger)',
    objective: 'var(--warning)',
  };

  const blipSvg = blips
    .map((b) => {
      const nx = Math.max(-1, Math.min(1, b.x));
      const ny = Math.max(-1, Math.min(1, b.y));
      const px = cx + nx * r * 0.9;
      const py = cy + ny * r * 0.9;
      const fill = colorMap[b.type] || 'var(--fg-primary)';
      return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${b.type === 'player' ? 4 : 3.2}" fill="${fill}"><title>${b.label || b.type}</title></circle>`;
    })
    .join('');

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px" role="img" aria-label="Tactical minimap">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--surface-subtle)" stroke="var(--border-strong)" stroke-width="1" />
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.66).toFixed(1)}" fill="none" stroke="var(--border-subtle)" stroke-dasharray="2 3" />
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.33).toFixed(1)}" fill="none" stroke="var(--border-subtle)" stroke-dasharray="2 3" />
      <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="var(--border-subtle)" />
      <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke="var(--border-subtle)" />
      <g class="radial-sweep">
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r}" stroke="var(--accent)" stroke-opacity="0.5" stroke-width="1.5" />
      </g>
      <text x="${cx}" y="${cy - r - 6}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10" font-weight="700">N</text>
      ${blipSvg}
    </svg>
  `;
}
