# Architecture Overview — UI Craft System v2.0

## 4-Layer Architecture
1. **Layer 0 — Primitive Tokens** (`tokens/master.tokens.json`): raw colors, spacing, radius, duration, easing, z-index, and font stacks.
2. **Layer 1 — Semantic Tokens** (`light`, `dark`, `game`, and `tokens/themes/*.json`): intent-driven variables such as `--surface-page`, `--fg-primary`, `--accent`, `--game-hp-high`.
3. **Layer 2 — Component Tokens & Headless Logic** (`packages/`):
   - `@ui-craft/core-css`: `tokens.css`, `reset.css`, `utilities.css`
   - `@ui-craft/core-logic`: `createStore`, `escapeHtml`, `trapFocus`, `createToastQueue`, `canTransitionStatus`, `runDataPipeline`, `fuzzyMatch`, `UISound`
   - `@ui-craft/web-components`: `<ui-button>`, `<ui-badge>`
   - `@ui-craft/game-hud-kit`: `SmoothStatBar`, `getSkillSlotState`, `formatCooldownText`, `compareItemStats`
4. **Layer 3 — Domain Templates & Platform Adapters** (`templates/`, `adapters/`, `showcase/`).

## Dependency Rules
- Layer 3 consumes Layer 2 and Layer 1 only.
- Layer 2 references Semantic Tokens rather than hardcoded hex values.
- All interactive state and math live in framework-agnostic pure JS modules.
