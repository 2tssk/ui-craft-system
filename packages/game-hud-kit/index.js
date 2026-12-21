// packages/game-hud-kit/index.js
// SmoothStatBar (delayed damage ghost bar), Cooldown Hotbar State Machine, and Inventory Stat Comparison

export class SmoothStatBar {
  constructor(max, initial = max) {
    this.max = max;
    this.current = initial;
    this.ghost = initial;
    this.display = initial;
    this.holdTimer = 0;
  }

  applyDelta(delta) {
    const prev = this.current;
    this.current = Math.max(0, Math.min(this.max, this.current + delta));
    if (this.current < prev) {
      // Damage taken: hold ghost bar for 0.25s before decaying
      this.holdTimer = 0.25;
    } else {
      // Heal: ghost bar snaps upward immediately
      this.ghost = Math.max(this.ghost, this.current);
    }
  }

  update(dt) {
    // Fast exponential smoothing for primary bar
    this.display += (this.current - this.display) * Math.min(1, dt * 18);

    // Delayed ghost bar decay
    if (this.holdTimer > 0) {
      this.holdTimer = Math.max(0, this.holdTimer - dt);
    } else if (this.ghost > this.current) {
      this.ghost += (this.current - this.ghost) * Math.min(1, dt * 6);
      if (Math.abs(this.ghost - this.current) < 0.2) this.ghost = this.current;
    }
  }

  getRatios() {
    const safeMax = this.max > 0 ? this.max : 1;
    const ratio = this.current / safeMax;
    return {
      fill: Math.max(0, Math.min(1, this.display / safeMax)),
      ghost: Math.max(0, Math.min(1, this.ghost / safeMax)),
      state: ratio < 0.3 ? 'critical' : ratio < 0.6 ? 'warning' : 'healthy',
    };
  }
}

export function getSkillSlotState(slot, currentResource = Infinity) {
  if (slot.locked) return 'LOCKED';
  if ((slot.remaining ?? 0) > 0) return 'COOLDOWN';
  if (currentResource < (slot.cost ?? 0)) return 'OUT_OF_RESOURCE';
  return 'READY';
}

export function formatCooldownText(remaining) {
  if (remaining <= 0) return '';
  if (remaining < 3.0) return remaining.toFixed(1);
  return String(Math.ceil(remaining));
}

export function compareItemStats(candidate, equipped) {
  const keys = new Set([
    ...Object.keys(candidate?.stats ?? {}),
    ...Object.keys(equipped?.stats ?? {}),
  ]);

  return Array.from(keys).map((key) => {
    const nextVal = candidate?.stats?.[key] ?? 0;
    const prevVal = equipped?.stats?.[key] ?? 0;
    const diff = nextVal - prevVal;
    return {
      key,
      nextVal,
      prevVal,
      diff,
      trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'same',
    };
  });
}
