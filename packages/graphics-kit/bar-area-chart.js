// packages/graphics-kit/bar-area-chart.js — Bar / Line / Area SVG chart with hover tooltip & toggleable legend
function getTooltipEl() {
  let el = document.getElementById('uicraft-chart-tooltip');
  if (!el) {
    el = document.createElement('div');
    el.id = 'uicraft-chart-tooltip';
    el.className = 'chart-tooltip';
    el.hidden = true;
    document.body.appendChild(el);
  }
  return el;
}

export function createBarAreaChart(
  container,
  {
    type = 'area',
    labels = [],
    series = [],
    width = 520,
    height = 200,
    showGrid = true,
  } = {}
) {
  if (!container) return;
  const hidden = new Set();

  function render() {
    const activeSeries = series.filter((_, idx) => !hidden.has(idx));
    if (!labels.length || !series.length) {
      container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Empty chart"><text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="12">NO DATA AVAILABLE</text></svg>`;
      return;
    }

    const padL = 36;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const allValues = activeSeries.flatMap((s) => s.values);
    const maxVal = allValues.length ? Math.max(...allValues, 0) : 0;
    const safeMax = maxVal > 0 ? maxVal * 1.1 : 1;

    const gridLines = showGrid
      ? [0, 0.25, 0.5, 0.75, 1]
          .map((r) => {
            const y = padT + plotH - r * plotH;
            const v = Math.round(r * safeMax);
            return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="var(--border-subtle)" stroke-dasharray="2 3" />
              <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10">${v}</text>`;
          })
          .join('')
      : '';

    const xLabels = labels
      .map((lbl, i) => {
        const x =
          type === 'bar'
            ? padL + ((i + 0.5) * plotW) / labels.length
            : padL + (labels.length > 1 ? (i * plotW) / (labels.length - 1) : plotW / 2);
        return `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="var(--fg-muted)" font-family="var(--font-mono)" font-size="10">${lbl}</text>`;
      })
      .join('');

    let bodySvg = '';
    if (type === 'bar') {
      const groupW = plotW / labels.length;
      const barW = Math.max(4, (groupW * 0.72) / Math.max(1, activeSeries.length));
      bodySvg = activeSeries
        .map((s, sIdx) =>
          s.values
            .map((v, i) => {
              const bh = Math.max(0, (v / safeMax) * plotH);
              const x = padL + i * groupW + groupW * 0.14 + sIdx * barW;
              const y = padT + plotH - bh;
              return `<rect class="chart-hit" data-label="${labels[i]}" data-series="${s.name}" data-value="${v}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 2).toFixed(1)}" height="${bh.toFixed(1)}" fill="${s.color || 'var(--accent)'}" />`;
            })
            .join('')
        )
        .join('');
    } else {
      bodySvg = activeSeries
        .map((s) => {
          const pts = s.values.map((v, i) => {
            const x = padL + (labels.length > 1 ? (i * plotW) / (labels.length - 1) : plotW / 2);
            const y = padT + plotH - (v / safeMax) * plotH;
            return { x, y, v };
          });
          const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
          const color = s.color || 'var(--accent)';
          const area =
            type === 'area' && pts.length
              ? `<polygon points="${pts[0].x.toFixed(1)},${padT + plotH} ${poly} ${pts[pts.length - 1].x.toFixed(1)},${padT + plotH}" fill="${color}" fill-opacity="0.14" />`
              : '';
          const dots = pts
            .map(
              (p, i) =>
                `<circle class="chart-hit" data-label="${labels[i]}" data-series="${s.name}" data-value="${p.v}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.6" fill="${color}" stroke="var(--surface-card)" stroke-width="1.5" />`
            )
            .join('');
          return `${area}<polyline points="${poly}" fill="none" stroke="${color}" stroke-width="2" />${dots}`;
        })
        .join('');
    }

    const legend = series
      .map(
        (s, idx) =>
          `<button type="button" class="legend-btn ${hidden.has(idx) ? 'is-off' : ''}" data-legend-idx="${idx}"><span class="legend-swatch" style="background:${s.color || 'var(--accent)'}"></span>${s.name}</button>`
      )
      .join('');

    container.innerHTML = `
      <div class="chart-box">
        <svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="${type} chart">
          ${gridLines}
          ${bodySvg}
          ${xLabels}
        </svg>
        <div class="chart-legend">${legend}</div>
      </div>
    `;

    container.querySelectorAll('[data-legend-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.legendIdx);
        if (hidden.has(idx)) hidden.delete(idx);
        else hidden.add(idx);
        render();
      });
    });

    const tip = getTooltipEl();
    container.querySelectorAll('.chart-hit').forEach((node) => {
      node.addEventListener('mouseenter', (e) => {
        tip.textContent = `${node.dataset.label} · ${node.dataset.series}: ${Number(node.dataset.value).toLocaleString()}`;
        tip.hidden = false;
        tip.style.left = `${e.clientX + 12}px`;
        tip.style.top = `${e.clientY - 28}px`;
      });
      node.addEventListener('mousemove', (e) => {
        tip.style.left = `${e.clientX + 12}px`;
        tip.style.top = `${e.clientY - 28}px`;
      });
      node.addEventListener('mouseleave', () => {
        tip.hidden = true;
      });
    });
  }

  render();
}
