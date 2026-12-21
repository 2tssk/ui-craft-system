# UI Craft System — Complete Component & Graphics Catalog Spec (v3.0)

> เอกสารสเปกฉบับเต็มสำหรับขยาย **`ui-craft-system`** จากชุด Core MVP ไปสู่ **Full-Stack Design System & Graphics Library** ครอบคลุม 5 หมวดใหญ่ (**Navigation/Sidebar, SVG Charts & Graphics, Rich Forms, Overlays & Content Display, Game & Media UI**) โดยใช้ **Zero-Dependency Vanilla ES Modules + CSS Tokens + Inline SVG** เพื่อให้เบา เร็ว ไม่ติดกลิ่น AI และนำไปใช้ได้ทั้ง Web, Enterprise/ITSM, Electron และ Game UI

---

## สารบัญ

 1. [โครงสร้างโฟลเดอร์ที่เพิ่มเข้า Repo เดิม](#1-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B9%82%E0%B8%9F%E0%B8%A5%E0%B9%80%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B9%8C%E0%B8%97%E0%B8%B5%E0%B9%88%E0%B9%80%E0%B8%9E%E0%B8%B4%E0%B9%88%E0%B8%A1%E0%B9%80%E0%B8%82%E0%B9%89%E0%B8%B2-repo-%E0%B9%80%E0%B8%94%E0%B8%B4%E0%B8%A1)
 2. [มาตรฐานกลางสำหรับทุก Component & Graphic](#2-%E0%B8%A1%E0%B8%B2%E0%B8%95%E0%B8%A3%E0%B8%90%E0%B8%B2%E0%B8%99%E0%B8%81%E0%B8%A5%E0%B8%B2%E0%B8%87%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%97%E0%B8%B8%E0%B8%81-component--graphic)
 3. [หมวด 1: Navigation, Sidebar & App Shell](#3-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-1-navigation-sidebar--app-shell)
 4. [หมวด 2: Zero-Dependency SVG Charts & Graphics](#4-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-2-zero-dependency-svg-charts--graphics)
 5. [หมวด 3: Rich Forms & Inputs](#5-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-3-rich-forms--inputs)
 6. [หมวด 4: Overlays, Feedback & Content Display](#6-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-4-overlays-feedback--content-display)
 7. [หมวด 5: Game & Media Specialized UI](#7-%E0%B8%AB%E0%B8%A1%E0%B8%A7%E0%B8%94-5-game--media-specialized-ui)
 8. [การเชื่อมต่อเข้ากับ Showcase Hub](#8-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B8%95%E0%B9%88%E0%B8%AD%E0%B9%80%E0%B8%82%E0%B9%89%E0%B8%B2%E0%B8%81%E0%B8%B1%E0%B8%9A-showcase-hub)
 9. [ชุด Prompt ให้ Antigravity ทยอยสร้างเป็น Phase (1–5)](#9-%E0%B8%8A%E0%B8%B8%E0%B8%94-prompt-%E0%B9%83%E0%B8%AB%E0%B9%89-antigravity-%E0%B8%97%E0%B8%A2%E0%B8%AD%E0%B8%A2%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B9%80%E0%B8%9B%E0%B9%87%E0%B8%99-phase-15)
10. [Acceptance Criteria & QA Checklist](#10-acceptance-criteria--qa-checklist)

---

## 1. โครงสร้างโฟลเดอร์ที่เพิ่มเข้า Repo เดิม

ต่อยอดจากโครงสร้างเดิมของ `https://github.com/2tssk/ui-craft-system` โดยไม่รบกวนไฟล์เก่า:

```text
ui-craft-system/
├── packages/
│   ├── core-css/
│   │   ├── tokens.css                  # (มีอยู่แล้ว)
│   │   ├── reset.css                   # (มีอยู่แล้ว)
│   │   ├── utilities.css               # (มีอยู่แล้ว)
│   │   └── catalog.css                 # [NEW] สไตล์ของ Sidebar, Forms, Overlays, Tree, Timeline
│   ├── core-logic/
│   │   ├── index.js                    # (มีอยู่แล้ว)
│   │   ├── overlay-manager.js          # [NEW] Drawer / Context Menu / Popover / Escape Stack
│   │   └── form-utils.js               # [NEW] Combobox filter, Dropzone validation, OTP focus
│   ├── graphics-kit/                   # [NEW] Zero-Dependency SVG Charts & Diagrams
│   │   ├── package.json
│   │   ├── index.js                    # Re-export ทุก chart helper
│   │   ├── sparkline.js                # Inline SVG sparkline + endpoint dot
│   │   ├── bar-area-chart.js           # Bar / Line / Area chart + hover tooltip
│   │   ├── radial-gauge.js             # Donut / Radial progress / Semi-circle gauge
│   │   ├── heatmap.js                  # Activity matrix (Contribution style)
│   │   └── radar-minimap.js            # Radar chart & tactical SVG minimap
│   ├── web-components/
│   │   ├── index.js                    # (มีอยู่แล้ว)
│   │   ├── app-shell.js                # [NEW] <ui-sidebar>, <ui-breadcrumbs>, <ui-stepper>
│   │   ├── rich-forms.js               # [NEW] <ui-combobox>, <ui-dropzone>, <ui-slider>, <ui-otp>
│   │   └── data-display.js             # [NEW] <ui-drawer>, <ui-accordion>, <ui-tree>, <ui-timeline>
│   └── game-hud-kit/
│       ├── index.js                    # (มีอยู่แล้ว)
│       ├── dialogue.js                 # [NEW] Typewriter dialogue + branching choices [1-4]
│       ├── skill-tree.js               # [NEW] Interactive SVG node-edge skill tree
│       ├── radial-menu.js              # [NEW] Wheel quick-menu (mouse angle + keyboard)
│       └── media-bar.js                # [NEW] Audio/Media player bar + scrubber + SVG waveform
└── showcase/
    ├── index.html                      # เพิ่มแท็บ/หมวดสำหรับ Catalog ใหม่
    ├── styles.css
    └── app.js
```

---

## 2. มาตรฐานกลางสำหรับทุก Component & Graphic

1. **Zero Hardcoded Colors:** ทุกสีใน SVG และ CSS ต้องอ้างผ่าน `var(--surface-*)`, `var(--fg-*)`, `var(--border-*)`, `var(--accent)`, `var(--success)`, `var(--warning)`, `var(--danger)` เพื่อสลับ Light/Dark และ Theme Presets ได้ทันที
2. **Tabular Numbers:** ตัวเลขแกนกราฟ, ตัวเลขบน Gauge, Scrubber เวลา และ Breadcrumb IDs ใช้ `font-variant-numeric: tabular-nums;`
3. **Pure SVG Graphics:** ใช้ `viewBox` เสมอ (ห้ามล็อกพิกเซลตายตัวจนล้นจอมือถือ), ใช้ `preserveAspectRatio` เหมาะสม และไม่โหลด Library กราฟภายนอก
4. **Cross-Theme Cleanliness:** ใช้ `border-radius: var(--radius-sm)`–`var(--radius-md)` เส้นขอบ `1px solid var(--border-subtle)` และ `color-scheme: dark` เพื่อหลีกเลี่ยงสไตล์ AI สำเร็จรูป
5. **Keyboard & A11y Minimum:**
   * ทุก Control ปิดด้วย `Esc` ได้
   * Interactive elements มี `role`, `aria-expanded`, `aria-selected`, `aria-label` ครบ
   * Focus Ring ใช้ `var(--accent)` ที่มองเห็นชัด
6. **Domain Dual-Use:** ทุก Component ต้องระบุวิธีปรับใช้ทั้งใน **Web / Enterprise** และ **Game / Desktop**

---

## 3. หมวด 1: Navigation, Sidebar & App Shell

### 3.1 Collapsible Sidebar Menu (`<ui-sidebar>`)

* **States:**
  * `expanded`: กว้าง `240px` แสดงไอคอน + ชื่อเมนู + Badge ตัวนับ + Group Header
  * `collapsed`: กว้าง `60px` แสดงเฉพาะไอคอนกลางช่อง + Tooltip ชื่อเมนูเมื่อ hover/focus
  * `mobile-drawer`: บนจอ `< 768px` ซ่อนออกด้านซ้าย แล้วเลื่อนออกมาพร้อม Backdrop เมื่อกดปุ่ม Hamburger
* **ฟีเจอร์:**
  * รองรับ Nested Sub-menu (accordion expand/collapse)
  * Active item มีแถบเส้นตั้ง `2px solid var(--accent)` ด้านซ้าย (แทนการเทสีเต็มบล็อก)
  * Footer slot สำหรับปุ่ม Toggle Collapse + Profile/Status Chip
* **Adaptation:** ใช้เป็นเมนูหลักระบบ ITSM/Admin, Explorer ของเครื่องมือ Desktop หรือเมนูหน้า Lobby/Codex ในเกม

### 3.2 Breadcrumbs & Page Header

* โครงสร้าง: `[Section] / [Sub-section] / [Current ID]` โดยอันสุดท้ายเป็น `aria-current="page"` สี `--fg-primary` และที่เหลือเป็นลิงก์สี `--fg-muted`
* บนมือถือย่อตรงกลางเป็น `…` เพื่อไม่ให้ตัดบรรทัดหลายแถว
* คู่กับ Page Header ที่มีช่อง `title`, `metadata` (monospace), และ `actions` (Primary + Secondary)

### 3.3 Stepper / Wizard

* **Modes:** `horizontal` (Desktop) / `vertical` (Mobile หรือ Sidebar)
* **Step States:** `complete` (`✓`), `current` (border `--accent`), `upcoming` (muted), `error` (`!`)
* **API:** `steps = [{ id, label, status, desc }]`, `activeIndex`, `onStepClick(index)` (อนุญาตย้อนกลับได้เฉพาะขั้นที่ผ่านแล้ว)
* **Adaptation:** Onboarding ฟอร์มยาวๆ, Deployment Wizard หรือหน้าสร้างตัวละครในเกม RPG

### 3.4 Bottom Navigation Bar (Mobile / PWA)

* แสดงเฉพาะ `< 768px` (`position: fixed; bottom: 0;`), รองรับ 3–5 ไอคอนหลัก
* เว้น `padding-bottom: env(safe-area-inset-bottom)` สำหรับมือถือมี Home Indicator

### 3.5 Pagination Bar

* แสดง `แสดง 1–20 จาก 142 รายการ`, Dropdown เลือกขนาดหน้า (`10`, `20`, `50`), และปุ่ม `‹ 1 2 3 … 8 ›`

---

## 4. หมวด 2: Zero-Dependency SVG Charts & Graphics

### 4.1 Sparkline (`createSparkline`)

```js
// API Contract
createSparkline(container, {
  data: [12, 18, 15, 24, 22, 31, 29],
  width: 120,
  height: 32,
  color: 'var(--accent)',   // หรือ var(--success) / var(--danger)
  fillArea: true,           // เติมพื้นที่โปร่ง 12% ใต้เส้น
  showEndDot: true          // จุดวงกลมที่ค่าล่าสุด
});
```

* **Use Cases:** แปะใน KPI Card, แถวตาราง Ticket SLA, กราฟ Ping/FPS ในเกม

### 4.2 Bar & Area/Line Chart (`createBarAreaChart`)

* **Options:** `type: 'bar' | 'line' | 'area'`, `labels[]`, `series: [{ name, values[], color }]`, `height`, `showGrid`
* **Interactivity:**
  * ชี้เมาส์หรือโฟกัสที่แท่ง/จุด → แสดง **Floating Tooltip** แสดงชื่อแกน X + ค่าตัวเลข (`tabular-nums`) + เส้น Crosshair แนวตั้งบางๆ
  * คลิกที่ **Legend Item** เพื่อเปิด/ปิดการแสดงเส้น/ซีรีส์นั้นได้
* **Safety:** ป้องกันค่า `max === 0` (divide-by-zero) และรองรับชุดข้อมูลว่างด้วยการแสดง Empty Text กลาง `viewBox`

### 4.3 Radial Progress / Donut & Gauge Meter (`createRadialGauge`)

* **Variants:**
  * `donut`: วงกลมเต็ม `360°` รองรับหลาย Segment + ตัวเลขรวมตรงกลาง
  * `radial`: วงกลมแสดง % เดียว (`0–100`) เช่น SLA Compliance หรือ Storage Used
  * `gauge`: ครึ่งวงกลม `180°` พร้อมโซนสี (Healthy / Warning / Critical) สำหรับ CPU Load, RPM, หรือ Speedometer ในเกม
* **Animation:** ใช้ `stroke-dasharray` + `stroke-dashoffset` พร้อม `transition: stroke-dashoffset 280ms ease`

### 4.4 Activity Heatmap / Contribution Matrix (`createHeatmap`)

* กริด `7 แถว (จ.–อา.) × N สัปดาห์` (เช่น 12 สัปดาห์สำหรับการ์ดย่อ หรือ 52 สัปดาห์เต็ม)
* **Intensity Levels (0–4):**
  * `0`: `var(--surface-subtle)`
  * `1–4`: ใช้ `color-mix(in srgb, var(--accent) 25%/50%/75%/100%, var(--surface-subtle))`
* ชี้แต่ละช่องแสดง Tooltip: `วันที่ · จำนวนกิจกรรม`

### 4.5 Radar Chart & Tactical Minimap (`createRadarChart`, `createTacticalMinimap`)

* **Radar Chart:** สำหรับเทียบค่าพลังตัวละคร (`STR`, `AGI`, `INT`, `VIT`, `DEX`) หรือเทียบสเปก/คะแนนระบบ 5–6 ด้าน
* **Tactical Minimap (SVG):**
  * พื้นหลังกริดวงกลม concentric rings + เส้นกากบาท + สัญลักษณ์ทิศ `N`
  * พล็อต Blips (`player`, `ally`, `enemy`, `objective`) จากพิกัด normalized `(-1..1, -1..1)`
  * รองรับ Sweep Line หมุนเบาๆ (เคารพ `prefers-reduced-motion`)

---

## 5. หมวด 3: Rich Forms & Inputs

### 5.1 Combobox / Searchable Select & Multi-Select Tags (`<ui-combobox>`)

* พิมพ์ค้นหาแบบ Real-time (รองรับภาษาไทย + อังกฤษแบบ Case-Insensitive)
* กด `↑`/`↓` เลื่อนรายการ, `Enter` เลือก, `Backspace` ตอนช่องว่างลบ Tag ตัวสุดท้าย
* โหมด `multiple`: แสดงรายการที่เลือกเป็น Removable Chip ด้านบนหรือในช่อง Input

### 5.2 Date Range Quick Picker

* ช่องเลือก `จากวันที่` – `ถึงวันที่` พร้อมปุ่ม Preset ด่วน: `วันนี้`, `7 วันล่าสุด`, `30 วันล่าสุด`, `ไตรมาสนี้`
* Validate ไม่ให้วันสิ้นสุดมาก่อนวันเริ่มต้น

### 5.3 File Upload Dropzone (`<ui-dropzone>`)

* รองรับ Drag-and-Drop (`dragover` ไฮไลต์ขอบเส้นประ `--accent`) และคลิกเลือกไฟล์
* ตรวจสอบประเภทไฟล์ (`accept`) และขนาดสูงสุด (`maxSizeMB`) พร้อมข้อความ Error ภาษาไทยชัดเจน
* แสดงรายการไฟล์ + ขนาด + Progress Bar จำลองการอัปโหลด + ปุ่มลบไฟล์ออก

### 5.4 Precision Slider (Single & Dual Range)

* ปรับค่าพร้อมแสดงตัวเลข Mono แบบ Real-time ด้านขวา (เช่น `72%`, `1920px`)
* รองรับ `min`, `max`, `step`, `unit` — เหมาะกับ Options Menu ในเกม (Master Volume, Sensitivity, FOV) และตัวกรองช่วงราคา

### 5.5 OTP / PIN Input (`<ui-otp>`)

* แยกช่อง `4` หรือ `6` หลักอัตโนมัติ
* พิมพ์ตัวเลขแล้วเด้งโฟกัสช่องถัดไปอัตโนมัติ, กด `Backspace` ย้อนกลับช่องก่อนหน้า
* รองรับ **Paste ทั้งชุด** (เช่น วาง `482910` แล้วกระจายครบทั้ง 6 ช่องทันที)

### 5.6 Inline Editable Field

* แสดงเป็นข้อความปกติ พร้อมไอคอนดินสอเล็กๆ ตอน hover
* คลิกเพื่อแปลงเป็น `<input>` ทันที — กด `Enter` หรือ Blur เพื่อบันทึก, กด `Esc` เพื่อยกเลิกกลับค่าเดิม

---

## 6. หมวด 4: Overlays, Feedback & Content Display

### 6.1 Slide-over Drawer / Sheet (`<ui-drawer>`)

* **Placement:** `right` (default สำหรับ Master-Detail Inspector), `left` (Mobile Nav), `bottom` (Mobile Sheet)
* ล็อก Scroll ด้านหลัง, มี Backdrop, Focus Trap, ปิดด้วย `Esc`
* เหมาะสำหรับกดแถวในตาราง Ticket แล้วเปิดดูรายละเอียดด้านขวาโดยไม่ต้องเปลี่ยนหน้า

### 6.2 Context Menu (Right-Click) & Popover

* คำนวณตำแหน่ง `(clientX, clientY)` และ **Auto-flip** เมื่อใกล้ขอบขวาหรือขอบล่างจอ เพื่อไม่ให้เมนูหลุด viewport
* รองรับ Divider คั่นหมวด, Shortcut Label (`Ctrl+C`), และ Destructive Item สี `--danger`

### 6.3 Rich Tooltip

* แสดงได้ทั้ง 4 ทิศ (`top`, `right`, `bottom`, `left`) + Arrow ชี้จุดอ้างอิง
* มี `delay` สั้นๆ `180ms` กันกะพริบเวลาลากเมาส์ผ่าน

### 6.4 Accordion & Tree View (`<ui-tree>`)

* **Accordion:** เปิด-ปิดได้ทีละข้อ (`single`) หรือหลายข้อพร้อมกัน (`multiple`)
* **Tree View:** แสดงโครงสร้างโฟลเดอร์/หมวดหมู่ซ้อนหลายชั้น พร้อมปุ่ม `▸`/`▾`, ไอคอนไฟล์/โฟลเดอร์, และการเลือก Active Node ด้วยคีย์บอร์ด (`↑`, `↓`, `→` expand, `←` collapse)

### 6.5 Activity Timeline / Audit Log (`<ui-timeline>`)

* แสดงเส้นแนวตั้งด้านซ้าย + จุดสถานะสี Semantic (`created`, `updated`, `warning`, `resolved`)
* แต่ละรายการประกอบด้วย: Timestamp (`tabular-nums`), ผู้ดำเนินการ/ระบบ, ข้อความเหตุการณ์, และ diff Badge ย่อ (เช่น `New → In Progress`)

### 6.6 Skeleton Loaders & State Placeholders

* **Skeleton Variants:** `text-line`, `avatar`, `kpi-card`, `table-row` ใช้ subtle shimmer (ปิด animation เมื่อ `prefers-reduced-motion: reduce`)
* **Empty / Error / 404 States:** กรอบเส้นบางๆ + ไอคอนเชิงสัญลักษณ์ + คำอธิบายตรงประเด็น + ปุ่มแก้ไข (`ลองใหม่` / `ล้างตัวกรอง` / `สร้างรายการแรก`)

---

## 7. หมวด 5: Game & Media Specialized UI

### 7.1 Dialogue Box & Branching Choices (`dialogue.js`)

* แสดง Portrait Placeholder/Icon + ชื่อผู้พูด + Tag ฝ่าย/บทบาท
* **Typewriter Effect:** พิมพ์ทีละตัวอักษรตามความเร็วที่ตั้งค่าได้ (`charsPerSec`)
* **Click/Space Skip:** ถ้าพิมพ์ยังไม่จบ กด 1 ครั้งแสดงข้อความเต็มทันที; ถ้าจบแล้วกดเพื่อไปประโยคถัดไป
* **Branching Choices:** ตัวเลือก 1–4 ข้อ รองรับคลิกเมาส์และปุ่มตัวเลข `1–4` มี Condition Lock (เช่น `[ต้องการ INT ≥ 12]` สีจางกดไม่ได้)

### 7.2 Interactive Skill Tree / Tech Tree (`skill-tree.js`)

* วาด **Edge Connections** ด้วย SVG `<path>` (เส้นประสำหรับ Locked, เส้นทึบสีจางสำหรับ Available, เส้นทึบสี `--accent` สำหรับ Unlocked)
* **Node States:** `locked`, `available`, `unlocked`, `maxed`
* คลิกโหนดที่ `available` เพื่ออัปเกรด (หัก Skill Point จริงใน State) และปลดล็อกโหนดลูกที่เชื่อมถึงทันที พร้อม Inspector Panel ด้านล่างแสดงผลของสกิล

### 7.3 Radial Wheel Menu (`radial-menu.js`)

* เมนูวงกลม `6–8` ช่องสำหรับเลือกอาวุธ ไอเทม หรือคำสั่งด่วน
* คำนวณ Sector ด้วย `Math.atan2(dy, dx)` จากตำแหน่งเมาส์รอบจุดศูนย์กลาง
* รองรับคีย์บอร์ด (`←`/`→` หรือตัวเลข `1–6`) และแสดงชื่อ/คำอธิบายคำสั่งที่เลือกอยู่ตรงกลางวงกลม

### 7.4 Audio / Media Player Bar (`media-bar.js`)

* ปุ่ม `Play / Pause`, `Prev / Next`, `Loop`, `Mute / Volume Slider`
* **SVG Waveform Scrubber:** แท่งเสียงจำลองหลายแท่งที่เปลี่ยนสีตามความคืบหน้า (`currentTime / duration`) คลิกหรือลากบน Waveform เพื่อ Seek เวลาได้จริง
* ตัวเลขเวลาแบบ Mono (`01:24 / 03:40`) ใช้ `tabular-nums`

---

## 8. การเชื่อมต่อเข้ากับ Showcase Hub

เพิ่มแท็บใน `showcase/index.html` ให้ค้นหาและกดเล่นได้ครบทุกหมวด (ใช้ชื่อแท็บสั้นกระชับพร้อมรหัสลำดับ):

* `01 Web & Shell` — Hero, Portfolio, Sidebar Demo, Breadcrumbs, Stepper, Pagination
* `02 Enterprise & Data` — KPI Hairline Grid, Ticket Table, Kanban, Data Viz (Sparkline, Bar/Area, Radial Gauge, Heatmap)
* `03 Forms & Overlays` — Combobox, Date Range, Dropzone, Slider, OTP, Inline Edit, Drawer, Context Menu, Accordion, Tree, Timeline, Skeleton
* `04 Game & Media` — Action RPG HUD, Inventory, Radar Minimap, Dialogue Box, Skill Tree, Radial Menu, Media Waveform Bar
* `05 Tokens & Adapters` — Swatches, Z-Index Scale, Multi-Target Build Pipeline

---

## 9. ชุด Prompt ให้ Antigravity ทยอยสร้างเป็น Phase (1–5)

> แนะนำให้สั่งทีละ Phase เพื่อให้งานสะอาด ตรวจเช็กได้ง่าย และไม่แก้ไฟล์พร้อมกันเยอะเกินไป

### Phase 1: Navigation, Sidebar & App Shell

```text
ต่อยอดโปรเจกต์ ui-craft-system ตาม Phase 1 (Navigation & App Shell):
1. สร้าง packages/core-css/catalog.css และ import ต่อจาก utilities.css ใน showcase/index.html (อ้างอิงเฉพาะ CSS Variables จาก tokens.css ห้าม hardcode สี)
2. สร้าง packages/web-components/app-shell.js ที่มี Custom Elements แบบทำงานได้จริง:
   - <ui-sidebar>: พับได้ (240px <-> 60px), nested submenu, active hairline indicator ซ้าย, mobile drawer
   - <ui-breadcrumbs>: แสดงเส้นทางหน้าและย่อกลางบนมือถือ
   - <ui-stepper>: ขั้นตอนแนวนอน/แนวตั้ง สถานะ complete/current/upcoming/error
   - Pagination bar และ Bottom Nav (แสดงเฉพาะ < 768px)
3. นำตัวอย่างทั้งหมดมาแสดงใน showcase/ พร้อมปุ่มกดทดสอบพับ Sidebar และกดเปลี่ยน Step ได้จริง
4. รันเช็กไม่มี console error และ commit ด้วยข้อความ "feat: add navigation, sidebar and app shell components"
```

### Phase 2: Zero-Dependency SVG Charts & Graphics Kit

```text
ต่อยอดโปรเจกต์ ui-craft-system ตาม Phase 2 (SVG Charts & Graphics Kit):
1. สร้าง packages/graphics-kit/ (index.js, sparkline.js, bar-area-chart.js, radial-gauge.js, heatmap.js, radar-minimap.js) แบบ Pure SVG + Vanilla ES Modules ใช้ CSS variables ทั้งหมด และใช้ viewBox responsive
2. ฟีเจอร์ที่ต้องมีจริง:
   - Sparkline: เส้น + optional fill area + end dot
   - Bar/Area/Line Chart: hover crosshair tooltip และคลิก legend เปิด/ปิดซีรีส์ได้ (กันหารศูนย์)
   - Radial Gauge & Donut: 180° gauge + 360° donut/progress ใช้ stroke-dashoffset
   - Heatmap: 7xN grid Intensity 0–4 พร้อม tooltip วันที่และจำนวน
   - Radar Chart & Tactical Minimap: concentric rings + normalized blips
3. ฝังตัวอย่างกราฟทั้งหมดเข้าใน showcase/ (Sparkline ใน KPI, Charts ใน Enterprise, Radar/Minimap ใน Game)
4. ตรวจสอบ Light/Dark Mode และ commit ด้วยข้อความ "feat: add zero-dependency SVG graphics kit"
```

### Phase 3: Rich Forms & Inputs

```text
ต่อยอดโปรเจกต์ ui-craft-system ตาม Phase 3 (Rich Forms & Inputs):
1. สร้าง packages/core-logic/form-utils.js และ packages/web-components/rich-forms.js:
   - <ui-combobox>: searchable single/multi-select tags รองรับภาษาไทยและคีย์บอร์ด ↑ ↓ Enter Backspace
   - Date Range Quick Picker: presets วันนี้ / 7 วัน / 30 วัน พร้อม validation
   - <ui-dropzone>: drag & drop ตรวจ accept/maxSizeMB และ progress bar จำลอง
   - Precision Range Slider (single + dual) แสดงค่า tabular-nums Real-time
   - <ui-otp>: 6 ช่อง auto-advance, backspace ย้อนกลับ และรองรับ paste ทั้งชุด
   - Inline Editable Field (Enter/Blur บันทึก, Esc ยกเลิก)
2. ใส่ตัวอย่างโต้ตอบได้จริงใน showcase/ ตรวจสอบ color-scheme: dark และ commit ด้วยข้อความ "feat: add rich forms and input components"
```

### Phase 4: Overlays, Feedback & Content Display

```text
ต่อยอดโปรเจกต์ ui-craft-system ตาม Phase 4 (Overlays, Feedback & Content Display):
1. สร้าง packages/core-logic/overlay-manager.js และ packages/web-components/data-display.js:
   - <ui-drawer>: slide-over right/left/bottom พร้อม focus trap, scroll lock, ปิดด้วย Esc
   - Context Menu (คลิกขวา) พร้อม auto-flip ไม่ให้ล้น viewport
   - Rich Tooltip 4 ทิศ (hover/focus + delay)
   - <ui-accordion> และ <ui-tree> (nested folder tree รองรับคีย์บอร์ด ↑ ↓ → ←)
   - <ui-timeline>: Audit Log / Activity Timeline แสดง diff status
   - Skeleton Loaders + Empty/Error/404 Placeholders (เคารพ prefers-reduced-motion)
2. เพิ่มตัวอย่างใน showcase/ โดยเชื่อมปุ่มดูรายละเอียดแถวในตาราง Ticket ให้เปิด <ui-drawer> ด้านขวาได้จริง
3. commit ด้วยข้อความ "feat: add overlays, tree view, timeline and skeleton states"
```

### Phase 5: Game & Media Specialized UI

```text
ต่อยอดโปรเจกต์ ui-craft-system ตาม Phase 5 (Game & Media Specialized UI):
1. เพิ่มโมดูลใน packages/game-hud-kit/:
   - dialogue.js: Typewriter dialogue box, click/Space skip, branching choices 1–4 พร้อม condition lock
   - skill-tree.js: SVG node-edge skill tree (locked/available/unlocked/maxed) กดอัปเกรดด้วย Skill Point จริง
   - radial-menu.js: 6-sector wheel menu คำนวณมุมเมาส์ด้วย Math.atan2 + keyboard 1–6
   - media-bar.js: Audio/Media player bar พร้อม SVG waveform scrubber กด seek เวลาได้จริง (ใช้ timer จำลองไม่ต้องโหลดไฟล์เสียง)
2. ฝังทั้งหมดเข้าในแท็บ Game & Media ของ showcase/
3. ทดสอบทุกแท็บทั้ง Desktop (1280px+) และ Mobile (375px) ทั้ง Dark/Light Mode แล้ว commit และ push ขึ้น main ด้วยข้อความ "feat: add game dialogue, skill tree, radial menu and media bar"
```

---

## 10. Acceptance Criteria & QA Checklist

* \[ \] ทุก Component และ Graphic ใช้เฉพาะ CSS Variables จาก `tokens.css` (เปลี่ยนธีมแล้วเปลี่ยนตามทั้งหน้า รวมถึง SVG fills/strokes)
* \[ \] ไม่มี External Runtime Dependencies (โหลดใช้งานบน GitHub Pages ได้เร็วและไม่พังจาก CDN)
* \[ \] ไม่มี Horizontal Overflow ที่ความกว้าง `360px`, `768px`, `1280px` และ `1440px`
* \[ \] ทดสอบ Dark Mode และ Light Mode แล้วไม่พบ Native Checkbox/Select/Tooltip พื้นขาวลอย
* \[ \] ทุก Modal / Drawer / Context Menu ปิดด้วย `Esc` ได้และไม่ล้นขอบจอ
* \[ \] ภาษาไทยไม่โดนตัดสระบน-ล่างใน Sidebar, Breadcrumbs, Tooltip, Chart Label และ Dialogue Box
* \[ \] ทุก Chart รองรับชุดข้อมูลว่างและ `max === 0` โดยไม่แสดง `NaN` หรือ `Infinity`