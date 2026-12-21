// packages/game-hud-kit/media-bar.js — Audio/Media Player Bar with Interactive SVG Waveform Scrubber
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function mountMediaBar(
  container,
  { title = 'SYNTH_THEME_04.WAV', duration = 220, peaks = null } = {}
) {
  if (!container) return;
  const bars =
    peaks ||
    Array.from({ length: 48 }, (_, i) => 18 + Math.abs(Math.sin(i * 0.45) * 32 + Math.cos(i * 0.9) * 14));
  let current = 42;
  let playing = false;
  let muted = false;
  let volume = 72;
  let timer = null;

  function render() {
    const progress = duration > 0 ? current / duration : 0;
    const width = 480;
    const height = 64;
    const step = width / bars.length;
    const rects = bars
      .map((h, i) => {
        const bh = Math.max(6, Math.min(height - 8, h));
        const active = i / bars.length <= progress;
        return `<rect x="${(i * step + 1).toFixed(1)}" y="${((height - bh) / 2).toFixed(1)}" width="${(step - 2.5).toFixed(1)}" height="${bh.toFixed(1)}" fill="${active ? 'var(--accent)' : 'var(--border-strong)'}" />`;
      })
      .join('');

    container.innerHTML = `
      <div class="media-bar">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <strong class="mono-text" style="font-size:0.86rem">${title}</strong>
          <span class="mono-num muted" style="font-size:12px">${fmtTime(current)} / ${fmtTime(duration)}</span>
        </div>
        <div class="waveform-wrap" data-mb-wave role="slider" aria-label="Seek timeline" aria-valuemin="0" aria-valuemax="${duration}" aria-valuenow="${Math.round(current)}" tabindex="0">
          <svg viewBox="0 0 ${width} ${height}" width="100%" height="56" preserveAspectRatio="none">${rects}</svg>
        </div>
        <div class="media-controls">
          <button type="button" class="btn btn-primary mono-btn" data-mb-toggle>${playing ? 'PAUSE' : 'PLAY'}</button>
          <button type="button" class="btn btn-secondary mono-btn" data-mb-reset>RESET</button>
          <button type="button" class="btn btn-ghost mono-btn" data-mb-mute>${muted ? 'MUTED' : 'VOL'}</button>
          <input type="range" min="0" max="100" value="${muted ? 0 : volume}" data-mb-vol aria-label="Volume" style="width:110px" />
          <span class="mono-num muted" style="font-size:11px">${muted ? 0 : volume}%</span>
        </div>
      </div>
    `;

    container.querySelector('[data-mb-toggle]')?.addEventListener('click', () => {
      playing = !playing;
      if (playing) {
        timer = setInterval(() => {
          current = current + 1 >= duration ? 0 : current + 1;
          render();
        }, 1000);
      } else {
        clearInterval(timer);
        timer = null;
      }
      render();
    });

    container.querySelector('[data-mb-reset]')?.addEventListener('click', () => {
      current = 0;
      render();
    });

    container.querySelector('[data-mb-mute]')?.addEventListener('click', () => {
      muted = !muted;
      render();
    });

    container.querySelector('[data-mb-vol]')?.addEventListener('input', (e) => {
      volume = Number(e.target.value);
      muted = volume === 0;
      render();
    });

    container.querySelector('[data-mb-wave]')?.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      current = ratio * duration;
      render();
    });
  }

  render();
}
