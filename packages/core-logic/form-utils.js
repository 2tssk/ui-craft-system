// packages/core-logic/form-utils.js
// Pure validation & filtering utilities for Rich Forms (Combobox, Date Range, Dropzone, OTP)

export function filterComboboxOptions(options, query, selectedValues = []) {
  const q = String(query ?? '').trim().toLowerCase();
  return options.filter((opt) => {
    const label = String(opt.label ?? '').toLowerCase();
    const value = String(opt.value ?? '').toLowerCase();
    const matches = !q || label.includes(q) || value.includes(q);
    return matches && !selectedValues.includes(opt.value);
  });
}

export function validateDateRange(startStr, endStr) {
  if (!startStr || !endStr) return { valid: true, error: '' };
  if (endStr < startStr) {
    return { valid: false, error: 'วันสิ้นสุดต้องไม่มาก่อนวันเริ่มต้น' };
  }
  return { valid: true, error: '' };
}

export function getDateRangePreset(preset, now = new Date()) {
  const end = new Date(now);
  const start = new Date(now);
  if (preset === '7d') {
    start.setDate(end.getDate() - 6);
  } else if (preset === '30d') {
    start.setDate(end.getDate() - 29);
  } else if (preset === 'quarter') {
    const qStartMonth = Math.floor(end.getMonth() / 3) * 3;
    start.setMonth(qStartMonth, 1);
  }
  const fmt = (d) => d.toISOString().slice(0, 10);
  return { start: fmt(start), end: fmt(end) };
}

export function validateUploadFile(file, { accept = [], maxSizeMB = 5 } = {}) {
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: `ไฟล์ ${file.name} มีขนาดเกิน ${maxSizeMB} MB` };
  }
  if (accept.length > 0) {
    const lowerName = String(file.name ?? '').toLowerCase();
    const mime = String(file.type ?? '').toLowerCase();
    const ok = accept.some((rule) => {
      const r = rule.trim().toLowerCase();
      if (r.startsWith('.')) return lowerName.endsWith(r);
      if (r.endsWith('/*')) return mime.startsWith(r.slice(0, -1));
      return mime === r;
    });
    if (!ok) {
      return { valid: false, error: `ไม่รองรับประเภทไฟล์ ${file.name}` };
    }
  }
  return { valid: true, error: '' };
}

export function parseOtpPaste(raw, length = 6) {
  return String(raw ?? '')
    .replace(/\D/g, '')
    .slice(0, length)
    .split('');
}
