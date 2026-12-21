// packages/graphics-kit/sparkline.js — Pure SVG Sparkline with optional area fill & end dot
export function createSparkline(
  container,
  {
    data = [],
    width = 120,
    height = 32,
    color = 'var(--accent)',
    fillArea = true,
    showEndDot = true,
  } = {}
) {
  if (!container) return;
  if (!Array.isArray(data) || data.length === 0) {
    container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="No data"><text x="${width / 2}" y="${height / 2 + 4}" text-anchor="middle" fill="var(--fg-muted)" font-size="10" font-family="var(--font-mono)">NO DATA</text></svg>`;
    return;
  }

  const pad = 3;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const stepX = data.length > 1 ? (width - pad * 2) / (data.length - 1) : 0;

  const points = data.map((val, idx) => {
    const x = pad + idx * stepX;
    const y = height - pad - ((val - min) / range) * (height - pad * 2);
    return { x, y, val };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const last = points[points.length - 1];
  const areaPath = fillArea
    ? `<polygon points="${pad},${height - pad} ${polyline} ${last.x.toFixed(1)},${height - pad}" fill="${color}" fill-opacity="0.14" />`
    : '';
  const endDot = showEndDot
    ? `<circle cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="2.6" fill="${color}" />`
    : '';

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" preserveAspectRatio="none" role="img" aria-label="Sparkline chart">
      ${areaPath}
      <polyline points="${polyline}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter" />
      ${endDot}
    </svg>
  `;
}
