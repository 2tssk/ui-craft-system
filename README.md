# UI Craft System

Cross-Platform Design System, Token Pipeline & Interactive Template Hub
covering Web/Portfolio, Enterprise Dashboards, Desktop Apps, and Game HUDs.

## Architecture Highlights
- **3-Tier W3C Design Tokens** (Primitive → Semantic → Component)
- **Multi-Target Token Compiler** (`CSS Variables`, `Unity USS`, `Godot 4 JSON`, `Tailwind JSON`)
- **4 Brand Themes** (`indigo`, `cyber`, `fantasy`, `minimal`) + **4 Density Modes** (`spacious`, `comfortable`, `compact`, `hud-dense`)
- **Interactive Templates**: Portfolio Showcase with Viewport Previewer, ITSM Data Table & Kanban Engine, Action RPG HUD & Inventory Diff
- **Thai-First Typography** (`line-height: 1.35+`, `IBM Plex Sans Thai` + `Inter`, `tabular-nums`) & **WCAG AA Contrast Audit**
- **Zero-Dependency Headless Core**: Reactive Store, Focus-Trapped Modals, Toast Queue, Fuzzy Command Palette (`⌘K`), Web Audio `UISound`

## Quick Start
1. Build tokens:
   ```bash
   npm run build:tokens
   ```
2. Run WCAG contrast audit:
   ```bash
   npm run audit:contrast
   ```
3. Run automated tests:
   ```bash
   npm test
   ```
4. Start the local Showcase Hub server:
   ```bash
   npm run dev
   ```
   Then open `http://localhost:4173`.
