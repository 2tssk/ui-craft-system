// packages/game-hud-kit/dialogue.js — Typewriter Dialogue Box & Branching Choices [1-4]
import { escapeHtml } from '../core-logic/index.js';

export function mountDialogueBox(
  container,
  {
    speaker = 'CHIEF ENGINEER // K. ARTHIT',
    tag = 'QUEST',
    portrait = 'KA',
    text = 'สัญญาณจากแกนพลังงานหลักลดลงเหลือ 42% คุณต้องการซ่อมแซมระบบหรือเบี่ยงพลังงานไปที่เกราะก่อน?',
    choices = [],
    charsPerSec = 42,
    onChoice = () => {},
  } = {}
) {
  if (!container) return;
  let shown = 0;
  let timer = null;

  function renderText() {
    const el = container.querySelector('[data-dlg-text]');
    if (el) el.textContent = text.slice(0, shown);
  }

  function startTypewriter() {
    if (timer) clearInterval(timer);
    shown = 0;
    timer = setInterval(() => {
      shown = Math.min(text.length, shown + 1);
      renderText();
      if (shown >= text.length) {
        clearInterval(timer);
        timer = null;
      }
    }, Math.max(12, Math.round(1000 / charsPerSec)));
  }

  container.innerHTML = `
    <div class="dialogue-box" data-dlg-box>
      <div class="dialogue-portrait" aria-hidden="true">${escapeHtml(portrait)}</div>
      <div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <strong style="font-size:0.9rem">${escapeHtml(speaker)}</strong>
          <span class="badge badge-accent">${escapeHtml(tag)}</span>
          <button type="button" class="btn btn-ghost mono-btn" style="margin-left:auto" data-dlg-replay>REPLAY</button>
        </div>
        <p data-dlg-text style="margin-top:8px;min-height:46px;font-size:0.92rem;line-height:1.55;cursor:pointer"></p>
        <div class="dialogue-choices">
          ${choices
            .map(
              (c, idx) => `
            <button type="button" class="choice-btn" data-dlg-choice="${idx}" ${c.locked ? 'disabled' : ''}>
              <span class="mono-text" style="color:var(--accent)">[${idx + 1}]</span>
              <span>${escapeHtml(c.label)}</span>
              ${c.locked && c.requirement ? `<span class="badge" style="margin-left:auto">${escapeHtml(c.requirement)}</span>` : ''}
            </button>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  container.querySelector('[data-dlg-text]')?.addEventListener('click', () => {
    if (shown < text.length) {
      shown = text.length;
      if (timer) clearInterval(timer);
      timer = null;
      renderText();
    }
  });
  container.querySelector('[data-dlg-replay]')?.addEventListener('click', startTypewriter);
  container.querySelectorAll('[data-dlg-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.dlgChoice);
      if (choices[idx] && !choices[idx].locked) onChoice(choices[idx]);
    });
  });

  startTypewriter();
}
