// packages/web-components/rich-forms.js — Combobox, Date Range Picker, Dropzone, Slider, OTP & Inline Edit
import { escapeHtml } from '../core-logic/index.js';
import {
  filterComboboxOptions,
  validateDateRange,
  getDateRangePreset,
  validateUploadFile,
  parseOtpPaste,
} from '../core-logic/form-utils.js';

export function mountCombobox(
  container,
  { options = [], multiple = true, placeholder = 'ค้นหาหรือเลือกแท็ก...', initial = [] } = {}
) {
  if (!container) return;
  let selected = [...initial];
  let query = '';
  let open = false;
  let hi = 0;

  function render() {
    const filtered = filterComboboxOptions(options, query, selected);
    if (hi >= filtered.length) hi = 0;

    container.innerHTML = `
      <div class="combobox">
        ${
          multiple && selected.length
            ? `<div class="combobox-tags">${selected
                .map((v) => {
                  const lbl = options.find((o) => o.value === v)?.label || v;
                  return `<span class="combobox-tag">${escapeHtml(lbl)}<button type="button" data-cb-rm="${escapeHtml(v)}" aria-label="ลบ ${escapeHtml(lbl)}">×</button></span>`;
                })
                .join('')}</div>`
            : ''
        }
        <input type="text" class="search-input full-width" data-cb-input value="${escapeHtml(query)}" placeholder="${escapeHtml(placeholder)}" role="combobox" aria-expanded="${open}" aria-autocomplete="list" />
        ${
          open && filtered.length
            ? `<ul class="combobox-list" role="listbox">${filtered
                .map(
                  (o, idx) =>
                    `<li class="combobox-opt ${idx === hi ? 'is-highlighted' : ''}" role="option" data-cb-pick="${escapeHtml(o.value)}">${escapeHtml(o.label)}</li>`
                )
                .join('')}</ul>`
            : ''
        }
      </div>
    `;

    const input = container.querySelector('[data-cb-input]');
    input?.addEventListener('focus', () => {
      if (!open) {
        open = true;
        render();
        container.querySelector('[data-cb-input]')?.focus();
      }
    });
    input?.addEventListener('input', (e) => {
      query = e.target.value;
      open = true;
      hi = 0;
      const pos = e.target.selectionStart;
      render();
      const next = container.querySelector('[data-cb-input]');
      next?.focus();
      next?.setSelectionRange(pos, pos);
    });
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        hi = Math.min(filtered.length - 1, hi + 1);
        render();
        container.querySelector('[data-cb-input]')?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        hi = Math.max(0, hi - 1);
        render();
        container.querySelector('[data-cb-input]')?.focus();
      } else if (e.key === 'Enter' && filtered[hi]) {
        e.preventDefault();
        selected = multiple ? [...selected, filtered[hi].value] : [filtered[hi].value];
        query = '';
        open = multiple;
        render();
        container.querySelector('[data-cb-input]')?.focus();
      } else if (e.key === 'Backspace' && !query && selected.length) {
        selected.pop();
        render();
        container.querySelector('[data-cb-input]')?.focus();
      } else if (e.key === 'Escape') {
        open = false;
        render();
      }
    });
    container.querySelectorAll('[data-cb-pick]').forEach((li) => {
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const val = li.dataset.cbPick;
        selected = multiple ? [...selected, val] : [val];
        query = '';
        open = false;
        render();
      });
    });
    container.querySelectorAll('[data-cb-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = selected.filter((v) => v !== btn.dataset.cbRm);
        render();
      });
    });
  }

  render();
}

export function mountDateRangePicker(container) {
  if (!container) return;
  let range = getDateRangePreset('7d');
  let error = '';

  function render() {
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input type="date" class="control-select" data-dr-start value="${range.start}" aria-label="จากวันที่" />
          <input type="date" class="control-select" data-dr-end value="${range.end}" aria-label="ถึงวันที่" />
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="btn btn-secondary" style="font-family:var(--font-sans);min-height:30px;padding:0 10px;font-size:0.78rem" data-dr-preset="today">วันนี้</button>
          <button type="button" class="btn btn-secondary" style="font-family:var(--font-sans);min-height:30px;padding:0 10px;font-size:0.78rem" data-dr-preset="7d">7 วัน</button>
          <button type="button" class="btn btn-secondary" style="font-family:var(--font-sans);min-height:30px;padding:0 10px;font-size:0.78rem" data-dr-preset="30d">30 วัน</button>
          <button type="button" class="btn btn-secondary" style="font-family:var(--font-sans);min-height:30px;padding:0 10px;font-size:0.78rem" data-dr-preset="quarter">ไตรมาสนี้</button>
        </div>
        ${error ? `<span style="color:var(--danger);font-size:0.8rem">${escapeHtml(error)}</span>` : ''}
      </div>
    `;
    const check = () => {
      const res = validateDateRange(range.start, range.end);
      error = res.error;
      render();
    };
    container.querySelector('[data-dr-start]')?.addEventListener('change', (e) => {
      range.start = e.target.value;
      check();
    });
    container.querySelector('[data-dr-end]')?.addEventListener('change', (e) => {
      range.end = e.target.value;
      check();
    });
    container.querySelectorAll('[data-dr-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        range = getDateRangePreset(btn.dataset.drPreset);
        error = '';
        render();
      });
    });
  }

  render();
}

export function mountDropzone(container, { accept = ['.png', '.jpg', '.pdf', '.json'], maxSizeMB = 5 } = {}) {
  if (!container) return;
  const files = [];
  let error = '';

  function addFiles(fileList) {
    error = '';
    for (const f of Array.from(fileList)) {
      const v = validateUploadFile(f, { accept, maxSizeMB });
      if (!v.valid) {
        error = v.error;
        continue;
      }
      const entry = { name: f.name, size: f.size, progress: 0 };
      files.push(entry);
      const timer = setInterval(() => {
        entry.progress = Math.min(100, entry.progress + 25);
        render();
        if (entry.progress >= 100) clearInterval(timer);
      }, 180);
    }
    render();
  }

  function render() {
    container.innerHTML = `
      <div>
        <div class="dropzone" data-dz-area role="button" tabindex="0" aria-label="ลากไฟล์มาวางหรือคลิกเพื่อเลือกไฟล์">
          <div class="eyebrow-soft">Upload Files · ${escapeHtml(accept.join(' '))} (Max ${maxSizeMB}MB)</div>
          <p class="muted mt-2" style="font-size:0.84rem">ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์</p>
          <input type="file" data-dz-input hidden multiple accept="${escapeHtml(accept.join(','))}" />
        </div>
        ${error ? `<p style="color:var(--danger);font-size:0.8rem;margin-top:6px">${escapeHtml(error)}</p>` : ''}
        <div class="dropzone-files">
          ${files
            .map(
              (f, idx) => `
            <div class="dropzone-file">
              <div class="dropzone-file-row">
                <span>${escapeHtml(f.name)} (${Math.max(1, Math.round(f.size / 1024))} KB)</span>
                <button type="button" class="btn btn-ghost btn-icon" data-dz-rm="${idx}" aria-label="ลบไฟล์">×</button>
              </div>
              <div class="dropzone-progress"><div style="width:${f.progress}%"></div></div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;
    const area = container.querySelector('[data-dz-area]');
    const input = container.querySelector('[data-dz-input]');
    area?.addEventListener('click', () => input?.click());
    area?.addEventListener('dragover', (e) => {
      e.preventDefault();
      area.classList.add('is-dragover');
    });
    area?.addEventListener('dragleave', () => area.classList.remove('is-dragover'));
    area?.addEventListener('drop', (e) => {
      e.preventDefault();
      area.classList.remove('is-dragover');
      addFiles(e.dataTransfer?.files || []);
    });
    input?.addEventListener('change', (e) => addFiles(e.target.files || []));
    container.querySelectorAll('[data-dz-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        files.splice(Number(btn.dataset.dzRm), 1);
        render();
      });
    });
  }

  render();
}

export function mountOtpInput(container, { length = 6, onComplete = () => {} } = {}) {
  if (!container) return;
  const digits = Array(length).fill('');

  container.innerHTML = `<div class="otp-row" role="group" aria-label="OTP ${length} หลัก">${digits
    .map(
      (_, i) =>
        `<input class="otp-digit" type="text" inputmode="numeric" maxlength="1" data-otp-idx="${i}" aria-label="หลักที่ ${i + 1}" />`
    )
    .join('')}</div>`;

  const inputs = Array.from(container.querySelectorAll('.otp-digit'));
  inputs.forEach((inp, idx) => {
    inp.addEventListener('input', (e) => {
      const val = e.target.value.replace(/\D/g, '');
      digits[idx] = val.slice(-1);
      inp.value = digits[idx];
      if (digits[idx] && idx < length - 1) inputs[idx + 1].focus();
      if (digits.every(Boolean)) onComplete(digits.join(''));
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !inp.value && idx > 0) {
        inputs[idx - 1].focus();
      }
    });
    inp.addEventListener('paste', (e) => {
      e.preventDefault();
      const chars = parseOtpPaste(e.clipboardData?.getData('text') || '', length);
      chars.forEach((ch, ci) => {
        digits[ci] = ch;
        inputs[ci].value = ch;
      });
      inputs[Math.min(chars.length, length - 1)].focus();
      if (digits.every(Boolean)) onComplete(digits.join(''));
    });
  });
}

export function mountInlineEdit(container, { value = 'แก้ไขชื่อโครงการ...', onSave = () => {} } = {}) {
  if (!container) return;
  let current = value;
  let editing = false;

  function render() {
    if (!editing) {
      container.innerHTML = `<button type="button" class="inline-edit-display" data-ie-start><span>${escapeHtml(current)}</span><span class="eyebrow-tech">[EDIT]</span></button>`;
      container.querySelector('[data-ie-start]')?.addEventListener('click', () => {
        editing = true;
        render();
        const inp = container.querySelector('[data-ie-input]');
        inp?.focus();
        inp?.select();
      });
    } else {
      container.innerHTML = `<input type="text" class="search-input" data-ie-input value="${escapeHtml(current)}" />`;
      const inp = container.querySelector('[data-ie-input]');
      const commit = () => {
        if (inp.value.trim()) current = inp.value.trim();
        editing = false;
        onSave(current);
        render();
      };
      inp?.addEventListener('blur', commit);
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') commit();
        if (e.key === 'Escape') {
          editing = false;
          render();
        }
      });
    }
  }

  render();
}
