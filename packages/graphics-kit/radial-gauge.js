// packages/graphics-kit/radial-gauge.js — 360° Radial Progress, Donut, and 180° Semi-Circle Gauge
export function createRadialGauge(
  container,
  {
    variant = 'radial',
    value = 0,
    max = 100,
    label = '',
    size = 136,
    stroke = 10,
    segments = [],
  } = {}
) {
  if (!container) return;
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const pct = clamped / safeMax;
  const r = (size - stroke * 2) / 2;
  const cx = size / 2;
  const cy = variant === 'gauge' ? size * 0.62 : size / 2;

  if (variant === 'gauge') {
    const halfCirc = Math.PI * r;
    const offset = halfCirc * (1 - pct);
    const strokeColor =
      pct >= 0.85 ? 'var(--danger)' : pct >= 0.6 ? 'var(--warning)' : 'var(--success)';
    container.innerHTML = `
      <svg viewBox="0 0 ${size} ${Math.round(size * 0.72)}" width="100%" style="max-width:${size}px" role="img" aria-label="${label || 'Gauge'} ${Math.round(pct * 100)}%">
        <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--surface-subtle)" stroke-width="${stroke}" stroke-linecap="butt" />
        <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${strokeColor}" stroke-width="${stroke}" stroke-dasharray="${halfCirc.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" style="transition:stroke-dashoffset 280ms ease" />
        <text x="${cx}" y="${cy - 8}" text-anchor="middle" fill="var(--fg-primary)" font-family="var(--font-mono)" font-size="20" font-weight="700">${Math.round(pct * 100)}%</text>
        <text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10">${label}</text>
      </svg>
    `;
    return;
  }

  const circ = 2 * Math.PI * r;
  if (variant === 'donut' && segments.length > 0) {
    const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1;
    let accum = 0;
    const arcs = segments
      .map((s) => {
        const len = (Math.max(0, s.value) / total) * circ;
        const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color || 'var(--accent)'}" stroke-width="${stroke}" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-accum).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" />`;
        accum += len;
        return arc;
      })
      .join('');
    container.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px" role="img" aria-label="${label || 'Donut chart'}">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-subtle)" stroke-width="${stroke}" />
        ${arcs}
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--fg-primary)" font-family="var(--font-mono)" font-size="18" font-weight="700">${total}</text>
        <text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10">${label}</text>
      </svg>
    `;
    return;
  }

  const offset = circ * (1 - pct);
  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px" role="img" aria-label="${label || 'Progress'} ${Math.round(pct * 100)}%">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-subtle)" stroke-width="${stroke}" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${stroke}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})" style="transition:stroke-dashoffset 280ms ease" />
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--fg-primary)" font-family="var(--font-mono)" font-size="18" font-weight="700">${Math.round(pct * 100)}%</text>
      <text x="${cx}" y="${cy + 20}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10">${label}</text>
    </svg>
  `;
}
