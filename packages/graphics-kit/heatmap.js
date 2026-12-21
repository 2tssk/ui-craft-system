// packages/graphics-kit/heatmap.js — 7xN Activity Heatmap (Contribution Matrix)
export function createHeatmap(
  container,
  { cells = [], weeks = 12, cellSize = 14, gap = 2 } = {}
) {
  if (!container) return;
  const rows = 7;
  const width = weeks * (cellSize + gap) + gap;
  const height = rows * (cellSize + gap) + gap;
  const levels = [
    'var(--surface-subtle)',
    'color-mix(in srgb, var(--accent) 25%, var(--surface-subtle))',
    'color-mix(in srgb, var(--accent) 50%, var(--surface-subtle))',
    'color-mix(in srgb, var(--accent) 75%, var(--surface-subtle))',
    'var(--accent)',
  ];

  const rects = [];
  for (let w = 0; w < weeks; w++) {
    for (let r = 0; r < rows; r++) {
      const idx = w * rows + r;
      const cell = cells[idx] || { date: `W${w + 1}-D${r + 1}`, count: 0 };
      const lvl = Math.max(0, Math.min(4, cell.level ?? (cell.count > 0 ? Math.min(4, Math.ceil(cell.count / 3)) : 0)));
      const x = gap + w * (cellSize + gap);
      const y = gap + r * (cellSize + gap);
      rects.push(
        `<rect class="heatmap-cell" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="${levels[lvl]}"><title>${cell.date}: ${cell.count} กิจกรรม</title></rect>`
      );
    }
  }

  container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" style="max-width:${width * 1.6}px" role="img" aria-label="Activity Heatmap">${rects.join('')}</svg>`;
}
