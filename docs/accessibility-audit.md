# Accessibility Audit Checklist (WCAG 2.1)

- Run `npm run audit:contrast` to verify Light/Dark semantic text pairs and all 4 brand theme button pairs meet `>= 4.5:1` contrast ratio.
- Thai Typography: `line-height: 1.35` minimum on headings and `padding-block: 2px` on truncated labels (`.truncate-th`).
- Tabular Numbers: `.tabular-nums` / `.num-cell` applied to KPIs, table numbers, cooldowns, and HP/MP counters.
- Keyboard Navigation: `Ctrl+K` / `⌘K` opens Command Palette, `Esc` closes modals, `Tab` / `Shift+Tab` stays trapped inside active dialogs.
- Non-color indicators: SLA badges, toast roles (`status` / `alert`), and button states pair color with text or icons.
