// packages/core-logic/overlay-manager.js
// Manages Escape stack and auto-flipping context menu positioning inside the viewport

const escapeStack = [];
let listenerBound = false;

function handleGlobalEscape(e) {
  if (e.key !== 'Escape' || escapeStack.length === 0) return;
  const top = escapeStack[escapeStack.length - 1];
  if (top?.onClose) {
    e.preventDefault();
    top.onClose();
  }
}

export function pushEscapeHandler(id, onClose) {
  if (typeof document !== 'undefined' && !listenerBound) {
    document.addEventListener('keydown', handleGlobalEscape);
    listenerBound = true;
  }
  const existing = escapeStack.findIndex((item) => item.id === id);
  if (existing !== -1) escapeStack.splice(existing, 1);
  escapeStack.push({ id, onClose });
  return () => removeEscapeHandler(id);
}

export function removeEscapeHandler(id) {
  const idx = escapeStack.findIndex((item) => item.id === id);
  if (idx !== -1) escapeStack.splice(idx, 1);
}

/**
 * Computes auto-flipped (left, top) coordinates so menus never overflow the viewport
 */
export function computeMenuPosition({
  x,
  y,
  menuWidth,
  menuHeight,
  viewportWidth,
  viewportHeight,
  margin = 8,
}) {
  let left = x;
  let top = y;
  if (left + menuWidth + margin > viewportWidth) {
    left = Math.max(margin, viewportWidth - menuWidth - margin);
  }
  if (top + menuHeight + margin > viewportHeight) {
    top = Math.max(margin, viewportHeight - menuHeight - margin);
  }
  return { left: Math.max(margin, left), top: Math.max(margin, top) };
}
