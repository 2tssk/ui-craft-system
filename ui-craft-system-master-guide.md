# UI Craft System — Complete Engineering & UX/UI Architecture Blueprint (v2.0 Deep Edition)

> เอกสารพิมพ์เขียวระดับ **Production Engineering** สำหรับสร้าง **Cross-Platform Design System, Reusable Template Hub และ Portfolio Showcase**\
> ครอบคลุมตั้งแต่ **Token Architecture & Build Pipeline**, **Component API & Keyboard Contracts**, **Web / Enterprise / Desktop / Game Engine Adapters**, **Canvas HUD & Animation Math**, **State Machines**, **Performance Budgets**, **Automated Testing** ไปจนถึง **Portfolio Case Study Kit**

---

## สารบัญ (Table of Contents)

 1. [ปรัชญาและสถาปัตยกรรม 4 ชั้น (4-Layer Architecture)](#1-%E0%B8%9B%E0%B8%A3%E0%B8%B1%E0%B8%8A%E0%B8%8D%E0%B8%B2%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1-4-%E0%B8%8A%E0%B8%B1%E0%B9%89%E0%B8%99-4-layer-architecture)
 2. [ระบบ Design Tokens เชิงลึก (3-Tier Token Model & Pipeline)](#2-%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-design-tokens-%E0%B9%80%E0%B8%8A%E0%B8%B4%E0%B8%87%E0%B8%A5%E0%B8%B6%E0%B8%81-3-tier-token-model--pipeline)
 3. [โครงสร้าง Monorepo & Package Architecture](#3-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87-monorepo--package-architecture)
 4. [Layout Engine, Responsive Grid & Spatial System](#4-layout-engine-responsive-grid--spatial-system)
 5. [Core UX/UI Primitives: API, States & ARIA Contracts](#5-core-uxui-primitives-api-states--aria-contracts)
 6. [หมวด Web & Portfolio Templates (Deep Spec + Code)](#6-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-web--portfolio-templates-deep-spec--code)
 7. [หมวด System, Dashboard & Enterprise Patterns](#7-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-system-dashboard--enterprise-patterns)
 8. [หมวด Game HUD, Inventory & Canvas Rendering Math](#8-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-game-hud-inventory--canvas-rendering-math)
 9. [Cross-Platform Adapters (Web · Electron · Godot 4 · Unity)](#9-cross-platform-adapters-web--electron--godot-4--unity)
10. [Motion Physics, Micro-Interactions & Audio Feedback](#10-motion-physics-micro-interactions--audio-feedback)
11. [Thai Typography Engineering & WCAG AA/AAA Accessibility](#11-thai-typography-engineering--wcag-aaaaa-accessibility)
12. [State Architecture & Reusable Core Modules (TS/JS)](#12-state-architecture--reusable-core-modules-tsjs)
13. [Performance Budgets, Security & Automated QA](#13-performance-budgets-security--automated-qa)
14. [Portfolio Case Study & Technical Presentation Kit](#14-portfolio-case-study--technical-presentation-kit)

---

## 1. ปรัชญาและสถาปัตยกรรม 4 ชั้น (4-Layer Architecture)

ปัญหาของคนทำ Template ใช้เองส่วนใหญ่คือ "ผูกดีไซน์เข้ากับโค้ดแน่นเกินไป" พอจะเปลี่ยนโปรเจกต์จากเว็บไปเป็นระบบหลังบ้านหรือเกม ต้องรื้อใหม่เกือบหมด\
**UI Craft System** แก้ปัญหานี้ด้วยการแยกชั้นความรับผิดชอบออกเป็น 4 ระดับชัดเจน:

```text
╔════════════════════════════════════════════════════════════════════════╗
║ LAYER 0: PRIMITIVE TOKENS (Raw Values)                                 ║
║ indigo-500: #6366f1 | slate-900: #0f172a | space-4: 16px | ms-200      ║
╠════════════════════════════════════════════════════════════════════════╣
║ LAYER 1: SEMANTIC TOKENS (Intent / Meaning)                            ║
║ --surface-page | --surface-card | --fg-primary | --accent | --danger   ║
╠════════════════════════════════════════════════════════════════════════╣
║ LAYER 2: COMPONENT TOKENS & HEADLESS LOGIC                             ║
║ Button | Modal | DataTable | Kanban | StatBar | SlotGrid | CommandMenu ║
║ (แยก Behavior / Keyboard / State ออกจาก Visual Styling)                ║
╠════════════════════════════════════════════════════════════════════════╣
║ LAYER 3: DOMAIN TEMPLATES & PLATFORM ADAPTERS                          ║
║ Web/Portfolio · Enterprise/ITSM · Desktop App · HTML5/Godot/Unity Game ║
╚════════════════════════════════════════════════════════════════════════╝
```

### กฎการพึ่งพา (Dependency Rules)

* **Layer 3** เรียกใช้ Layer 2 และ Layer 1 เท่านั้น ห้าม Hardcode สี Hex หรือค่าพิกเซลลอยๆ
* **Layer 2** ห้ามอ้างถึง Layer 0 (`#6366f1`) โดยตรง ต้องอ้างผ่าน Semantic Token (`var(--accent)`) เสมอ เพื่อให้เปลี่ยนธีมได้ทันทีโดยไม่แก้คอมโพเนนต์
* **Headless Separation:** Logic การทำงาน (เช่น การย้ายการ์ด Kanban, การ Clamp ค่า HP, การควบคุม Focus Trap ใน Modal) ต้องแยกเป็น Pure Function/Controller เพื่อให้ย้ายไปใช้ใน React, Vue, Vanilla JS หรือแม้แต่แปลงแนวคิดไปเขียนใน C#/GDScript ได้ง่าย

---

## 2. ระบบ Design Tokens เชิงลึก (3-Tier Token Model & Pipeline)

### 2.1 Master Token Schema (`tokens/master.tokens.json` — รูปแบบ W3C Design Tokens)

```json
{
  "primitive": {
    "color": {
      "slate": {
        "50": "#f8fafc", "100": "#f1f5f9", "200": "#e2e8f0", "300": "#cbd5e1",
        "400": "#94a3b8", "500": "#64748b", "600": "#475569", "700": "#334155",
        "800": "#1e293b", "900": "#0f172a", "950": "#090d16"
      },
      "indigo": { "400": "#818cf8", "500": "#6366f1", "600": "#4f46e5", "700": "#4338ca" },
      "emerald": { "400": "#34d399", "500": "#10b981", "600": "#059669" },
      "amber": { "400": "#fbbf24", "500": "#f59e0b", "600": "#d97706" },
      "rose": { "400": "#fb7185", "500": "#f43f5e", "600": "#e11d48" },
      "sky": { "400": "#38bdf8", "500": "#0ea5e9", "600": "#0284c7" },
      "purple": { "400": "#c084fc", "500": "#a855f7", "600": "#9333ea" }
    },
    "space": {
      "0": "0px", "1": "4px", "2": "8px", "3": "12px", "4": "16px",
      "5": "20px", "6": "24px", "8": "32px", "10": "40px", "12": "48px", "16": "64px"
    },
    "radius": {
      "none": "0px", "xs": "4px", "sm": "6px", "md": "8px",
      "lg": "12px", "xl": "16px", "2xl": "20px", "full": "9999px"
    },
    "duration": {
      "instant": "75ms", "fast": "120ms", "base": "200ms", "slow": "320ms", "dramatic": "500ms"
    },
    "easing": {
      "standard": "cubic-bezier(0.2, 0, 0, 1)",
      "enter": "cubic-bezier(0, 0, 0.2, 1)",
      "exit": "cubic-bezier(0.4, 0, 1, 1)",
      "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)"
    }
  },
  "semantic": {
    "light": {
      "surface.page": "{primitive.color.slate.50}",
      "surface.card": "#ffffff",
      "surface.subtle": "{primitive.color.slate.100}",
      "surface.elevated": "#ffffff",
      "border.subtle": "{primitive.color.slate.200}",
      "border.strong": "{primitive.color.slate.300}",
      "fg.primary": "{primitive.color.slate.900}",
      "fg.secondary": "{primitive.color.slate.600}",
      "fg.muted": "{primitive.color.slate.500}",
      "fg.inverse": "#ffffff"
    },
    "dark": {
      "surface.page": "{primitive.color.slate.950}",
      "surface.card": "#111827",
      "surface.subtle": "{primitive.color.slate.800}",
      "surface.elevated": "#172033",
      "border.subtle": "#1f2937",
      "border.strong": "{primitive.color.slate.700}",
      "fg.primary": "{primitive.color.slate.50}",
      "fg.secondary": "{primitive.color.slate.300}",
      "fg.muted": "{primitive.color.slate.400}",
      "fg.inverse": "{primitive.color.slate.900}"
    },
    "game": {
      "hp.high": "{primitive.color.emerald.500}",
      "hp.mid": "{primitive.color.amber.500}",
      "hp.low": "{primitive.color.rose.500}",
      "mp.fill": "{primitive.color.sky.500}",
      "stamina.fill": "{primitive.color.amber.400}",
      "rarity.common": "{primitive.color.slate.400}",
      "rarity.uncommon": "{primitive.color.emerald.400}",
      "rarity.rare": "{primitive.color.sky.400}",
      "rarity.epic": "{primitive.color.purple.500}",
      "rarity.legend": "{primitive.color.amber.400}"
    }
  }
}
```

### 2.2 Token Compiler Script (Node.js — แปลง JSON เดียวเป็น CSS, Tailwind Config และ Godot/Unity)

```js
// scripts/build-tokens.mjs
import fs from 'node:fs';
import path from 'node:path';

const raw = JSON.parse(fs.readFileSync('tokens/master.tokens.json', 'utf8'));

function resolveRef(val, root) {
  if (typeof val !== 'string' || !val.startsWith('{')) return val;
  const keys = val.slice(1, -1).split('.');
  return keys.reduce((acc, k) => (acc ? acc[k] : undefined), root) ?? val;
}

function toCssVars(obj, prefix = '') {
  return Object.entries(obj)
    .map(([k, v]) => `  --${prefix}${k.replace(/\./g, '-')}: ${resolveRef(v, raw)};`)
    .join('\n');
}

const cssOutput = `/* AUTO-GENERATED — DO NOT EDIT DIRECTLY */
:root {
${toCssVars(raw.semantic.light)}
${toCssVars(raw.semantic.game, 'game-')}
}

html.dark {
${toCssVars(raw.semantic.dark)}
}
`;

fs.mkdirSync('dist/tokens', { recursive: true });
fs.writeFileSync('dist/tokens/tokens.css', cssOutput);

// Generate Unity USS Variables
const ussOutput = `:root {\n${toCssVars(raw.semantic.dark)}\n${toCssVars(raw.semantic.game, 'game-')}\n}\n`;
fs.writeFileSync('dist/tokens/tokens.uss', ussOutput);

console.log('Built CSS and Unity USS tokens successfully.');
```

### 2.3 Density Modes (ความแน่นของ UI ตามประเภทงาน)

| โหมด | Base Padding | Row Height | Font Size | เหมาะกับ |
| :--- | :--- | :--- | :--- | :--- |
| **Spacious** | `24px` | `52px` | `16px` | Landing Page, Portfolio, Consumer Web |
| **Comfortable** | `16px` | `44px` | `14px` | General Web App, SaaS, Settings |
| **Compact** | `10px` | `34px` | `13px` | Enterprise ITSM, Admin Table, Data Console |
| **HUD Dense** | `8px` | `32px` | `12px` | Game Overlay, Inventory Grid, Telemetry |

---

## 3. โครงสร้าง Monorepo & Package Architecture

ถ้าต้องการทำเป็นระบบจริงที่เอาไปใส่พอร์ตแล้วดูเป็นระดับ Senior / Architect แนะนำให้จัดโครงสร้างแบบ **Modular Monorepo**:

```text
ui-craft-system/
├── package.json                     # Workspaces + Scripts (build:tokens, dev, test)
├── tokens/
│   ├── master.tokens.json           # W3C Token Source
│   └── themes/                      # Brand presets (indigo, cyber, fantasy, minimal)
├── scripts/
│   ├── build-tokens.mjs             # JSON -> CSS / USS / Godot JSON
│   └── audit-contrast.mjs           # เช็ก WCAG contrast อัตโนมัติทุกคู่สี
├── packages/
│   ├── core-css/                    # tokens.css, reset.css, utilities.css
│   ├── core-logic/                  # Pure TS controllers (Modal, Toast, Kanban, StatBar)
│   ├── web-components/              # Custom Elements (<ui-button>, <ui-modal>) ใช้ได้ทุก framework
│   └── game-hud-kit/                # HTML5 Canvas HUD helpers + DOM Overlay components
├── templates/
│   ├── web/                         # Landing, Portfolio, CaseStudy, Docs
│   ├── system/                      # KPI Dashboard, DataTable, ITSM Kanban, Settings
│   └── game/                        # Action RPG HUD, Inventory, Dialogue, Pause Menu
├── adapters/
│   ├── react-tailwind/              # ตัวอย่างประกอบใช้กับ React/Next.js
│   ├── electron-desktop/            # Frameless window + Titlebar + OS Theme sync
│   ├── godot-4/                     # Theme generator & Anchor scene guide
│   └── unity-ui-toolkit/            # USS mapping & C# data binding pattern
├── showcase/
│   └── index.html                   # Interactive Live Hub (Deploy ขึ้น GitHub Pages/Vercel)
└── docs/
    ├── architecture.md
    ├── accessibility-audit.md
    └── portfolio-case-study.md
```

---

## 4. Layout Engine, Responsive Grid & Spatial System

### 4.1 Breakpoints มาตรฐานและการปรับโครงสร้าง

| Token | Width | Columns | Gutter | Margin | พฤติกรรม Layout |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `xs` | `< 640px` | 4 | `12px` | `16px` | Stack 1 คอลัมน์, Bottom Nav / Drawer Menu |
| `sm` | `640px` | 6 | `16px` | `20px` | Grid 2 คอลัมน์สำหรับการ์ด KPI |
| `md` | `768px` | 8 | `20px` | `24px` | Collapsible Sidebar, Split View 1:1 |
| `lg` | `1024px` | 12 | `24px` | `32px` | Persistent Sidebar (`240px`) + Main Content |
| `xl` | `1280px` | 12 | `24px` | `40px` | Master-Detail + Inspector Panel |
| `2xl` | `1536px` | 12 | `28px` | Auto | จำกัด `max-width: 1440px` กลางจอ (ยกเว้น Full-Canvas App/Game) |

### 4.2 Container Queries (อนาคตของ Reusable Component)

แทนที่จะพึ่ง `@media` (ขนาดจอทั้งหน้าต่าง) อย่างเดียว ให้ใช้ **CSS Container Queries** เพื่อที่การ์ดเดียวกันเมื่อวางใน Sidebar แคบๆ จะเรียงแนวตั้ง แต่เมื่อวางในพื้นที่กว้างจะขยายเป็นแนวนอนอัตโนมัติ:

```css
.card-wrapper {
  container-type: inline-size;
  container-name: card;
}

.adaptive-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

@container card (min-width: 420px) {
  .adaptive-card {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
```

### 4.3 Z-Index Governance (ป้องกันปัญหา Layer ตีกัน)

ห้ามเขียน `z-index: 9999` เด็ดขาด ให้ใช้ Layer Scale คงที่:

* `0` — Base Content / Game Canvas
* `10` — In-Card Floating Badges / Sticky Table Column
* `20` — Sticky Table Header / Sub-Toolbar
* `30` — Global Top Header / Sidebar
* `40` — Dropdown / Combobox / Context Menu
* `50` — Modal Backdrop & Dialog
* `60` — Nested Drawer / Popover inside Modal
* `70` — Toast Notification Stack
* `80` — Tooltip & Dragging Ghost Preview

---

## 5. Core UX/UI Primitives: API, States & ARIA Contracts

### 5.1 Button Matrix & Specification

| Variant | พื้นหลัง | ข้อความ | ขอบ | การใช้งาน |
| :--- | :--- | :--- | :--- | :--- |
| `primary` | `var(--accent)` | `#ffffff` | none | Action หลักของหน้า (มีได้ไม่เกิน 1 ปุ่มต่อ 1 พื้นที่) |
| `secondary` | `var(--surface-subtle)` | `var(--fg-primary)` | `1px solid var(--border-subtle)` | Action รอง เช่น ยกเลิก, ดูรายละเอียด |
| `ghost` | `transparent` | `var(--fg-secondary)` | none | ปุ่มใน Toolbar, Icon Button |
| `danger` | `var(--danger)` | `#ffffff` | none | ลบข้อมูล, ยกเลิกถาวร (ต้องมี Confirm) |

**กฎของ Loading Button:**

* เมื่อ `loading = true`: ต้อง `aria-busy="true"`, `disabled`, ล็อกความกว้างปุ่มเดิมไว้ (`min-width`) เพื่อไม่ให้ปุ่มหดจน UI ข้างๆ ขยับ

### 5.2 Modal / Dialog Contract (A11y-Compliant)

1. ต้องมี `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`
2. **Focus Trap:** กด `Tab` วนอยู่เฉพาะองค์ประกอบข้างใน Modal ห้ามหลุดไปข้างหลัง
3. **Focus Restoration:** เมื่อปิด Modal ต้องคืนโฟกัสกลับไปที่ปุ่มที่กดเปิด Modal นั้น
4. **Scroll Lock:** ล็อก `body` ไม่ให้เลื่อนข้างหลัง แต่ให้เนื้อหาภายใน Modal เลื่อนได้ปกติ
5. **Dismiss:** กด `Esc` หรือคลิก Backdrop เพื่อปิด (ยกเว้น Destructive Confirm ที่ต้องเลือกชัดเจน)

### 5.3 Toast Notification Queue

* แสดงพร้อมกันสูงสุด **3 อัน** (เกินกว่านั้นเข้าคิวหรือพับรวม)
* ระยะเวลาแสดงผลอัตโนมัติ: `info/success` = `2.5–3.5s`, `warning` = `5s`, `error` = ไม่ปิดเองจนกว่าผู้ใช้จะกดปิด
* หยุดนับเวลาถอยหลัง (Pause Timer) เมื่อผู้ใช้เอาเมาส์ชี้บน Toast
* ใช้ `role="status"` + `aria-live="polite"` สำหรับแจ้งเตือนปกติ และ `role="alert"` สำหรับ Error

### 5.4 Command Palette (`⌘K` / `Ctrl+K`) Architecture

* ดัชนีคำสั่งแบบ Flat Array: `{ id, title, keywords[], group, shortcut, action() }`
* รองรับ Fuzzy Match ทั้งภาษาไทยและอังกฤษ
* แสดงรายการล่าสุด (Recent Commands) เมื่อช่องค้นหายังว่าง

---

## 6. หมวด Web & Portfolio Templates (Deep Spec + Code)

### 6.1 Hero Section + Value Proposition Formula

โครงสร้างข้อความที่แปลงผู้เข้าชมให้เข้าใจงานทันที:

* **Eyebrow Badge:** บอกสถานะหรือหมวดงาน (เช่น `Design System · v2.0`)
* **H1 Headline (6–10 คำ):** ระบุสิ่งที่ทำ + ผลลัพธ์ที่ได้
* **Subheadline (15–25 คำ):** อธิบายว่าใช้กับอะไรได้บ้างและต่างจากของทั่วไปยังไง
* **CTA Pair:** ปุ่มหลัก (`ทดลองใช้งาน`) + ปุ่มรอง (`ดูโครงสร้างโค้ด`)

### 6.2 Portfolio Showcase Card (สำหรับแสดงผลงานหลายสาย)

ฟิลด์ข้อมูลมาตรฐานของแต่ละโปรเจกต์ (`ProjectSchema`):

```ts
export interface PortfolioProject {
  id: string;
  title: string;
  category: 'web' | 'system' | 'game' | 'tool';
  year: number;
  role: string;
  summary: string;
  problem: string;
  solution: string;
  metrics: { label: string; value: string }[];
  techStack: string[];
  links: { live?: string; repo?: string; caseStudy?: string };
  highlights: string[];
}
```

### 6.3 Responsive Viewport Previewer (สำหรับโชว์ในพอร์ต)

ให้ผู้เปิดพอร์ตสามารถสลับดู Template ที่เราสร้างใน 3 ขนาดได้ทันที:

* `Desktop`: `100%` (หรือ `1280px`)
* `Tablet`: `768px` (หรือ `max-w-md` ในกรอบ Modal)
* `Mobile`: `375px` (จำลอง iPhone/Android มาตรฐาน)

---

## 7. หมวด System, Dashboard & Enterprise Patterns

### 7.1 High-Density Data Table Architecture

สำหรับระบบจริงที่มีข้อมูลหลักพัน–หลักหมื่นแถว (เช่น ITSM Tickets, Inventory Logs, Order Management):

1. **Data Pipeline (Client/Server Agnostic):**

   ```text
   Raw Data -> Filter (Status/Date/Facet) -> Search (Debounced 250ms) -> Sort -> Paginate/Virtualize
   ```
2. **Column Definition Schema:**

   ```ts
   interface ColumnDef<T> {
     key: keyof T;
     label: string;
     width?: string;
     align?: 'left' | 'center' | 'right';
     sortable?: boolean;
     sticky?: 'left' | 'right';
     render?: (value: unknown, row: T) => string;
   }
   ```
3. **Tabular Numbers Rule:** ทุกคอลัมน์ที่เป็นตัวเลข วันที่ เวลา หรือรหัส Ticket ต้องใช้:

   ```css
   .num-cell {
     font-variant-numeric: tabular-nums;
     text-align: right;
   }
   ```
4. **Bulk Action Bar:** เมื่อเลือก Checkbox อย่างน้อย 1 แถว ให้แสดง Floating Action Bar ด้านล่าง (เช่น `เลือกแล้ว 4 รายการ | เปลี่ยนสถานะ | มอบหมายงาน | Export CSV`)

### 7.2 Enterprise Workflow / Kanban Engine

* **State Transitions:** กำหนด Transition Rules ได้ (เช่น ห้ามข้ามจาก `New` ไป `Closed` โดยไม่ผ่าน `Resolved` ในระบบ ITSM)
* **Optimistic UI:** เมื่อผู้ใช้ลากหรือคลิกย้ายการ์ด ให้ UI เปลี่ยนทันที แล้วค่อยส่ง API ข้างหลัง ถ้า API พังค่อย Rollback พร้อม Toast แจ้งเหตุผล
* **SLA Visual Escalation:**
  * เหลือเวลา `> 30%` → ป้ายสีเทา/ฟ้า
  * เหลือเวลา `10–30%` → ป้ายสี `--warning`
  * เกินเวลา (Breached) → ป้ายสี `--danger` + ไอคอนเตือน

### 7.3 Master-Detail Inspector Pattern

เหมาะกับโปรแกรมเดสก์ท็อปและระบบองค์กรอย่างมาก:

* ด้านซ้าย (`35–40%`): รายการ Searchable List
* ด้านขวา (`60–65%`): รายละเอียดเต็ม + Timeline ประวัติการแก้ไข + Action Form
* บนมือถือ: ซ่อนแผงขวาแล้วเปิดเป็น Slide-over Drawer เมื่อคลิกรายการ

---

## 8. หมวด Game HUD, Inventory & Canvas Rendering Math

### 8.1 Dual-Layer Game UI Strategy (DOM Overlay vs. Canvas)

| แนวทาง | จุดแข็ง | จุดอ่อน | เหมาะกับส่วนไหนของเกม |
| :--- | :--- | :--- | :--- |
| **DOM / HTML Overlay** | จัด Layout Responsive ง่าย, ฟอนต์ภาษาไทยคมกริบ, รองรับ Screen Reader | ต้องระวัง Event ทะลุ (`pointer-events: none` ที่ชั้นนอก, `auto` ที่ปุ่ม) | Inventory, Dialogue, Quest Log, Options Menu, Lobby |
| **Pure `<canvas>` HUD** | 60–120 FPS เนียนสนิท, ใส่ Shader/Glow/Particle ทับ HUD ได้โดยตรง | จัด Text Wrapping ภาษาไทยและ Scrollbar เองยาก | Floating Damage Numbers, World-Space HP Bar บนหัวมอนสเตอร์, Minimap, Crosshair |

### 8.2 Delayed Damage Ghost Bar (คณิตศาสตร์ที่ทำให้แถบเลือดรู้สึก "มีน้ำหนัก")

```ts
export class SmoothStatBar {
  current: number;
  max: number;
  ghost: number;      // แถบสีขาว/แดงอ่อนที่ค่อยๆ ไหลตาม
  display: number;    // แถบจริงที่สมูทเล็กน้อย
  private holdTimer = 0;

  constructor(max: number, initial = max) {
    this.max = max;
    this.current = initial;
    this.ghost = initial;
    this.display = initial;
  }

  applyDelta(delta: number) {
    const prev = this.current;
    this.current = Math.max(0, Math.min(this.max, this.current + delta));
    if (this.current < prev) {
      // โดนดาเมจ: ค้างแถบ ghost ไว้ 0.25 วินาทีก่อนค่อยหด
      this.holdTimer = 0.25;
    } else {
      // ฮีล: ให้ ghost ขยับขึ้นตามทันที
      this.ghost = Math.max(this.ghost, this.current);
    }
  }

  update(dt: number) {
    // Smooth display bar (fast exponential decay)
    this.display += (this.current - this.display) * Math.min(1, dt * 18);

    // Delayed ghost bar
    if (this.holdTimer > 0) {
      this.holdTimer -= dt;
    } else if (this.ghost > this.current) {
      this.ghost += (this.current - this.ghost) * Math.min(1, dt * 6);
      if (Math.abs(this.ghost - this.current) < 0.2) this.ghost = this.current;
    }
  }

  getRatios() {
    const safeMax = this.max > 0 ? this.max : 1;
    return {
      fill: this.display / safeMax,
      ghost: this.ghost / safeMax,
      state: this.current / safeMax < 0.3 ? 'critical' : this.current / safeMax < 0.6 ? 'warning' : 'healthy'
    };
  }
}
```

### 8.3 Cooldown Sweep & Hotbar State Machine

แต่ละช่องใน Hotbar (`1–8`) มีสถานะชัดเจน:

* `READY`: ปุ่มสว่าง, กดได้
* `COOLDOWN`: มี Overlay ทึบแสงหมุนตามเข็มนาฬิกา (`conic-gradient`) + ตัวเลขวินาทีทศนิยม 1 ตำแหน่งเมื่อเหลือน้อยกว่า `3.0s`
* `OUT_OF_RESOURCE`: ไอคอนสีจาง + กรอบฟ้า/แดงบอกว่า MP หรือ Stamina ไม่พอ
* `LOCKED`: มีไอคอนแม่กุญแจ

```css
/* Radial Cooldown Overlay ด้วย CSS ล้วน */
.skill-cooldown-mask {
  position: absolute;
  inset: 0;
  background: conic-gradient(
    rgba(2, 6, 23, 0.78) calc(var(--cd-progress, 0) * 360deg),
    transparent 0deg
  );
  pointer-events: none;
}
```

### 8.4 Inventory Data Model & Stat Comparison Logic

```ts
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legend';

export interface GameItem {
  id: string;
  name: string;
  slot: 'weapon' | 'armor' | 'accessory' | 'consumable';
  rarity: Rarity;
  stats: Partial<Record<'atk' | 'def' | 'spd' | 'crit' | 'hp', number>>;
  stackable: boolean;
  qty: number;
  description: string;
}

export function compareItemStats(candidate: GameItem, equipped?: GameItem) {
  const keys = new Set([
    ...Object.keys(candidate.stats),
    ...Object.keys(equipped?.stats ?? {})
  ]) as Set<keyof GameItem['stats']>;

  return Array.from(keys).map((key) => {
    const nextVal = candidate.stats[key] ?? 0;
    const prevVal = equipped?.stats[key] ?? 0;
    const diff = nextVal - prevVal;
    return { key, nextVal, prevVal, diff, trend: diff > 0 ? 'up' : diff < 0 ? 'down' : 'same' };
  });
}
```

---

## 9. Cross-Platform Adapters (Web · Electron · Godot 4 · Unity)

### 9.1 Web / React / Tailwind Adapter

ผูก `tokens.css` เข้ากับ `tailwind.config.js` เพื่อให้ใช้คลาสอย่าง `bg-card`, `text-muted`, `border-subtle` ได้ตรงๆ:

```js
// tailwind.config.js
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        page: 'var(--surface-page)',
        card: 'var(--surface-card)',
        subtle: 'var(--surface-subtle)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)'
      },
      borderColor: {
        subtle: 'var(--border-subtle)',
        strong: 'var(--border-strong)'
      },
      textColor: {
        main: 'var(--fg-primary)',
        muted: 'var(--fg-muted)'
      }
    }
  }
};
```

### 9.2 Desktop App Adapter (Electron / Tauri)

* **Custom Titlebar:** เพิ่ม `-webkit-app-region: drag;` ที่ Header และ `-webkit-app-region: no-drag;` ที่ปุ่มควบคุมทั้งหมด
* **OS Theme Sync:** ฟัง `window.matchMedia('(prefers-color-scheme: dark)')` เมื่อผู้ใช้เลือกโหมด `System`
* **Keyboard-First:** ผูก Accelerator (`Ctrl+K`, `Ctrl+S`, `Ctrl+,` สำหรับ Settings) ให้เหมือน Native App

### 9.3 Godot 4 Adapter (GDScript Token Loader)

โหลดไฟล์ `tokens.json` เดียวกันมาสร้าง `StyleBoxFlat` และธีมอัตโนมัติใน Godot 4:

```gdscript
# ui_theme_loader.gd
extends Node

func build_card_style(tokens: Dictionary) -> StyleBoxFlat:
    var box := StyleBoxFlat.new()
    box.bg_color = Color.html(tokens["semantic"]["dark"]["surface.card"])
    box.border_color = Color.html(tokens["semantic"]["dark"]["border.subtle"])
    box.set_border_width_all(1)
    box.set_corner_radius_all(16)
    box.content_margin_left = 16
    box.content_margin_right = 16
    box.content_margin_top = 16
    box.content_margin_bottom = 16
    return box
```

### 9.4 Unity UI Toolkit (USS) Adapter

นำไฟล์ `dist/tokens/tokens.uss` ที่คอมไพล์จากข้อ 2.2 มาแปะใน Unity UI Builder ได้ทันที แล้วเขียนคลาสคอมโพเนนต์อ้างตัวแปรเดียวกัน:

```css
/* GameCard.uss */
.surface-card {
  background-color: var(--surface-card);
  border-color: var(--border-subtle);
  border-width: 1px;
  border-radius: 16px;
  padding: 16px;
}

.hp-bar-fill {
  background-color: var(--game-hp-high);
  transition-property: width, background-color;
  transition-duration: 200ms;
}
```

---

## 10. Motion Physics, Micro-Interactions & Audio Feedback

### 10.1 กฎความเร็วของแอนิเมชัน (Duration Budget)

* **Micro Feedback** (ปุ่มกด, Checkbox, Switch, Hover): `75ms – 150ms`
* **State Transition** (Tab indicator, Bar fill, Card hover): `180ms – 240ms`
* **Overlay Enter / Exit** (Modal, Drawer, Toast): Enter `220ms` (`--ease-enter`), Exit `160ms` (`--ease-exit` — ขาออกต้องเร็วกว่าขาเข้าเสมอ)
* **ห้ามใช้แอนิเมชันบน `width`, `height`, `top`, `left`** เมื่อหลีกเลี่ยงได้ ให้ใช้ `transform` และ `opacity` เพื่อให้รันบน GPU Compositor ที่ 60fps

### 10.2 Synthesized UI Sound Engine (Web Audio API — ไม่ต้องโหลดไฟล์เสียง)

เหมาะมากสำหรับ Game UI หรือ Interactive Portfolio ที่มีปุ่มเปิด/ปิดเสียง:

```js
export const UISound = {
  ctx: null,
  enabled: false,

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume();
  },

  play(type = 'click') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);       // D5
      osc.frequency.setValueAtTime(880.0, now + 0.07); // A5
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.23);
    }
  }
};
```

---

## 11. Thai Typography Engineering & WCAG AA/AAA Accessibility

### 11.1 ปัญหาที่พบบ่อยในเว็บภาษาไทยและวิธีแก้ถาวร

| ปัญหา | สาเหตุ | วิธีแก้มาตรฐาน |
| :--- | :--- | :--- |
| สระบน (เช่น ี้, ื้) โดนตัดขาดในปุ่ม/หัวข้อ | ใช้ `line-height: 1` คู่กับ `overflow: hidden` | กำหนด `line-height: 1.35` ขั้นต่ำ และใส่ `padding-block: 2px` บนข้อความ `truncate` |
| ตัวอักษรไทยดูเล็กกว่าภาษาอังกฤษในบรรทัดเดียวกัน | X-height ของฟอนต์ไทยเล็กกว่า Latin | ใช้คู่ฟอนต์ที่จูนสัดส่วนมาแล้ว เช่น `Inter` + `Noto Sans Thai` หรือ `IBM Plex Sans Thai` |
| ตัวเลขใน KPI/HUD เต้นไปมาเมื่อค่าเปลี่ยน | ฟอนต์เป็น Proportional Width | ใส่ `font-variant-numeric: tabular-nums;` เสมอ |
| ข้อความยาวเกินไปอ่านแล้วหลงบรรทัด | Container กว้างเต็มจอ 1440px | ล็อกความกว้างย่อหน้าบทความไว้ที่ `max-width: 65ch – 72ch` |

### 11.2 Contrast Audit Checklist (WCAG 2.1)

* ข้อความปกติ (`< 18px`): Contrast Ratio `>= 4.5:1`
* ข้อความใหญ่ (`>= 18px bold` หรือ `>= 24px`) และไอคอน UI/ขอบ Input: `>= 3.0:1`
* ห้ามใช้สีเขียว/แดงอย่างเดียวในการบอกสถานะ (เช่น HP ต่ำ, Error, Pass/Fail) ต้องมี **ไอคอนหรือข้อความกำกับ** เสมอ
* ทุก Icon-only button ต้องมี `aria-label` ที่สื่อความหมายชัดเจน (เช่น `aria-label="ปิดหน้าต่าง"`)

---

## 12. State Architecture & Reusable Core Modules (TS/JS)

### 12.1 Lightweight Reactive Store (Zero-Dependency — ใช้ได้กับทุกโปรเจกต์)

```js
export function createStore(initialState) {
  let state = structuredClone(initialState);
  const listeners = new Set();

  return {
    getState: () => state,
    setState(updater) {
      const next = typeof updater === 'function' ? updater(state) : updater;
      state = { ...state, ...next };
      listeners.forEach((fn) => fn(state));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
}
```

### 12.2 Event Delegation Pattern (ป้องกัน Memory Leak เวลามีการ Re-render บ่อย)

แทนที่จะผูก `addEventListener` ใหม่ทุกครั้งที่สร้างการ์ด 50 ใบ ให้ผูกที่ Parent Container จุดเดียวแล้วแยกงานด้วย `data-action`:

```js
document.getElementById('appRoot').addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;

  const { action, id } = target.dataset;
  const handlers = {
    'open-modal': () => openModal(id),
    'move-task': () => advanceTask(id),
    'equip-item': () => equipItem(id)
  };
  handlers[action]?.();
});
```

### 12.3 Modal Focus Trap Utility

```js
export function trapFocus(container) {
  const selector = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
  const nodes = Array.from(container.querySelectorAll(selector));
  if (!nodes.length) return () => {};

  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  first.focus();

  function onKeydown(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', onKeydown);
  return () => container.removeEventListener('keydown', onKeydown);
}
```

---

## 13. Performance Budgets, Security & Automated QA

### 13.1 Performance Budgets (ตัวเลขเป้าหมายสำหรับ Showcase & Production)

| ตัวชี้วัด | เป้าหมาย (Target) | วิธีคุมให้ผ่าน |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | `< 1.8s` | Preconnect Google Fonts, ไม่ใส่รูป Hero หนักเกิน `150KB`, ใช้ WebP/AVIF |
| **CLS** (Cumulative Layout Shift) | `< 0.05` | กำหนด `aspect-ratio` หรือความสูงคงที่ให้การ์ด, กราฟ และรูปภาพ |
| **INP** (Interaction to Next Paint) | `< 100ms` | ใช้ Event Delegation, Debounce ช่องค้นหา, ไม่ทำ Heavy DOM Loop บน Main Thread |
| **Game HUD Frame Budget** | `< 2ms / frame` | อัปเดต DOM เฉพาะเมื่อค่าตัวเลขเปลี่ยนจริง (Dirty Flag) ไม่เขียน `innerHTML` ทุกเฟรม |

### 13.2 Security Hygiene สำหรับ Frontend Template

* **ป้องกัน XSS:** ห้ามนำข้อมูลที่ผู้ใช้พิมพ์ไปยัดใส่ `innerHTML` ตรงๆ ให้ใช้ `textContent` หรือผ่านฟังก์ชัน `escapeHtml()` ก่อนเสมอ:

  ```js
  export const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  ```
* **Safe Storage:** ครอบ `localStorage` / `sessionStorage` ด้วย `try/catch` เสมอ (กันพังใน Private Mode หรือ Sandboxed Iframe)
* **External Links:** ลิงก์ภายนอกที่ใช้ `target="_blank"` ต้องใส่ `rel="noopener noreferrer"` เสมอ

### 13.3 Automated QA Checklist

* **Visual Regression:** ทดสอบที่ความกว้าง `360px`, `768px`, `1280px`, `1440px` ทั้ง Light และ Dark Mode
* **Stress Test ข้อมูลจริง:** ลองใส่ชื่อภาษาไทยยาว 80 ตัวอักษร, ตัวเลข 9 หลัก (`999,999,999`), และรายการว่าง `0 items` ดูว่า Layout พังไหม
* **Keyboard-Only Walk:** ถอดเมาส์ออกแล้วลองใช้งานทั้งหน้าด้วย `Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`

---

## 14. Portfolio Case Study & Technical Presentation Kit

### 14.1 สูตรการนำเสนอในพอร์ตโฟลิโอให้ดูต่างจากเว็บ Template ทั่วไป

แทนที่จะเขียนแค่ *"สร้างเว็บคลัง Template ด้วย HTML/CSS/JS"* ให้เล่าในมุม **System Thinking**:

1. **Architecture First:** โชว์แผนภาพ 4-Layer Architecture และวิธีที่ Token JSON เดียวส่งออกได้ทั้ง Web CSS, Unity USS และ Godot Theme
2. **Live Proof:** ฝังหน้า Interactive Hub ให้กรรมการหรือลูกค้ากดเปลี่ยนสีหลัก, สลับ Dark/Light, ย้ายการ์ด Kanban, และกดลด-เพิ่ม HP/MP ได้จริงโดยไม่ต้องติดตั้งอะไร
3. **Cross-Domain Versatility:** ชี้ให้เห็นว่าคุณเข้าใจทั้ง UX ของ **Web Marketing** (CTA/Conversion), **Enterprise System** (Density/Table/Workflow) และ **Game UI** (Safe Area/Feedback/Cooldown)
4. **Engineering Rigor:** พูดถึง A11y Focus Trap, Thai Typography Line-height, Tabular Numbers, XSS Escaping และ Zero-Dependency State Store

### 14.2 โครงสร้าง `README.md` สำหรับ GitHub Repository

```markdown
# UI Craft System
Cross-Platform Design System, Token Pipeline & Interactive Template Hub
covering Web/Portfolio, Enterprise Dashboards, Desktop Apps, and Game HUDs.

## Live Interactive Demo
- [Open Live Showcase](https://your-username.github.io/ui-craft-system/)

## Architecture Highlights
- 3-Tier W3C Design Tokens (Primitive -> Semantic -> Component)
- Multi-Target Token Compiler (CSS Variables, Unity USS, Godot JSON)
- Interactive Templates: SaaS Hero, Portfolio, KPI Dashboard, Kanban, Action RPG HUD, Inventory
- Thai-First Typography & WCAG AA Contrast Baseline
- Zero-Dependency Reactive Store & Focus-Trapped Accessible Modals

## Quick Start
1. Clone repository
2. Run `node scripts/build-tokens.mjs` to compile theme tokens
3. Open `showcase/index.html` or import `dist/tokens/tokens.css` into your project
```

### 14.3 ลำดับขั้นการพัฒนาต่อยอด (Actionable Milestones)

* \[ \] **Milestone 1 (สัปดาห์ที่ 1):** ตั้ง Repo, วาง `master.tokens.json` และสคริปต์ `build-tokens.mjs`
* \[ \] **Milestone 2 (สัปดาห์ที่ 2):** สร้าง Primitive Kit ให้ครบ 8 States + เขียน Focus Trap และ Toast Queue
* \[ \] **Milestone 3 (สัปดาห์ที่ 3):** ทำ Template สาย Web/Portfolio และ Enterprise DataTable + Kanban
* \[ \] **Milestone 4 (สัปดาห์ที่ 4):** ทำ Template สาย Game (SmoothStatBar + Cooldown Hotbar + Inventory Compare)
* \[ \] **Milestone 5 (สัปดาห์ที่ 5):** Deploy หน้า Live Hub ขึ้น GitHub Pages/Vercel, อัดวิดีโอสั้น 30 วินาทีโชว์การสลับธีม/กดเล่นจริง และเขียน Case Study ขึ้นพอร์ตโฟลิโอ